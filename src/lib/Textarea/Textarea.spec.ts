import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import { asDrawn, textareas } from '../../testing/TextareaMarkup.js';
import TextareaCase from './TextareaCase.test.svelte';
import TextareaPage from './TextareaPage.test.svelte';
import type { TextareaProps } from './types.js';

it('has its value and its count on the server', async () => {
	const { body } = render(TextareaPage, {
		props: { own: { characterLimit: 5, defaultValue: 'Milk' } }
	});
	await expect(body).toMatchFileSnapshot('../../testing/Textarea.server.txt');
	expect(body).toContain('>Milk</textarea>');
	expect(body).toContain('1 character remaining');
});

it('says on the server that it is over its limit', () => {
	const { body } = render(TextareaCase, { props: { own: textareas['over a limit'] } });
	expect(body).toContain('1 character over');
	expect(body).toContain('aria-invalid="true"');
});

it('has a style attribute only for what the app gives it', () => {
	const styled = (own: TextareaProps) =>
		/ style="([^"]*)"/.exec(render(TextareaCase, { props: { own } }).body)?.[1];
	expect(styled({ autoSize: true, characterLimit: 1 })).toBeUndefined();
	expect(styled({ autoSize: true, cols: 40, minHeight: 0, style: 'color: red' })).toBe(
		'--textarea-cols: 40; min-height: 0px; color: red'
	);
});

it.each(Object.keys(textareas))('draws nothing that ends a paragraph: %s', (name) => {
	const { body } = render(TextareaCase, { props: { own: textareas[name] } });
	const [, drawn] = asDrawn(body).split('<div class="around">');
	expect(drawn.split('</div>')[0]).toContain('<textarea');
	expect(drawn.match(/<(div|p|ul|form)\b/g)).toBeNull();
});
