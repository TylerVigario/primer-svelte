import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { compareVersions, nextVersion, releaseVersion } from './release-version.js';

describe('releaseVersion', () => {
	it('takes a version, with or without its v', () => {
		expect(releaseVersion('0.4.0')).toBe('0.4.0');
		expect(releaseVersion('v0.4.0')).toBe('0.4.0');
		expect(releaseVersion('12.0.103')).toBe('12.0.103');
	});

	it.each([
		'',
		'vv0.4.0',
		'0.4',
		'0.4.0.1',
		' 0.4.0',
		'0.4.0 ',
		'0.4.0\n',
		'0.4.0\nmode=publish',
		'0.04.0',
		'0.4.0-rc.1',
		'0.4.0+build',
		'V0.4.0',
		'nightly-v9',
		'latest'
	])('refuses %j', (bad) => {
		expect(() => releaseVersion(bad)).toThrow(/is not a version number/);
	});
});

describe('compareVersions', () => {
	it('compares each part as a number, not as text', () => {
		expect(compareVersions('0.10.0', '0.9.0')).toBeGreaterThan(0);
		expect(compareVersions('1.0.0', '0.99.99')).toBeGreaterThan(0);
		expect(compareVersions('0.3.1', '0.4.0')).toBeLessThan(0);
		expect(compareVersions('v0.4.0', '0.4.0')).toBe(0);
	});
});

describe('nextVersion', () => {
	it('lets a newer version through, and the same one', () => {
		expect(nextVersion('v0.1.0', '0.0.0')).toBe('0.1.0');
		expect(nextVersion('v1.0.0', '0.3.1')).toBe('1.0.0');
		expect(nextVersion('0.3.1', '0.3.1')).toBe('0.3.1');
	});

	it('refuses to go backwards', () => {
		expect(() => nextVersion('0.3.0', '0.3.1')).toThrow(
			'0.3.0 is older than 0.3.1, which main records.'
		);
	});
});

describe('from the command line, as the release workflow runs it', () => {
	const run = (...args: string[]) =>
		execFileSync('node', ['scripts/release-version.ts', ...args], {
			encoding: 'utf8',
			stdio: 'pipe'
		});

	it('prints the version to use', () => {
		expect(run('v0.4.0', '0.3.1')).toBe('0.4.0\n');
	});

	it('exits 1, saying why, for anything it refuses', () => {
		expect.assertions(6);
		for (const [args, why] of [
			[['vv0.4.0', '0.3.1'], /"vv0\.4\.0" is not a version number/],
			[['0.3.0', '0.3.1'], /0\.3\.0 is older than 0\.3\.1/]
		] as const) {
			try {
				run(...args);
			} catch (error) {
				const exited = error as { status: number; stdout: string; stderr: string };
				expect(exited.status).toBe(1);
				expect(exited.stderr).toMatch(why);
				expect(exited.stdout).toBe('');
			}
		}
	});
});
