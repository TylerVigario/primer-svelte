import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import { asDrawn, inputs } from '../../testing/TextInputMarkup.js';
import TextInputCase from './TextInputCase.test.svelte';
import TextInputPage from './TextInputPage.test.svelte';

it('has its value and its count on the server', async () => {
	const { body } = render(TextInputPage, {
		props: { own: { characterLimit: 5, defaultValue: 'Milk' }, act: () => {} }
	});
	await expect(body).toMatchFileSnapshot('../../testing/TextInput.server.txt');
	expect(body).toContain('value="Milk"');
	expect(body).toContain('1 character remaining');
});

it('says on the server that it is over its limit', () => {
	const { body } = render(TextInputCase, { props: inputs['over a limit'] });
	expect(body).toContain('1 character over');
	expect(body).toContain('aria-invalid="true"');
});

it.each(Object.keys(inputs))('draws nothing that ends a paragraph: %s', (name) => {
	const { body } = render(TextInputCase, { props: inputs[name] });
	const [, drawn] = asDrawn(body).split('<div class="around">');
	expect(drawn.split('</div>')[0]).toContain('<input');
	expect(drawn.match(/<(div|p|ul|form)\b/g)).toBeNull();
});
