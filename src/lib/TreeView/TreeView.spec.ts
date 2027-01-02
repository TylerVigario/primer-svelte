import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { served } from '../../testing/TreeViewMarkup.js';
import { TreeView } from './index.js';
import TreeViewCase from './TreeViewCase.test.svelte';

describe('TreeView on the server', () => {
	it('is drawn with what is expanded, and the items inside a link beside it', async () => {
		const { body } = render(TreeViewCase, { props: served });
		await expect(body).toMatchFileSnapshot('../../testing/TreeView.server.txt');
	});

	it('has one tab stop, and its secondary actions are none', () => {
		const items = [{ id: 'one', actions: [{ label: 'Add' }, { label: 'More', count: 2 }] }];
		const { body } = render(TreeViewCase, {
			props: { items: [...items, { id: 'two', props: { current: true } }] }
		});
		expect(body.match(/<button[^>]*>/g)!.map((tag) => tag.includes('tabindex="-1"'))).toEqual([
			true,
			true
		]);
		expect(body.match(/tabindex="0"/g)).toHaveLength(1);
	});

	it('says where its parts belong', () => {
		const draw = (part: unknown) => () =>
			render(part as typeof TreeView.DirectoryIcon, { props: { id: 'one' } as never }).body;
		expect(draw(TreeView.Item)).toThrow('A TreeView.Item must be in a TreeView');
		expect(draw(TreeView.DirectoryIcon)).toThrow('The parts of a TreeView.Item must be in one');
	});
});
