// @primer/react 38.50.0's own tests of Dialog (packages/react/src/Dialog/Dialog.test.tsx), its markup, styles
// and place beside Primer's, and tests of where it departs from Primer and of what Svelte adds.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { createRawSnippet, hydrate, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import { cdp, page, server, userEvent } from 'vitest/browser';
import buttonStyles from '../../testing/ButtonPrimer.css?raw';
import serverMarkup from '../../testing/Dialog.server.txt?raw';
import { asDrawn, asPorted, dialogs, primerMarkup } from '../../testing/DialogMarkup.js';
import primerStyles from '../../testing/DialogPrimer.css?raw';
import DialogCaseTest from './DialogCase.test.svelte';
import DialogPage from './DialogPage.test.svelte';
import DialogParts from './DialogParts.test.svelte';
import DialogRefs from './DialogRefs.test.svelte';
import { lockScroll } from './lockScroll.js';

const theme = { colorMode: 'light', lightTheme: 'light' };
const added: Element[] = [];
const title = 'Rename the branch';

beforeEach(async () => {
	Object.assign(document.documentElement.dataset, theme);
	const style = document.head.appendChild(document.createElement('style'));
	style.textContent = `* { box-sizing: border-box; } body { margin: 0; font: 14px sans-serif; color: var(--fgColor-default); }`;
	added.push(style);
	await page.viewport(1000, 720);
});

afterEach(() => {
	vi.restoreAllMocks();
	cleanup();
	for (const element of added.splice(0)) element.remove();
	for (const region of document.querySelectorAll('live-region')) region.remove();
	for (const name of Object.keys(theme)) delete document.documentElement.dataset[name];
	for (const name of ['dir', 'style']) document.documentElement.removeAttribute(name);
	document.body.removeAttribute('style');
});

const frames = async (count = 3) => {
	for (let n = 0; n < count; n++) await new Promise(requestAnimationFrame);
};
const button = (name: string) => page.getByRole('button', { name, exact: true });
const drawn = () => [...document.querySelectorAll('dialog')];
const part = (name: string) => document.querySelector<HTMLElement>(`[data-component="${name}"]`)!;
/** The name of what has the focus. */
const focused = () => {
	const active = document.activeElement;
	return active?.getAttribute('aria-label') ?? active?.textContent?.trim();
};
const box = (element: Element) => element.getBoundingClientRect();

/** Ends what moves as a dialog opens. */
function settle() {
	for (const animation of document.getAnimations())
		if (animation instanceof CSSAnimation && /Overlay|dialog-/.test(animation.animationName))
			animation.finish();
}

/** Lets it move as it does for the user. */
const settleByItself = () => Promise.all(document.getAnimations().map(({ finished }) => finished));

/** Draws a page with a button that opens a dialog, and opens it. Returns what the page logs. */
async function open(given: Record<string, unknown> = {}, settles: () => unknown = settle) {
	const said: string[] = [];
	const { rerender } = await render(DialogPage, {
		log: (word: string) => said.push(word),
		...given
	});
	if (!given.opened) await userEvent.click(button('Open'));
	await settles();
	return { said, rerender };
}

/** Presses the mouse at one place of the window and lets it go at another. */
async function press(from: [number, number], to = from) {
	const at = ([clientX, clientY]: [number, number]) => ({
		bubbles: true,
		cancelable: true,
		clientX,
		clientY
	});
	// Outside of the dialog is its backdrop, which is the dialog's own.
	const [down, up] = [from, to].map((place) => document.elementFromPoint(...place)!);
	down.dispatchEvent(new MouseEvent('mousedown', at(from)));
	up.dispatchEvent(new MouseEvent('mouseup', at(to)));
	const common = down.contains(up) ? down : up;
	common.dispatchEvent(new MouseEvent('click', at(to)));
	await frames();
}

/** What an animation of this name does, as its stylesheet has it. */
function keyframes(name: string) {
	for (const sheet of document.styleSheets)
		for (const rule of sheet.cssRules)
			if (rule instanceof CSSKeyframesRule && rule.name === name)
				return Array.from(rule.cssRules, ({ cssText }) => cssText);
}

describe('Dialog, as Primer draws it', () => {
	beforeEach(() => {
		const style = document.head.appendChild(document.createElement('style'));
		style.textContent = buttonStyles + primerStyles;
		added.push(style);
	});

	const draw = async (name: string) => {
		await page.viewport(...(dialogs[name].window ?? [1000, 720]));
		await render(DialogCaseTest, dialogs[name]);
		await frames();
		settle();
		return drawn()[0];
	};

	it.each(Object.keys(dialogs))('%s', async (name) => {
		const dialog = await draw(name);
		expect(asDrawn(dialog.outerHTML)).toBe(asPorted(primerMarkup[name]));
	});

	// What a dialog element has of its own, or where it has its place from.
	const ofElement =
		/^(position|inset|top$|left$|right$|bottom$|margin|overlay|flex-grow|unicode-bidi|min-(height|block-size)$)/;

	it.each(Object.keys(dialogs))('%s, in its styles', async (name) => {
		const dialog = await draw(name);
		const beside = document.createElement('div');
		beside.innerHTML = primerMarkup[name];
		document.body.append(beside);
		added.push(beside);
		await frames();
		settle();
		(document.activeElement as HTMLElement).blur();

		const parts = (from: Element) => [
			from,
			...from.querySelectorAll('div:not(.DialogPortals), h1, h2, p, button')
		];
		const own = parts(dialog);
		const theirs = parts(beside.querySelector('[role$="dialog"]')!);
		expect(own.length).toBe(theirs.length);

		for (const [index, element] of own.entries()) {
			const label = element.getAttribute('data-component') ?? element.className;
			for (const side of ['x', 'y', 'width', 'height'] as const)
				expect(box(element)[side], `${label} ${side}`).toBeCloseTo(box(theirs[index])[side], 0);

			const [its, primers] = [element, theirs[index]].map((each) => getComputedStyle(each));
			for (const property of its) {
				if (index === 0 && ofElement.test(property)) continue;
				// The text of a dialog can be selected wherever it is, a long word in its header breaks, and one
				// at a side, or with `align`, keeps off the edges of the window.
				if (/user-select|overflow-wrap|^max-(height|block-size)$/.test(property)) continue;
				if (property.startsWith('animation') && name === 'narrow window, the middle, or a side')
					continue;
				if (property === 'animation-name' && its.animationName !== 'none') {
					expect(keyframes(its.animationName), label).toBeDefined();
					expect(keyframes(its.animationName), label).toEqual(keyframes(primers.animationName));
					continue;
				}
				expect(its.getPropertyValue(property), `${label} ${property}`).toBe(
					primers.getPropertyValue(property)
				);
			}
		}
	});

	it('dims the page behind it', async () => {
		await open();
		const { backgroundColor, animationName } = getComputedStyle(drawn()[0], '::backdrop');
		expect(keyframes(animationName)).toEqual(['0% { opacity: 0; }', '100% { opacity: 1; }']);
		const probe = document.body.appendChild(document.createElement('div'));
		added.push(probe);
		probe.style.background = 'var(--overlay-backdrop-bgColor)';
		expect(backgroundColor).toBe(getComputedStyle(probe).backgroundColor);
		expect(backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
	});
});

describe("Dialog, in Primer's own tests", () => {
	it.each(['dialog', 'alertdialog'] as const)('has the role %s', async (role) => {
		await open({ own: { role } });
		await expect.element(page.getByRole(role, { name: title })).toBeVisible();
	});

	it('focuses the button of the footer that says so', async () => {
		await open({ buttons: [{ content: 'Cancel' }, { content: 'Rename', autofocus: true }] });
		await expect.element(button('Rename')).toHaveFocus();
	});

	it('focuses the first of two that say so', async () => {
		await open({
			buttons: [
				{ content: 'Cancel', autofocus: true },
				{ content: 'Rename', autofocus: true }
			]
		});
		await expect.element(button('Cancel')).toHaveFocus();
	});

	it('focuses its close button otherwise', async () => {
		await open({ holds: ['field'], buttons: [{ content: 'Rename' }] });
		await expect.element(button('Close')).toHaveFocus();
	});

	it('focuses the element of initialFocusRef', async () => {
		await open({
			holds: ['field'],
			startsAt: true,
			buttons: [{ content: 'Rename', autofocus: true }]
		});
		await expect.element(page.getByLabelText('Name')).toHaveFocus();
	});

	it('leaves the focus where it is as initialFocusRef changes', async () => {
		const { rerender } = await open({ holds: ['field'] });
		await rerender({ startsAt: true });
		await frames();
		await expect.element(button('Close')).toHaveFocus();
	});

	it('says what it is in data-component, unless the app does', async () => {
		await render(DialogCaseTest, { own: { 'data-component': 'ConfirmationDialog' } as object });
		expect(drawn()[0].dataset.component).toBe('ConfirmationDialog');
	});

	it('is closed by its close button', async () => {
		const { said } = await open();
		await userEvent.click(button('Close'));
		expect(said).toEqual(['close-button']);
		expect(drawn()).toHaveLength(0);
	});

	it('is closed by a press on the backdrop', async () => {
		const { said } = await open();
		await press([5, 5]);
		expect(said).toEqual(['escape']);
	});

	it.each([
		['one that starts in it', [500, 360], [5, 5]],
		['one that ends in it', [5, 5], [500, 360]],
		['one in it', [500, 360], [500, 360]]
	] as [string, [number, number], [number, number]][])(
		'is not closed by a press on the backdrop, for %s',
		async (_, from, to) => {
			const { said } = await open();
			await press(from, to);
			expect(said).toEqual([]);
		}
	);

	it('is closed by Escape, one at a time', async () => {
		const { said } = await open({ holds: ['inner'] });
		await userEvent.click(button('Open another'));
		await userEvent.keyboard('{Escape}');
		expect(said).toEqual(['another escape']);
		await expect.element(button('Open another')).toHaveFocus();
		await userEvent.keyboard('{Escape}');
		expect(said).toEqual(['another escape', 'escape']);
		await expect.element(button('Open')).toHaveFocus();
	});

	it('gives the focus to the element of returnFocusRef as it closes', async () => {
		await open({ returnsTo: true });
		await userEvent.keyboard('{Escape}');
		await expect.element(button('Behind')).toHaveFocus();
	});

	it('has buttons that load', async () => {
		const { said } = await open({
			buttons: [
				{ content: 'Cancel', autofocus: true },
				{ content: 'Rename', loading: true }
			]
		});
		await expect.element(button('Cancel')).toHaveFocus();
		await expect.element(button('Cancel')).toHaveAttribute('data-loading', 'false');
		await expect.element(button('Rename')).toHaveAttribute('data-loading', 'true');
		await userEvent.click(button('Rename'), { force: true });
		expect(said).toEqual([]);
	});

	it('is as wide as it is told', async () => {
		const { rerender } = await open({ own: { width: 'small' } });
		const [dialog] = drawn();
		expect(dialog.dataset.width).toBe('small');
		expect(dialog.style.getPropertyValue('--dialog-width')).toBe('');
		for (const width of ['400px', 400]) {
			await rerender({ own: { width } });
			expect(dialog.dataset.width).toBeUndefined();
			expect(dialog.style.getPropertyValue('--dialog-width')).toBe('400px');
			expect(box(dialog).width).toBe(400);
		}
	});
});

describe('Dialog, as a dialog element', () => {
	it('has the page behind it out of reach', async () => {
		const { said } = await open();
		expect(drawn()[0].matches(':modal')).toBe(true);
		(button('Behind').element() as HTMLElement).focus();
		await expect.element(button('Close')).toHaveFocus();
		await userEvent.click(button('Behind'), { force: true });
		expect(said).not.toContain('pressed behind');
	});

	it('is open for as long as it is drawn, where the app keeps it', async () => {
		const { said } = await open({ refuses: true, holds: ['field'] });
		for (let n = 0; n < 5; n++) await userEvent.keyboard('{Escape}');
		await userEvent.click(page.getByLabelText('Name'));
		for (let n = 0; n < 5; n++) await userEvent.keyboard('{Escape}');
		expect(said).toEqual(Array(10).fill('escape'));
		expect(drawn()[0].open).toBe(true);
	});

	it('is closed by what a device has in place of Escape', async () => {
		const { said } = await open();
		const asked = new Event('cancel', { cancelable: true });
		drawn()[0].dispatchEvent(asked);
		expect(asked.defaultPrevented).toBe(true);
		expect(said).toEqual(['escape']);
	});

	it('opens again where the browser has closed it and the app keeps it', async () => {
		const { said } = await open({ refuses: true });
		const [dialog] = drawn();
		dialog.dispatchEvent(new Event('cancel'));
		dialog.close();
		await expect.poll(() => dialog.open).toBe(true);
		expect(dialog.matches(':modal')).toBe(true);
		expect(said).toEqual(['escape']);
		dialog.close();
		await expect.poll(() => said).toEqual(['escape', 'close-button']);
	});

	it('is closed by a form with the method dialog', async () => {
		const { said } = await open({ holds: ['method'] });
		await userEvent.click(button('Send'));
		await expect.poll(() => drawn().length).toBe(0);
		expect(said).toEqual(['close-button']);
	});

	it('has a menu in it in the part of the page that is seen', async () => {
		await page.viewport(1000, 260);
		await open({ holds: ['menu'], tall: true, own: { align: 'bottom', width: 'small' } });
		await userEvent.click(button('Menu'));
		const menu = page.getByRole('menu').element();
		await expect.poll(() => box(menu).bottom).toBeLessThanOrEqual(260);
		expect(box(menu).top).toBeGreaterThanOrEqual(0);
	});

	it('has a button of its footer submit a form in it, as Enter does', async () => {
		const { said } = await open({
			holds: ['form'],
			buttons: [{ content: 'Save', type: 'submit', form: 'form', onclick: undefined }]
		});
		await userEvent.click(button('Save'));
		expect(said).toEqual(['submitted']);
		await userEvent.click(page.getByLabelText('Name'));
		await userEvent.keyboard('{Enter}');
		expect(said).toEqual(['submitted', 'submitted']);
	});

	it('is left open by a file input that is canceled', async () => {
		const { said } = await open({ holds: ['file'] });
		const input = page.getByLabelText('File').element();
		const canceled = new Event('cancel', { bubbles: true, cancelable: true });
		input.dispatchEvent(canceled);
		expect(canceled.defaultPrevented).toBe(false);
		expect(said).toEqual([]);
	});

	it('is under one in it that opens with it', async () => {
		const { said } = await open({ holds: ['inner'], opened: true });
		expect(document.elementFromPoint(500, 360)?.closest('dialog')).toBe(drawn()[1]);
		expect(drawn()[1].contains(document.activeElement)).toBe(true);
		await userEvent.keyboard('{Escape}');
		expect(said).toEqual(['another escape']);
	});

	it('has the overlays in it above it, with room for them', async () => {
		const { said } = await open({ holds: ['menu'], own: { width: 'small' } }, settleByItself);
		await userEvent.click(button('Menu'));
		const menu = page.getByRole('menu').element();
		expect(menu.closest('dialog')).toBe(drawn()[0]);
		await expect.poll(() => box(menu).width).toBeGreaterThan(box(drawn()[0]).width);
		await userEvent.keyboard('{Escape}');
		expect(said).toEqual([]);
		await expect.element(button('Menu')).toHaveFocus();
		await userEvent.click(button('Menu'));
		await userEvent.click(page.getByRole('menuitem', { name: 'One' }));
		expect(said).toEqual(['chose One']);
	});

	it('has the overlays in it above its footer', async () => {
		await open({ holds: ['menu'], own: { width: 'small' }, buttons: [{ content: 'Rename' }] });
		await userEvent.click(button('Menu'));
		const menu = page.getByRole('menu').element();
		const footer = box(part('Dialog.Footer'));
		await expect.poll(() => box(menu).bottom).toBeGreaterThan(footer.top + 10);
		await expect
			.poll(() => document.elementFromPoint(footer.left + 30, footer.top + 5)?.closest('ul'))
			.toBe(menu);
	});

	it('has an overlay in it at its place in the window', async () => {
		await open({ holds: ['placed'] }, settleByItself);
		const overlay = button('Placed').element().closest('.Overlay')!;
		await expect.poll(() => [box(overlay).left, box(overlay).top]).toEqual([8, 40]);
	});

	it('is in the middle of the window, whatever the page resets', async () => {
		const reset = document.head.appendChild(document.createElement('style'));
		reset.textContent = '* { margin: 0; }';
		added.push(reset);
		await open({ own: { style: '--overlay-bgColor: rgb(1, 2, 3)' } });
		const { left, right, top, bottom } = box(drawn()[0]);
		expect([left, right].map(Math.round)).toEqual([180, 820]);
		expect(Math.round(top + bottom)).toBe(720);
		expect(getComputedStyle(drawn()[0]).backgroundColor).toBe('rgb(1, 2, 3)');
	});

	it('has an overlay in it that opens with it', async () => {
		await open({ holds: ['overlay'], opened: true });
		await expect.element(button('In the overlay')).toHaveFocus();
		const overlay = part('AnchoredOverlay') ?? button('In the overlay').element();
		expect(overlay.closest('dialog')).toBe(drawn()[0]);
		await userEvent.click(button('In the overlay'));
	});

	it('has the overlays in it after what is in it, for Tab', async () => {
		await open({ holds: ['menu'], buttons: [{ content: 'Rename' }] });
		expect(drawn()[0].lastElementChild?.className).toContain('DialogPortals');
	});

	it('leaves an overlay under it open', async () => {
		await render(DialogPage, { fromOverlay: true, holds: ['field'] });
		await userEvent.click(button('Filter'));
		await userEvent.click(button('Open'));
		settle();
		await userEvent.click(page.getByLabelText('Name'));
		await expect.element(page.getByLabelText('Name')).toHaveFocus();
		expect(button('Open').element().checkVisibility()).toBe(true);
		await press([5, 5]);
		expect(drawn()).toHaveLength(0);
		await expect.element(button('Open')).toHaveFocus();
	});

	it('has an overlay beside its button once it has stopped moving', async () => {
		await open({ holds: ['overlay'], opened: true }, settleByItself);
		const overlay = button('In the overlay').element().closest('.Overlay')!;
		const more = box(button('More').element());
		await expect.poll(() => box(overlay).left).toBeCloseTo(more.left, 0);
		await expect.poll(() => box(overlay).top).toBeCloseTo(more.bottom + 4, 0);
	});

	it('has what is said in it said', async () => {
		await open({ holds: ['status'] });
		await userEvent.click(button('Send'));
		await expect
			.poll(() => drawn()[0].querySelector('live-region')?.shadowRoot?.textContent)
			.toContain('Sent');
	});

	it('has text of its own, whatever the text around it', async () => {
		const around = document.body.appendChild(document.createElement('h2'));
		added.push(around);
		around.style.cssText = 'color: red; text-align: center; white-space: nowrap; font-weight: 700;';
		await render(DialogCaseTest, { target: around, props: { own: { title } } });
		const { color, textAlign, whiteSpace, fontWeight } = getComputedStyle(part('Dialog.Body'));
		expect({ textAlign, whiteSpace, fontWeight }).toEqual({
			textAlign: 'start',
			whiteSpace: 'normal',
			fontWeight: '400'
		});
		expect(color).toBe(getComputedStyle(document.body).color);
	});
});

describe('Dialog, where it departs from Primer', () => {
	const three = [{ content: 'One' }, { content: 'Two', autofocus: true }, { content: 'Three' }];

	it('goes on from the button that it focuses with Tab', async () => {
		await open({ buttons: three });
		await userEvent.tab();
		await expect.element(button('Three')).toHaveFocus();
		await userEvent.tab({ shift: true });
		await userEvent.tab({ shift: true });
		await expect.element(button('One')).toHaveFocus();
	});

	it.each(['ltr', 'rtl'])('goes from button to button with the arrow keys, in %s', async (dir) => {
		document.documentElement.dir = dir;
		const [forwards, back] = dir === 'rtl' ? ['Left', 'Right'] : ['Right', 'Left'];
		await open({ buttons: three });
		const at = [];
		for (const key of [forwards, forwards, back, back, back]) {
			await userEvent.keyboard(`{Arrow${key}}`);
			at.push(focused());
		}
		expect(at).toEqual(['Three', 'Three', 'Two', 'One', 'One']);

		// The footer doesn't scroll for it.
		const pressed = new KeyboardEvent('keydown', {
			key: `Arrow${forwards}`,
			bubbles: true,
			cancelable: true
		});
		document.activeElement!.dispatchEvent(pressed);
		expect(pressed.defaultPrevented).toBe(true);
	});

	it('leaves the arrow keys with another key, and other keys, to the browser', async () => {
		await open({ buttons: three });
		for (const init of [
			{ key: 'ArrowLeft', altKey: true },
			{ key: 'ArrowLeft', ctrlKey: true },
			{ key: 'ArrowLeft', metaKey: true },
			{ key: 'ArrowLeft', shiftKey: true },
			{ key: 'ArrowUp' }
		]) {
			const pressed = new KeyboardEvent('keydown', { ...init, bubbles: true, cancelable: true });
			document.activeElement!.dispatchEvent(pressed);
			expect(pressed.defaultPrevented).toBe(false);
			expect(focused()).toBe('Two');
		}
	});

	it('has the focus where the button to focus is disabled', async () => {
		await open({
			buttons: [{ content: 'Cancel' }, { content: 'Rename', autofocus: true, disabled: true }]
		});
		await expect.element(button('Close')).toHaveFocus();
	});

	it('has the focus itself where there is nothing to focus', async () => {
		await userEvent.keyboard('{F8}');
		await render(DialogParts, { title: {} });
		expect(document.activeElement).toBe(drawn()[0]);
		expect(getComputedStyle(drawn()[0]).outlineStyle).toBe('none');
	});

	it('focuses a button that comes later and says so', async () => {
		await open({ holds: ['step'] });
		await userEvent.tab();
		await expect.element(button('Next')).toHaveFocus();
		await userEvent.keyboard('{Enter}');
		await expect.element(button('Finish')).toHaveFocus();
	});

	it("gives the focus back to its footer's button that opened another", async () => {
		await open({ holds: ['inner'], buttons: [{ content: 'First' }, { content: 'Second' }] });
		await userEvent.click(button('Second'));
		expect(drawn()).toHaveLength(2);
		await userEvent.keyboard('{Escape}');
		await expect.element(button('Second')).toHaveFocus();
	});

	it('gives the focus back to the button of the menu that opened it', async () => {
		await render(DialogPage, { fromMenu: true });
		await userEvent.click(button('Actions'));
		await userEvent.click(page.getByRole('menuitem', { name: 'Rename' }));
		await expect.poll(() => drawn().length).toBe(1);
		expect(drawn()[0].contains(document.activeElement)).toBe(true);
		await userEvent.keyboard('{Escape}');
		await expect.element(button('Actions')).toHaveFocus();
	});

	it('is left open by a press on the backdrop with a form in it', async () => {
		const { said } = await open({ holds: ['form'] });
		await press([5, 5]);
		expect(said).toEqual([]);
		await userEvent.keyboard('{Escape}');
		expect(said).toEqual(['escape']);
	});

	it('is left open by an Escape that ends what is being composed', async () => {
		const { said } = await open({ holds: ['field'] });
		const input = page.getByLabelText('Name').element();
		const escape = (init: KeyboardEventInit) => {
			const pressed = new KeyboardEvent('keydown', {
				key: 'Escape',
				bubbles: true,
				cancelable: true,
				...init
			});
			input.dispatchEvent(pressed);
			return pressed.defaultPrevented;
		};
		// Prevented, so that the browser doesn't close it either. Safari's has only the key code.
		expect(escape({ isComposing: true })).toBe(true);
		expect(escape({ keyCode: 229 })).toBe(true);
		expect(said).toEqual([]);
		escape({});
		expect(said).toEqual(['escape']);
	});

	it.runIf(server.browser === 'chromium')(
		"is left open by the browser's own Escape while text is composed",
		async () => {
			const { said } = await open({ holds: ['field'] });
			const input = page.getByLabelText('Name').element() as HTMLInputElement;
			input.focus();
			await cdp().send('Input.imeSetComposition', {
				text: 'に',
				selectionStart: 1,
				selectionEnd: 1
			});
			expect(input.value).toBe('に');
			for (const type of ['rawKeyDown', 'keyUp'] as const)
				await cdp().send('Input.dispatchKeyEvent', {
					type,
					key: 'Escape',
					code: 'Escape',
					windowsVirtualKeyCode: 27
				});
			await frames();
			expect(said).toEqual([]);
			expect(drawn()[0].open).toBe(true);
		}
	);

	it.each(['left', 'right'] as const)('is at the %s in right-to-left text', async (position) => {
		document.documentElement.dir = 'rtl';
		await open({ own: { position } });
		const { left, right, height } = box(drawn()[0]);
		expect([left, right]).toEqual(position === 'left' ? [0, 640] : [360, 1000]);
		expect(height).toBe(720);
		const { borderTopLeftRadius, borderTopRightRadius } = getComputedStyle(drawn()[0]);
		expect([borderTopLeftRadius, borderTopRightRadius]).toEqual(
			position === 'left' ? ['0px', '12px'] : ['12px', '0px']
		);
	});

	it.each(['left', 'right'] as const)(
		'keeps to a narrow window in its middle, for one at the %s',
		async (regular) => {
			await page.viewport(400, 600);
			await render(DialogCaseTest, {
				own: { title, position: { narrow: 'center', regular } },
				paragraphs: 40,
				buttons: [{ content: 'Rename' }]
			});
			settle();
			const { top, bottom, left, right } = box(drawn()[0]);
			expect([left, right, top, bottom].map(Math.round)).toEqual([32, 368, 32, 568]);
			expect(getComputedStyle(drawn()[0]).animationName).toContain('scaleFade');
		}
	);

	it.each([
		[1000, 'top', [64, 688]],
		[1000, 'bottom', [32, 656]],
		[400, 'top', [64, 688]],
		[400, 'bottom', [32, 656]]
	] as const)('keeps off both edges, %i wide, aligned to the %s', async (width, align, edges) => {
		await page.viewport(width, 720);
		await render(DialogCaseTest, { own: { title, align }, paragraphs: 60 });
		settle();
		expect([box(drawn()[0]).top, box(drawn()[0]).bottom].map(Math.round)).toEqual(edges);
	});

	it('breaks a long word in its title, with its close button beside it', async () => {
		await open({ own: { title: 'feature/' + 'a'.repeat(200), subtitle: 'b'.repeat(200) } });
		expect(box(part('Dialog.CloseButton')).right).toBeLessThanOrEqual(box(drawn()[0]).right);
		const header = part('Dialog.Header');
		expect(header.scrollWidth).toBe(header.clientWidth);
	});

	it('has the buttons of its footer in lines with little in its body', async () => {
		await render(DialogCaseTest, {
			own: { title },
			buttons: [{ content: 'Cancel' }, { content: 'Rename' }],
			paragraphs: 0
		});
		await frames();
		expect(part('ScrollableRegion').clientHeight).toBeLessThan(48);
		expect(drawn()[0].dataset.footerButtonLayout).toBe('wrap');
	});

	it('has them in lines again once there is room', async () => {
		await page.viewport(1000, 290);
		await render(DialogCaseTest, dialogs['many buttons']);
		const layout = () => drawn()[0].dataset.footerButtonLayout;
		await expect.poll(layout).toBe('scroll');
		// As little room as before, now that they are in one line.
		await page.viewport(1000, 286);
		await frames();
		expect(layout()).toBe('scroll');
		await page.viewport(1000, 720);
		await expect.poll(layout).toBe('wrap');
	});

	it('has no footer for no buttons', async () => {
		const { rerender } = await render(DialogCaseTest, { own: { title }, buttons: [] });
		expect(part('Dialog.Footer')).toBeNull();
		expect(drawn()[0].dataset.hasFooter).toBeUndefined();

		await rerender({ buttons: [{ content: 'Rename' }] });
		expect(drawn()[0].dataset.footerButtonLayout).toBe('wrap');
		await rerender({ buttons: [] });
		await page.viewport(400, 720);
		await frames();
		expect(drawn()[0].dataset.footerButtonLayout).toBeUndefined();
	});

	it('has its own name and description, and those that the app gives it', async () => {
		const { rerender } = await open({ own: { subtitle: 'Its subtitle' } });
		const [dialog] = drawn();
		expect(dialog).toHaveAccessibleName(title);
		expect(dialog).toHaveAccessibleDescription('Its subtitle');

		const other = document.createElement('p');
		Object.assign(other, { id: 'other', textContent: 'More' });
		dialog.append(other);
		await rerender({ own: { subtitle: 'Its subtitle', 'aria-describedby': 'other', id: 'mine' } });
		expect(dialog).toHaveAccessibleDescription('More Its subtitle');
		expect(dialog.id).toBe('mine');

		await rerender({ own: { 'aria-label': 'Labelled' } });
		expect(dialog).toHaveAccessibleName('Labelled');
		expect(dialog.hasAttribute('aria-labelledby')).toBe(false);
		expect(dialog.hasAttribute('aria-describedby')).toBe(false);

		await rerender({ own: { 'aria-label': 'Labelled', 'aria-labelledby': 'other' } });
		expect(dialog).toHaveAccessibleName('More');
		expect(dialog.hasAttribute('aria-label')).toBe(false);
	});

	it('has a body named as it is, where that scrolls', async () => {
		await render(DialogCaseTest, { own: { title, 'aria-label': 'Labelled' }, paragraphs: 60 });
		await expect.element(page.getByRole('region', { name: 'Labelled' })).toBeVisible();
		expect(part('ScrollableRegion').tabIndex).toBe(0);
	});

	describe.runIf(server.browser === 'chromium')('in forced colors', () => {
		const emulate = (value: string) =>
			cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value }] });
		afterEach(() => emulate(''));

		it('has an outline', async () => {
			await emulate('active');
			await render(DialogParts, { title: {} });
			expect(document.activeElement).toBe(drawn()[0]);
			const { outlineStyle, outlineWidth } = getComputedStyle(drawn()[0]);
			expect([outlineStyle, outlineWidth]).toEqual(['solid', '1px']);
		});
	});
});

describe('the parts of a Dialog', () => {
	it('are drawn in place of its own', async () => {
		await render(DialogParts, { title: {}, body: {}, footer: true });
		expect(drawn()[0].textContent).toMatch(/^\s*Its own title\s*Its own body\s*Its own footer\s*$/);
		expect(drawn()[0].dataset.hasFooter).toBe('');
	});

	it.each([undefined, 'mine'])('name and describe it, with the id %s', async (id) => {
		await render(DialogParts, {
			title: { id },
			subtitle: { id: id && 'other' }
		});
		expect(drawn()[0]).toHaveAccessibleName('Its own title');
		expect(drawn()[0]).toHaveAccessibleDescription('Its own subtitle');
		if (id) expect(document.querySelector('h1')?.id).toBe(id);
		if (id) expect(document.querySelector('h2')?.id).toBe('other');
	});

	it('give each variable bound to a ref its element, and null once it is gone', async () => {
		const told = vi.fn<(refs: Record<string, Element | null | undefined>) => void>();
		const { rerender } = await render(DialogRefs, { told });
		const refs = Object.entries(told.mock.lastCall![0]);
		expect(refs).toHaveLength(7);
		for (const [name, element] of refs) {
			expect(element, name).toBeInstanceOf(Element);
			expect(element, name).toBe(part(name));
		}
		await rerender({ show: false });
		expect(Object.values(told.mock.lastCall![0])).toEqual(Array(7).fill(null));
	});

	it('follow the id of the title', async () => {
		const { rerender } = await render(DialogParts, { title: { id: 'one' }, subtitle: {} });
		await rerender({ title: { id: 'two' }, subtitle: undefined });
		await frames();
		expect(drawn()[0]).toHaveAccessibleName('Its own title');
		expect(drawn()[0].hasAttribute('aria-describedby')).toBe(false);
	});

	it('have a close button that closes it, or does what it is told', async () => {
		const [onClose, own] = [vi.fn(), vi.fn()];
		const { rerender } = await render(DialogParts, { close: {}, onClose });
		await userEvent.click(button('Close'));
		expect(onClose.mock.calls).toEqual([['close-button']]);
		await rerender({ close: { onClose: own, 'aria-label': 'Cerrar', id: 'mine' }, onClose });
		await userEvent.click(button('Cerrar'));
		expect(own).toHaveBeenCalledOnce();
		expect(onClose).toHaveBeenCalledOnce();
		expect(button('Cerrar').element().id).toBe('mine');
	});

	it('have only Escape and a press on the close button close it from there', async () => {
		const onClose = vi.fn();
		await render(DialogParts, { close: {}, onClose });
		await expect.element(button('Close')).toHaveFocus();
		for (const key of ['{Shift}', '{ArrowDown}', 'a']) await userEvent.keyboard(key);
		expect(onClose).not.toHaveBeenCalled();
		await userEvent.keyboard('{Enter}');
		expect(onClose.mock.calls).toEqual([['close-button']]);
	});

	it('have the text of a button as a snippet', async () => {
		const content = createRawSnippet(() => ({ render: () => '<em>Save it</em>' }));
		await open({ buttons: [{ content }] });
		await expect.element(button('Save it')).toBeVisible();
		expect(button('Save it').element().querySelector('em')).not.toBeNull();
	});

	it('have it closed by one Escape from there, though the tooltip is open', async () => {
		const onClose = vi.fn();
		await render(DialogParts, { close: {}, onClose });
		await userEvent.hover(button('Close'));
		await expect.poll(() => document.querySelector(':popover-open')).not.toBeNull();
		await userEvent.keyboard('{Escape}');
		expect(onClose.mock.calls).toEqual([['escape']]);
	});
});

describe('the page behind a Dialog', () => {
	const root = document.documentElement;
	const isHeld = () =>
		[root, document.body].filter((element) => getComputedStyle(element).overflowY === 'hidden');

	/** Has the window's scrollbar be as wide as some are, until the page is held. */
	const withScrollbar = (width: number) =>
		vi
			.spyOn(window, 'innerWidth', 'get')
			.mockImplementation(() => root.clientWidth + (isHeld().length ? 0 : width));

	it('is held, and let go once the last is closed', async () => {
		withScrollbar(15);
		await open({ holds: ['inner'], tall: true });
		expect(isHeld()).toEqual([document.body]);
		expect(getComputedStyle(root).paddingRight).toBe('15px');

		await userEvent.click(button('Open another'));
		expect(getComputedStyle(root).paddingRight).toBe('15px');
		await userEvent.keyboard('{Escape}');
		expect(isHeld()).toEqual([document.body]);
		expect(getComputedStyle(root).paddingRight).toBe('15px');

		await userEvent.keyboard('{Escape}');
		expect(isHeld()).toEqual([]);
		expect(getComputedStyle(root).paddingRight).toBe('0px');
		expect(root.hasAttribute('style')).toBe(false);
	});

	it('has a property for its padding that nothing else inherits', async () => {
		await open();
		root.style.setProperty('--prc-dialog-scrollgutter', '25px');
		const [ofRoot, ofBody] = [root, document.body].map((element) =>
			getComputedStyle(element).getPropertyValue('--prc-dialog-scrollgutter')
		);
		expect([ofRoot, ofBody]).toEqual(['25px', '0px']);
	});

	it('is held by the html element, where that says how the window scrolls', () => {
		root.style.cssText = 'overflow-y: scroll; padding-right: 10px;';
		withScrollbar(15);
		const release = lockScroll(document);
		// The rules for it are Dialog's.
		expect(root.hasAttribute('data-dialog-scroll-disabled')).toBe(true);
		expect(document.body.hasAttribute('data-dialog-scroll-disabled')).toBe(false);
		expect(root.style.getPropertyValue('--prc-dialog-scrollgutter')).toBe('25px');
		release();
		expect(root.getAttributeNames().filter((name) => name.includes('dialog'))).toEqual([]);
		expect(root.style.cssText).toBe('overflow-y: scroll; padding-right: 10px;');
	});
});

describe('Dialog, once the page hydrates', () => {
	it('opens what the server has drawn', async () => {
		const target = document.body.appendChild(document.createElement('div'));
		added.push(target);
		target.innerHTML = serverMarkup;
		const [dialog] = drawn();
		expect(dialog.checkVisibility()).toBe(false);
		const mounted = hydrate(DialogPage, { target, props: { opened: true, holds: ['field'] } });
		await frames();
		expect(drawn()).toEqual([dialog]);
		expect(dialog.matches(':modal')).toBe(true);
		expect(dialog).toHaveAccessibleName(title);
		await unmount(mounted);
	});
});
