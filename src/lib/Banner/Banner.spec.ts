import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import BannerPage from './BannerPage.test.svelte';
import BannerTitled from './BannerTitled.test.svelte';

it('draws both groups of its actions on the server, with their ids once', async () => {
	const { body } = render(BannerPage, { props: { width: 400 } });
	await expect(body).toMatchFileSnapshot('../../testing/Banner.server.txt');
	expect(body.match(/data-component="Banner\.PrimaryAction"/g)).toHaveLength(2);
	expect(body.match(/ id="buy"/g)).toHaveLength(1);
});

it('is named by its title on the server', () => {
	const { body } = render(BannerTitled);
	const id = /aria-labelledby="([^"]+)"/.exec(body)?.[1];
	expect(id).toBeTruthy();
	expect(body).toContain(`<h2 id="${id}"`);
});

it("draws a title's own id on the server", () => {
	const { body } = render(BannerTitled, { props: { titles: [{ id: 'mine' }] } });
	expect(body).toContain('<h2 id="mine"');
});
