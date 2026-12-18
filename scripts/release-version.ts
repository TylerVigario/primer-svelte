// What a release may be numbered. The release workflow checks git-cliff's answer with this
// before using it for anything: the tag, the version in package.json, the tarball's name and
// npm, which never takes the same version twice.
//
// A VERSION is MAJOR.MINOR.PATCH, each a whole number with no leading zero. One leading v is
// allowed and dropped, as npm drops it. Nothing else is: no spaces, no second line, no
// pre-release or build suffix. A second line would add keys to the step's outputs, and a suffix
// is read differently by git and npm, so the tag and the package could disagree.
//
// A RELEASE MAY NOT GO BACKWARDS. A version older than the one main records in package.json is
// refused. The same version is let through: a run that stopped halfway is finished under it.
//
//   node scripts/release-version.ts <version> [<recorded>]
//
// prints the version without its v, or says why not on stderr and exits 1.

const VERSION = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

/** The version as it is to be used, `0.4.0`, or throws saying why not. */
export function releaseVersion(given: string): string {
	const match = VERSION.exec(given);
	if (!match) {
		throw new Error(
			`${JSON.stringify(given)} is not a version number. A release is numbered like 1.2.3; a leading v is allowed.`
		);
	}
	return `${match[1]}.${match[2]}.${match[3]}`;
}

/** Negative, zero or positive as `a` is older than, the same as, or newer than `b`. */
export function compareVersions(a: string, b: string): number {
	const pa = releaseVersion(a).split('.').map(BigInt);
	const pb = releaseVersion(b).split('.').map(BigInt);
	for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] < pb[i] ? -1 : 1;
	return 0;
}

/** The version to release, given the one main records: the same is let through, an older one is not. */
export function nextVersion(given: string, recorded?: string): string {
	const version = releaseVersion(given);
	if (recorded !== undefined && compareVersions(version, recorded) < 0) {
		throw new Error(`${version} is older than ${releaseVersion(recorded)}, which main records.`);
	}
	return version;
}

if (import.meta.main) {
	const [given = '', recorded] = process.argv.slice(2);
	try {
		console.log(nextVersion(given, recorded));
	} catch (error) {
		console.error((error as Error).message);
		process.exitCode = 1;
	}
}
