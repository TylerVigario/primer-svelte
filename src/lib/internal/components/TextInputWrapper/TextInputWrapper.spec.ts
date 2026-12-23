import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import {
	asDrawn,
	asPorted,
	primerMarkup,
	wrappers
} from '../../../../testing/TextInputWrapperMarkup.js';
import Wrapped from './Wrapped.test.svelte';

describe('TextInputWrapper and TextInputBaseWrapper, drawn on the server', () => {
	for (const [shape, props] of Object.entries(wrappers)) {
		it(`draw Primer's markup: ${shape}`, () => {
			const { body } = render(Wrapped, { props });
			expect(asDrawn(body)).toBe(asPorted(primerMarkup[shape as keyof typeof primerMarkup]));
		});
	}
});
