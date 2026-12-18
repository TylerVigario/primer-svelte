// A test fails when anything it runs writes to console.error or console.warn, which is where
// Svelte puts its runtime warnings. Each call still prints as it would have.
import { afterEach, beforeEach } from 'vitest';

let written: string[] = [];

for (const level of ['error', 'warn'] as const) {
	const write = console[level].bind(console);
	console[level] = (...args: unknown[]) => {
		written.push(
			`console.${level}: ${args.map((arg) => (arg instanceof Error ? arg.message : String(arg))).join(' ')}`
		);
		write(...args);
	};
}

beforeEach(() => {
	written = [];
});

afterEach(() => {
	const seen = written;
	written = [];
	if (seen.length > 0) throw new Error(`The test wrote to the console:\n${seen.join('\n')}`);
});
