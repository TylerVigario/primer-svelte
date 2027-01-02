// The weekly lockfile refresh, run against a registry of this suite's own.
//
// What it does turns on how old a version is, so against npm's registry a case would
// change meaning within the week. The packages here are made up and dated from now, and
// npm itself is the real one: how it applies the wait is half of what is tested.

import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

type Versions = Record<string, string>;

const SCRIPT = resolve(import.meta.dirname, 'refresh-lockfile.ts');
const work = mkdtempSync(join(tmpdir(), 'refresh-lockfile-'));
afterAll(() => rmSync(work, { recursive: true, force: true }));

// Each version's age in days, and what it depends on.
const PACKAGES: Record<string, Record<string, [days: number, dependencies?: Versions]>> = {
	settled: { '1.0.0': [90], '1.1.0': [30], '1.2.0': [1] },
	// package.json asks for 1.1.0 or later, and nothing that old has served the wait.
	urgent: { '1.0.0': [90], '1.1.0': [2], '1.2.0': [1] },
	// One young version that needs another, both below a package that is old.
	parent: { '1.0.0': [90, { child: '^1.0.0' }] },
	child: {
		'1.0.0': [90, { '@scope/grandchild': '^1.0.0' }],
		'1.0.1': [3, { '@scope/grandchild': '^1.0.1' }]
	},
	'@scope/grandchild': { '1.0.0': [90], '1.0.1': [3] },
	// Its next version wants the old one of a package that may be locked at a young one.
	backward: { '1.0.0': [90, { urgent: '^1.0.0' }], '1.1.0': [30, { urgent: '1.0.0' }] },
	risky: { '1.0.0': [90], '1.1.0': [30] }
};
const ADVISORIES = {
	risky: [
		{
			id: 1,
			url: 'https://example.invalid/advisory',
			title: 'Made up',
			severity: 'high',
			vulnerable_versions: '1.1.0'
		}
	]
};

// Under this path, the registry has no answer about vulnerabilities.
const SILENT = 'silent/';

let registry: string;
const server = createServer((request, response) => {
	const isSilent = request.url?.startsWith(`/${SILENT}`);
	const url = (request.url ?? '').replace(SILENT, '');
	const name = decodeURIComponent(url.slice(1));
	const isAudit = url.includes('/security/advisories/bulk');
	const body = isAudit ? !isSilent && ADVISORIES : PACKAGES[name] && packument(name);
	request.resume();
	response
		.writeHead(body ? 200 : 404, { 'content-type': 'application/json' })
		.end(JSON.stringify(body ?? {}));
});
beforeAll(async () => {
	await new Promise<void>((ready) => server.listen(0, '127.0.0.1', ready));
	registry = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
});
afterAll(() => void server.close());

const dist = (name: string, version: string) => ({
	tarball: `${registry}${name}/-/${name}-${version}.tgz`,
	integrity: `sha512-${createHash('sha512').update(`${name}@${version}`).digest('base64')}`
});

function packument(name: string) {
	const entries = Object.entries(PACKAGES[name]);
	const day = 24 * 60 * 60 * 1000;
	return {
		name,
		'dist-tags': { latest: entries.at(-1)![0] },
		versions: Object.fromEntries(
			entries.map(([version, [, dependencies = {}]]) => [
				version,
				{ name, version, dependencies, dist: dist(name, version) }
			])
		),
		time: Object.fromEntries(
			entries.map(([version, [days]]) => [version, new Date(Date.now() - days * day).toISOString()])
		)
	};
}

interface Project {
	/** What package.json asks for. */
	dependencies: Versions;
	/** What the lockfile holds. */
	locked: Versions;
	npmrc?: string;
	from?: string;
}

/** Runs the script over these projects, each in a folder of its own. */
async function refresh(...projects: Project[]) {
	const root = mkdtempSync(join(work, 'run-'));
	const folders = projects.map(
		({ dependencies, locked, npmrc = 'min-release-age=7\n', from = registry }, index) => {
			const name = `project-${index}`;
			const folder = join(root, name);
			const manifest = { name, version: '1.0.0', dependencies };
			const packages = Object.fromEntries(
				Object.entries(locked).map(([name, version]) => {
					const { tarball: resolved, integrity } = dist(name, version);
					const [, needs] = PACKAGES[name][version];
					return [`node_modules/${name}`, { version, resolved, integrity, dependencies: needs }];
				})
			);
			mkdirSync(folder);
			writeFileSync(join(folder, 'package.json'), JSON.stringify(manifest));
			writeFileSync(
				join(folder, 'package-lock.json'),
				JSON.stringify({
					...manifest,
					lockfileVersion: 3,
					requires: true,
					packages: { '': manifest, ...packages }
				})
			);
			writeFileSync(join(folder, '.npmrc'), `registry=${from}\nfetch-retries=0\n${npmrc}`);
			return name;
		}
	);

	// npm hands its settings to what it runs as variables, which would outrank .npmrc.
	const env = Object.fromEntries(
		Object.entries(process.env).filter(([name]) => !/^npm_/i.test(name))
	);
	Object.assign(env, {
		npm_config_cache: join(root, 'cache'),
		npm_config_userconfig: join(root, 'none')
	});

	const read = (folder: string) => readFileSync(join(root, folder, 'package-lock.json'), 'utf8');
	const start = folders.map(read);
	const { failed, stderr } = await new Promise<{ failed: boolean; stderr: string }>((done) => {
		execFile(
			process.execPath,
			[SCRIPT, 'body.md', ...folders],
			{ cwd: root, env },
			(error, _stdout, stderr) => done({ failed: error !== null, stderr })
		);
	});
	return {
		stderr: failed ? stderr : '',
		untouched: folders.every((folder, index) => read(folder) === start[index]),
		versions: folders.map((folder) => {
			const { packages } = JSON.parse(read(folder)) as {
				packages: Record<string, { version: string }>;
			};
			return Object.fromEntries(
				Object.entries(packages)
					.filter(([path]) => path)
					.map(([path, { version }]) => [path.replace('node_modules/', ''), version])
			);
		}),
		body: failed ? '' : readFileSync(join(root, 'body.md'), 'utf8')
	};
}

const settled: Project = { dependencies: { settled: '^1.0.0' }, locked: { settled: '1.0.0' } };

// Each case starts npm several times, and waits for it: side by side, they wait together.
describe.concurrent('the lockfile refresh', { timeout: 60_000 }, () => {
	it('moves a package to the newest version that has served the wait', async () => {
		const { stderr, versions, body } = await refresh(settled);
		expect(stderr).toBe('');
		expect(versions).toEqual([{ settled: '1.1.0' }]);
		expect(body).toContain('| `settled` | 1.0.0 | 1.1.0 |');
	});

	it('leaves a young version package.json asks for, and moves the rest', async () => {
		const { stderr, versions, body } = await refresh({
			dependencies: { settled: '^1.0.0', urgent: '^1.1.0' },
			locked: { settled: '1.0.0', urgent: '1.1.0' }
		});
		expect(stderr).toBe('');
		expect(versions).toEqual([{ settled: '1.1.0', urgent: '1.1.0' }]);
		expect(body).toContain('- `urgent`: 1.1.0 is younger than the wait');
	});

	it('leaves two young versions where one needs the other', async () => {
		const { stderr, versions } = await refresh({
			dependencies: { settled: '^1.0.0', parent: '^1.0.0' },
			locked: { settled: '1.0.0', parent: '1.0.0', child: '1.0.1', '@scope/grandchild': '1.0.1' }
		});
		expect(stderr).toBe('');
		expect(versions).toEqual([
			{ settled: '1.1.0', parent: '1.0.0', child: '1.0.1', '@scope/grandchild': '1.0.1' }
		]);
	});

	it('leaves a lockfile of nothing but young versions as it is', async () => {
		const { stderr, untouched, body } = await refresh({
			dependencies: { urgent: '^1.0.0' },
			locked: { urgent: '1.1.0' }
		});
		expect(stderr).toBe('');
		expect(untouched).toBe(true);
		expect(body).toContain('Nothing to move.');
	});

	it("stops where another package's update would take a young version back", async () => {
		const { stderr } = await refresh({
			dependencies: { backward: '^1.0.0' },
			locked: { backward: '1.0.0', urgent: '1.1.0' }
		});
		expect(stderr).toContain('urgent 1.1.0 would go back to 1.0.0');
	});

	it('leaves a package that would move to a vulnerable version', async () => {
		const { stderr, versions, body } = await refresh({
			dependencies: { settled: '^1.0.0', risky: '^1.0.0' },
			locked: { settled: '1.0.0', risky: '1.0.0' }
		});
		expect(stderr).toBe('');
		expect(versions).toEqual([{ settled: '1.1.0', risky: '1.0.0' }]);
		expect(body).toMatch(/- `risky`: .*https:\/\/example\.invalid\/advisory/);
	});

	it('moves each lockfile by itself, and describes them apart', async () => {
		const { stderr, versions, body } = await refresh(
			{ dependencies: { settled: '^1.0.0' }, locked: { settled: '1.1.0' } },
			{
				dependencies: { settled: '^1.0.0', urgent: '^1.1.0' },
				locked: { settled: '1.0.0', urgent: '1.1.0' }
			}
		);
		expect(stderr).toBe('');
		expect(versions).toEqual([{ settled: '1.1.0' }, { settled: '1.1.0', urgent: '1.1.0' }]);
		const [, first, second] = body.split('### ');
		expect(first).toBe('`project-0/package-lock.json`\n\nNothing to move.\n\n');
		expect(second).toMatch(/^`project-1\/package-lock\.json`\n\n\| Package/);
		expect(second).toContain('| `settled` | 1.0.0 | 1.1.0 |');
		expect(second).toContain('- `urgent`: 1.1.0 is younger than the wait');
	});

	it('stops, and leaves the lockfile alone, without a wait', async () => {
		const { stderr, untouched } = await refresh({ ...settled, npmrc: '' });
		expect(stderr).toContain('no min-release-age');
		expect(untouched).toBe(true);
	});

	it('stops, and leaves the lockfile alone, where npm audit gets no answer', async () => {
		const { stderr, untouched } = await refresh({ ...settled, from: `${registry}${SILENT}` });
		expect(stderr).toContain('npm audit gave no report');
		expect(untouched).toBe(true);
	});

	it('stops, and leaves the lockfile alone, without a registry', async () => {
		const { stderr, untouched } = await refresh({ ...settled, from: 'http://127.0.0.1:9/' });
		expect(stderr).not.toBe('');
		expect(untouched).toBe(true);
	});
});
