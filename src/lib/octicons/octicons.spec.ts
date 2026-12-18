import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import * as octicons from './index.js';

describe('Octicons', () => {
	it('has a component for every Octicon, named as @primer/octicons-react names it', async () => {
		const file = fileURLToPath(import.meta.resolve('@primer/octicons/build/data.json'));
		const keys = Object.keys(JSON.parse(await fs.readFile(file, 'utf8')) as object);
		const names = keys.map(
			(key) => `${key.replace(/(^|-)([a-z])/g, (_m, _s, c: string) => c.toUpperCase())}Icon`
		);
		expect(Object.keys(octicons).sort()).toEqual(names.sort());
	});

	it('draws on the server', () => {
		const { body } = render(octicons.CheckIcon, { props: { size: 24, 'aria-label': 'Done' } });
		expect(body).toMatch(/<svg [^>]*class="octicon octicon-check[ "]/);
		expect(body).toMatch(/ role="img"/);
		expect(body).toMatch(/ viewBox="0 0 24 24"/);
		expect(body).not.toMatch(/ style=/);
	});

	it("draws paths with SVG's attribute names", () => {
		const { body } = render(octicons.CommentFillIcon);
		expect(body).toMatch(/<path [^>]*fill-rule="evenodd"/);
	});
});
