import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { withoutComments } from '../../testing/RadioGroupMarkup.js';
import * as entry from '../index.js';
import Portal from './Portal.svelte';
import { setPortalContext } from './PortalContext.js';
import PortalIds from './PortalIds.test.svelte';
import { registerPortalRoot } from './portalRoot.js';
import PortalText from './PortalText.test.svelte';

describe('Portal, drawn on the server', () => {
	it('is exported from the package entry, with its container and context', () => {
		expect(entry.Portal).toBe(Portal);
		expect(entry.registerPortalRoot).toBe(registerPortalRoot);
		expect(entry.setPortalContext).toBe(setPortalContext);
	});

	it('renders nothing during server rendering', () => {
		const { body } = render(PortalText, { props: { text: 'portal content' } });
		expect(withoutComments(body)).toBe('');
	});

	// The browser's tests hydrate it.
	it('leaves the ids around it as they are', async () => {
		const { body } = render(PortalIds);
		await expect(body).toMatchFileSnapshot('../../testing/PortalIds.server.txt');
	});
});
