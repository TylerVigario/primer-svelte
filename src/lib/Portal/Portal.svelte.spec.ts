// @primer/react 38.50.0's own tests (packages/react/src/Portal/Portal.test.tsx), case by case, and
// tests of what Svelte adds. Primer's test under StrictMode isn't ported, as Svelte has none. Its
// test that a ref into the children is set in the commit that draws the Portal is of the flush here.
import { flushSync, hydrate, mount, tick, unmount } from 'svelte';
import { page } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import serverIds from '../../testing/PortalIds.server.txt?raw';
import PortalBoundary from './PortalBoundary.test.svelte';
import PortalIds from './PortalIds.test.svelte';
import PortalOwner from './PortalOwner.test.svelte';
import PortalPlaces from './PortalPlaces.test.svelte';
import { registerPortalRoot } from './portalRoot.js';
import PortalText from './PortalText.test.svelte';

const generatedRoot = () => document.querySelector('#__primerPortalRoot__');
const portals = (root: ParentNode | null) => root?.querySelectorAll('[data-component="Portal"]');

// A container on the page, registered by its name unless told otherwise, and gone after the test.
function container(name?: string) {
	const root = document.createElement('div');
	root.dataset.testRoot = '';
	document.body.append(root);
	registerPortalRoot(root, name);
	return root;
}

afterEach(() => {
	generatedRoot()?.remove();
	for (const root of document.querySelectorAll('[data-test-root]')) root.remove();
});

describe('Portal', () => {
	it('preserves generated IDs during hydration', () => {
		const warn = vi.spyOn(console, 'warn');
		const target = document.createElement('div');
		target.dataset.testRoot = '';
		target.innerHTML = serverIds;
		document.body.append(target);
		const ids = () => Array.from(target.querySelectorAll('[data-name]'), (element) => element.id);
		const drawnOnServer = ids();
		expect(drawnOnServer).toHaveLength(2);

		const app = hydrate(PortalIds, { target });
		flushSync();

		expect(warn).not.toHaveBeenCalled();
		expect(ids()).toEqual(drawnOnServer);
		const inPortal = document.querySelector('[data-name="portal"]');
		expect(inPortal).toBeInstanceOf(HTMLElement);
		expect(target.contains(inPortal)).toBe(false);
		expect(drawnOnServer).not.toContain(inPortal?.id);
		void unmount(app);
		warn.mockRestore();
	});

	it('mounts children in the same commit as the Portal', () => {
		const told = vi.fn();
		const target = document.createElement('div');
		target.dataset.testRoot = '';
		document.body.append(target);
		const app = mount(PortalOwner, { target, props: { item: { count: 1 }, told } });
		flushSync();
		const drawn = generatedRoot()?.querySelector('p');
		expect(drawn).toBeInstanceOf(HTMLElement);
		// The owner's effects first run just before the variable is set, and again once it is.
		expect(told.mock.calls).toEqual([[undefined], [drawn]]);
		void unmount(app);
	});

	it('removes its host element from the portal root when unmounted', async () => {
		const { unmount } = await render(PortalText, { text: 'portal content' });
		expect(portals(generatedRoot())).toHaveLength(1);

		await unmount();
		expect(portals(generatedRoot())).toHaveLength(0);
	});

	it('moves the portal when containerName changes', async () => {
		const rootA = container('rootA');
		const rootB = container('rootB');
		const { rerender } = await render(PortalText, {
			containerName: 'rootA',
			text: 'portal content'
		});
		expect(rootA.textContent).toEqual('portal content');
		expect(rootB.textContent).toEqual('');

		await rerender({ containerName: 'rootB' });
		expect(portals(rootA)).toHaveLength(0);
		expect(rootB.textContent).toEqual('portal content');
	});

	it('renders a default portal into document.body (no BaseStyles present)', async () => {
		await render(PortalText, { text: '123test123' });
		expect(generatedRoot()).toBeInstanceOf(HTMLElement);
		expect(generatedRoot()?.parentElement).toBe(document.body);
		expect(generatedRoot()?.textContent).toEqual('123test123');
		expect(portals(generatedRoot())).toHaveLength(1);
	});

	it('renders a default portal into nearest BaseStyles element', async () => {
		const drawn = await render(PortalPlaces, { place: 'BaseStyles' });
		const baseStyles = drawn.container.querySelector('#baseStylesRoot')?.parentElement;
		expect(baseStyles).toBeInstanceOf(HTMLElement);
		expect(generatedRoot()?.parentElement).toBe(baseStyles);
		expect(generatedRoot()?.textContent).toEqual('123test123');
		expect(portals(generatedRoot())).toHaveLength(1);
	});

	it('renders into the custom portal root (default root name - declarative)', async () => {
		const drawn = await render(PortalPlaces, { place: 'declared' });
		const root = drawn.container.querySelector('#renderedRoot #__primerPortalRoot__');
		expect(root).toBeInstanceOf(HTMLElement);
		expect(root?.textContent).toEqual('123test123');
		expect(portals(root)).toHaveLength(1);
	});

	it('calls onMount once, and does not remount when an inline onMount changes identity', async () => {
		const onMount = vi.fn<() => void>();
		const { rerender } = await render(PortalText, {
			text: 'portal content',
			onMount: () => onMount()
		});
		const [portal] = portals(generatedRoot())!;
		expect(onMount).toHaveBeenCalledTimes(1);

		await rerender({ onMount: () => onMount() });
		expect(onMount).toHaveBeenCalledTimes(1);
		expect(portals(generatedRoot())![0]).toBe(portal);
	});

	it('renders into the custom portal root (default root name - imperative)', async () => {
		const root = container();
		await render(PortalText, { text: '123test123' });
		expect(root.textContent).toEqual('123test123');
		expect(portals(root)).toHaveLength(1);
		expect(generatedRoot()).toBeNull();
	});

	it('renders into multiple custom portal roots (named)', async () => {
		const root1 = container('fancyPortal1');
		const root2 = container('fancyPortal2');
		await render(PortalText, { text: '123test123' });
		await render(PortalText, { text: '456test456', containerName: 'fancyPortal1' });
		await render(PortalText, { text: '789test789', containerName: 'fancyPortal2' });
		expect(generatedRoot()?.textContent).toEqual('123test123');
		expect(root1.textContent).toEqual('456test456');
		expect(root2.textContent).toEqual('789test789');
		for (const root of [generatedRoot(), root1, root2]) expect(portals(root)).toHaveLength(1);
	});

	it('renders into custom portal when PortalContext is supplied with portalContainerName', async () => {
		const root = container('customContext');
		await render(PortalText, {
			portalContext: { portalContainerName: 'customContext' },
			text: 'context-portal-content'
		});
		expect(root.textContent).toEqual('context-portal-content');
		expect(portals(root)).toHaveLength(1);
	});

	it.each([
		['does not specify portalContainerName', {}],
		['portalContainerName is undefined', { portalContainerName: undefined }]
	])('renders into default portal when PortalContext %s', async (_, portalContext) => {
		await render(PortalText, { portalContext, text: 'default-portal-content' });
		expect(generatedRoot()?.textContent).toEqual('default-portal-content');
		expect(portals(generatedRoot())).toHaveLength(1);
	});

	it('containerName prop overrides PortalContext portalContainerName', async () => {
		const contextRoot = container('contextPortal');
		const propRoot = container('propPortal');
		await render(PortalText, {
			portalContext: { portalContainerName: 'contextPortal' },
			containerName: 'propPortal',
			text: 'prop-overrides-context'
		});
		expect(propRoot.textContent).toEqual('prop-overrides-context');
		expect(contextRoot.textContent).toEqual('');
		expect(portals(propRoot)).toHaveLength(1);
	});
});

describe("Portal, beyond Primer's tests", () => {
	it('draws nothing where it is written', async () => {
		const { container: here } = await render(PortalText, { text: 'portal content' });
		expect(here.textContent).toBe('');
		expect(here.children).toHaveLength(0);
	});

	it('gives its children a stacking context, in a root over the top of the page', async () => {
		await render(PortalText, { text: 'portal content' });
		const [portal] = portals(generatedRoot())!;
		expect(getComputedStyle(portal).position).toBe('relative');
		expect(getComputedStyle(portal).zIndex).toBe('1');
		const root = getComputedStyle(generatedRoot()!);
		expect([root.position, root.top, root.left]).toEqual(['absolute', '0px', '0px']);
		expect(root.width).toBe(getComputedStyle(document.body.parentElement!).width);
	});

	it('draws its children on the page, where they can take focus as they are drawn', async () => {
		await render(PortalOwner, { item: { count: 1 } });
		await expect.element(page.getByRole('textbox')).toHaveFocus();
	});

	it("gives its children the contexts around it, and binds the owner's variables to them", async () => {
		const told = vi.fn();
		await render(PortalOwner, { item: { count: 1 }, told });
		await expect.element(page.getByRole('textbox')).toHaveValue('Item 1');
		expect(told.mock.lastCall![0]).toBe(generatedRoot()?.querySelector('p'));
	});

	it('follows its children as they change, without drawing them again', async () => {
		const ondraw = vi.fn();
		const { rerender } = await render(PortalOwner, { item: { count: 1 }, ondraw });
		await rerender({ item: { count: 2 } });
		await expect.element(page.getByRole('textbox')).toHaveValue('Item 2');
		expect(ondraw.mock.calls).toEqual([[1]]);
	});

	it('goes with its owner, and its children with it, when what they show is gone', async () => {
		const ondestroy = vi.fn();
		const { rerender } = await render(PortalOwner, { item: { count: 1 }, ondestroy });
		await rerender({ item: null });
		expect(portals(document)).toHaveLength(0);
		expect(ondestroy).toHaveBeenCalledTimes(1);
		await rerender({ item: { count: 3 } });
		expect(portals(document)).toHaveLength(1);
		await expect.element(page.getByRole('textbox')).toHaveValue('Item 3');
	});

	it('moves with its context, keeping its children, and calls onMount in each container', async () => {
		const rootA = container('rootA');
		const rootB = container('rootB');
		const onMount = vi.fn<() => void>();
		let portalContainerName = $state('rootA');
		await render(PortalText, {
			portalContext: {
				get portalContainerName() {
					return portalContainerName;
				}
			},
			onMount,
			text: 'portal content'
		});
		const [portal] = portals(rootA)!;
		const [text] = portal.childNodes;
		portalContainerName = 'rootB';
		await tick();
		expect(portals(rootA)).toHaveLength(0);
		expect(portals(rootB)![0]).toBe(portal);
		expect(portal.childNodes[0]).toBe(text);
		expect(portal.textContent).toBe('portal content');
		expect(onMount).toHaveBeenCalledTimes(2);
	});

	it('makes the default root again once a page has lost it', async () => {
		const first = await render(PortalText, { text: 'one' });
		await first.unmount();
		generatedRoot()!.remove();
		await render(PortalText, { text: 'two' });
		expect(generatedRoot()?.isConnected).toBe(true);
		expect(generatedRoot()?.textContent).toBe('two');
	});

	it("throws, in Primer's words, of a container that isn't registered", async () => {
		const caught = vi.fn<(error: unknown) => void>();
		await render(PortalBoundary, { containerName: 'nowhere', caught });
		expect(caught.mock.calls.map(([error]) => (error as Error).message)).toEqual([
			"Portal container 'nowhere' is not yet registered. Container must be registered with registerPortalRoot before use."
		]);
		expect(portals(document)).toHaveLength(0);
	});

	it("passes a child's events to where it is drawn, and not to where the Portal is written", async () => {
		const onclick = vi.fn();
		await render(PortalOwner, { item: { count: 1 }, onclick });
		const inContainer = vi.fn();
		generatedRoot()!.addEventListener('click', inContainer);
		await page.getByRole('textbox').click();
		expect(inContainer).toHaveBeenCalledTimes(1);
		expect(onclick).not.toHaveBeenCalled();
	});
});
