// Move every package in package-lock.json to the newest version its range allows and the
// wait in .npmrc lets through, and describe the result for a pull request.
//
//   node scripts/refresh-lockfile.ts <file for the description> <folder>...
//
// Each folder holds a package.json, its lockfile and its .npmrc. The Lockfile refresh
// workflow runs this each week (.github/workflows/lockfile.yml).
//
// A PACKAGE IS NEVER TAKEN BACK. A version younger than the wait is in the lockfile
// because someone wanted it sooner, most often Dependabot for a security fix. The wait
// applies to it all the same, so `npm update` alone would put the older, vulnerable
// version back, or stop where package.json asks for the young one, or for some packages
// hang there (svelte, in npm 11.21). So every such package is found first and stays where
// it is, and so does any other that would gain an advisory it does not have now. The
// description names each one.
//
// Nothing is installed and no package's code runs: npm only rewrites the lockfile.

import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, normalize } from 'node:path';

interface Lockfile {
	packages: Record<string, { version: string }>;
}

interface Advisory {
	name: string;
	url: string;
}

interface AuditReport {
	auditReportVersion?: number;
	vulnerabilities?: Record<string, { via: (string | Advisory)[] }>;
}

const DAY = 24 * 60 * 60 * 1000;
const nameOf = (path: string) =>
	path.slice(path.lastIndexOf('node_modules/') + 'node_modules/'.length);

/**
 * Each package's versions in a lockfile. By version, not by folder: npm may move a package
 * between node_modules folders and change nothing that is installed.
 */
function versionsIn(text: string) {
	const all = new Map<string, string[]>();
	for (const [path, { version }] of Object.entries((JSON.parse(text) as Lockfile).packages)) {
		if (path === '') continue;
		const name = nameOf(path);
		all.set(name, [...new Set([...(all.get(name) ?? []), version])].sort());
	}
	return all;
}

/** Refreshes one folder's lockfile, and answers with the description of what moved. */
async function refresh(folder: string): Promise<string[]> {
	const lockfile = join(folder, 'package-lock.json');

	function npm(...args: string[]) {
		const { status, stdout, stderr, error } = spawnSync('npm', args, {
			cwd: folder,
			encoding: 'utf8',
			maxBuffer: 2 ** 27,
			// An update takes seconds, but npm can hang where it should refuse.
			timeout: 3 * 60 * 1000
		});
		if (error) throw new Error(`npm ${args[0]} did not finish: ${error.message}`);
		return { status, stdout, stderr };
	}

	/** The advisories against the lockfile as it stands, by package and advisory. */
	function advisories() {
		const { stdout, stderr } = npm('audit', '--json', '--package-lock-only');
		// npm exits 1 for a vulnerability and for a registry it could not reach, so the
		// answer's shape decides: no report is never read as no vulnerabilities.
		let report: AuditReport = {};
		try {
			report = JSON.parse(stdout) as AuditReport;
		} catch {
			// Reported below.
		}
		if (report.auditReportVersion !== 2 || !report.vulnerabilities) {
			throw new Error(`npm audit gave no report:\n${stdout}${stderr}`);
		}
		const found = new Map<string, Advisory>();
		for (const { via } of Object.values(report.vulnerabilities)) {
			for (const advisory of via) {
				// A string names another package in the report, whose own entry has the advisory.
				if (typeof advisory === 'string') continue;
				found.set(`${advisory.name} ${advisory.url}`, { name: advisory.name, url: advisory.url });
			}
		}
		return found;
	}

	const registry = npm('config', 'get', 'registry').stdout.trim();
	const wait = Number(npm('config', 'get', 'min-release-age').stdout);
	if (!(wait > 0)) throw new Error('no min-release-age: this would take versions published today');
	const cutoff = Date.now() - wait * DAY;

	/** When each version of a package was published, by version. */
	async function published(name: string) {
		const url = new URL(encodeURIComponent(name), registry);
		const response = await fetch(url, { signal: AbortSignal.timeout(60 * 1000) });
		if (!response.ok) throw new Error(`the registry answered ${response.status} for ${name}`);
		return ((await response.json()) as { time: Record<string, string> }).time;
	}

	const before = readFileSync(lockfile, 'utf8');
	const was = versionsIn(before);
	const known = advisories();
	const held = new Map<string, string>();

	// Found before the first update, not from what it moved: npm refuses the whole update
	// where package.json asks for a version this young.
	const young = new Map<string, string[]>();
	const unread = [...was.keys()];
	await Promise.all(
		Array.from({ length: 16 }, async () => {
			for (let name = unread.pop(); name; name = unread.pop()) {
				const times = await published(name);
				// A version the registry gives no date for counts as young.
				const recent = was
					.get(name)!
					.filter((version) => !(Date.parse(times[version] ?? '') <= cutoff));
				if (recent.length === 0) continue;
				young.set(name, recent);
				held.set(name, `${recent.join(', ')} is younger than the wait`);
			}
		})
	);

	/** Rewrites the lockfile with every package but the held ones updated. */
	function update() {
		writeFileSync(lockfile, before);
		// With no names npm updates everything; with names, only those, indirect ones included.
		const names = held.size ? [...was.keys()].filter((name) => !held.has(name)) : [];
		if (held.size && names.length === 0) return was;
		const { status, stderr } = npm(
			'update',
			'--package-lock-only',
			'--ignore-scripts',
			'--no-audit',
			'--no-fund',
			...names
		);
		if (status !== 0) throw new Error(`npm update failed:\n${stderr}`);
		return versionsIn(readFileSync(lockfile, 'utf8'));
	}

	let now = update();
	for (;;) {
		const gained = [...advisories()].filter(([key]) => !known.has(key)).map(([, found]) => found);
		if (gained.length === 0) break;
		for (const { name, url } of gained) {
			if (held.has(name)) throw new Error(`held back and still vulnerable: ${name} (${url})`);
		}
		for (const { name, url } of gained) {
			held.set(name, `the version it would move to has a known vulnerability, ${url}`);
		}
		now = update();
	}

	// Not naming a package leaves it alone only while nothing that moved asks for another
	// version of it. A package nothing needs any more may go.
	for (const [name, recent] of young) {
		const left = now.get(name);
		const gone = left ? recent.filter((version) => !left.includes(version)) : [];
		if (left && gone.length) {
			throw new Error(`${name} ${gone.join(', ')} would go back to ${left.join(', ')}`);
		}
	}

	const rows: string[] = [];
	for (const name of [...new Set([...was.keys(), ...now.keys()])].sort()) {
		const [from, to] = [was, now].map((all) => all.get(name)?.join(', ') ?? 'none');
		if (from !== to) rows.push(`| \`${name}\` | ${from} | ${to} |`);
	}
	if (rows.length === 0) writeFileSync(lockfile, before);
	console.log(`${lockfile}: ${rows.length} changed, ${held.size} held back`);

	return [
		`### \`${normalize(lockfile)}\``,
		'',
		...(rows.length
			? ['| Package | From | To |', '| --- | --- | --- |', ...rows]
			: ['Nothing to move.']),
		...(held.size
			? [
					'',
					'Left where they are:',
					'',
					...[...held].sort().map(([name, reason]) => `- \`${name}\`: ${reason}`)
				]
			: [])
	];
}

const [description, ...folders] = process.argv.slice(2);
if (!description || folders.length === 0) {
	throw new Error('usage: refresh-lockfile.ts <file for the description> <folder>...');
}

const lines = [
	"Every package moves to the newest version its range allows and the week's wait in `.npmrc`",
	'lets through. That includes the indirect ones, which Dependabot updates only for a security',
	'fix.'
];
for (const folder of folders) lines.push('', ...(await refresh(folder)));
writeFileSync(description, lines.join('\n') + '\n');
