// @primer/react 38.50.0's own tests of Button and LinkButton
// (packages/react/src/Button/__tests__/Button.test.tsx), without those of the flag that is left out, and
// tests of how they are drawn, beside Primer's own markup and stylesheets, and of what the port does
// otherwise.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import type { LiveRegionElement } from '@primer/live-region-element';
import { flushSync, hydrate, unmount as unmountApp } from 'svelte';
import { cdp, page, server, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from 'vitest-browser-svelte';
import {
	asDrawn,
	asPorted,
	buttons,
	primerMarkup,
	type ButtonCase
} from '../../testing/ButtonMarkup.js';
import primerStyles from '../../testing/ButtonPrimer.css?raw';
import serverMarkup from '../../testing/Button.server.txt?raw';
import serverParagraph from '../../testing/ButtonParagraph.server.txt?raw';
import hintStyles from '../../testing/KeybindingHintPrimer.css?raw';
import KeybindingHint from '../KeybindingHint/KeybindingHint.svelte';
import ButtonCases from './ButtonCases.test.svelte';
import ButtonPage from './ButtonPage.test.svelte';

const button = () => document.querySelector<HTMLElement>('.ButtonBase')!;
const part = (name: string) => button().querySelector<HTMLElement>(`[data-component="${name}"]`);

// Draws a button, over what a case has.
const draw = (given: Record<string, unknown> = {}, drawn: ButtonCase = { text: 'Save' }) =>
	render(ButtonCases, { ...drawn, given });

// Elements a test puts on the page by itself, which go with it.
const added: Element[] = [];

function add<Name extends keyof HTMLElementTagNameMap>(
	name: Name,
	parent: Element = document.body
) {
	const element = parent.appendChild(document.createElement(name));
	added.push(element);
	return element;
}

beforeEach(() => {
	Object.assign(document.documentElement.dataset, { colorMode: 'light', lightTheme: 'light' });
	// As BaseStyles sets it on the page.
	add('style', document.head).textContent = '* { box-sizing: border-box; }';
});

afterEach(() => {
	// Before the live region goes, as a button that loads would have another made for it.
	cleanup();
	for (const element of added.splice(0)) element.remove();
	for (const region of document.querySelectorAll('live-region')) region.remove();
	for (const name of ['data-color-mode', 'data-light-theme', 'data-a11y-link-underlines', 'dir'])
		document.documentElement.removeAttribute(name);
	location.hash = '';
});

describe('LinkButton', () => {
	it('renders anchor attributes', async () => {
		await draw(
			{
				href: '/docs',
				download: 'file.txt',
				hreflang: 'en',
				referrerpolicy: 'no-referrer',
				title: 'Docs'
			},
			{ link: true, text: 'Docs' }
		);
		const link = page.getByRole('link', { name: 'Docs' });
		await expect.element(link).toHaveAttribute('download', 'file.txt');
		await expect.element(link).toHaveAttribute('hreflang', 'en');
		await expect.element(link).toHaveAttribute('referrerpolicy', 'no-referrer');
		await expect.element(link).toHaveAttribute('title', 'Docs');
	});
});

describe('Button', () => {
	it('renders a <button>', async () => {
		await draw({}, { text: 'Default' });
		expect(page.getByRole('button').element().textContent).toBe('Default');
	});

	it('preserves "onClick" prop', async () => {
		const onclick = vi.fn();
		await draw({ onclick });
		await userEvent.click(page.getByRole('button'));
		expect(onclick).toHaveBeenCalledTimes(1);
	});

	it('warns when a leading visual notification indicator has no leading visual', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const { rerender } = await draw({ notificationIndicator: 'leadingVisual' });
		expect(warn.mock.calls).toEqual([
			['Button: `notificationIndicator="leadingVisual"` requires a `leadingVisual` prop.']
		]);
		await rerender({ leading: 'icon' });
		expect(warn).toHaveBeenCalledTimes(1);
		warn.mockRestore();
	});

	it('respects the "disabled" prop', async () => {
		const onclick = vi.fn();
		await draw({ onclick, disabled: true });
		expect(button().hasAttribute('disabled')).toBe(true);
		button().click();
		expect(onclick).toHaveBeenCalledTimes(0);
	});

	it('should render the visuals before and after the button content', async () => {
		await draw({}, buttons['variant default']);
		const names = [...button().querySelectorAll('[data-component]')].map(
			(element) => (element as HTMLElement).dataset.component
		);
		expect(names.filter((name) => name !== 'Octicon')).toEqual([
			'buttonContent',
			'leadingVisual',
			'text',
			'trailingVisual',
			'trailingAction'
		]);
	});

	it.each([
		['a default loading announcement', undefined, 'Loading'],
		['a custom loading announcement', 'Action loading', 'Action loading']
	])('is described by %s, and only while it loads', async (_, loadingAnnouncement, words) => {
		const { rerender } = await draw({ id: 'it', loading: false, loadingAnnouncement });
		expect(button().hasAttribute('aria-describedby')).toBe(false);
		await rerender({ given: { id: 'it', loading: true, loadingAnnouncement } });
		expect(button().getAttribute('aria-describedby')).toBe('it-loading-announcement');
		expect(document.getElementById('it-loading-announcement')!.textContent).toBe(words);
		await expect.element(page.getByRole('button')).toHaveAccessibleDescription(words);
		await rerender({ given: { id: 'it', loading: false, loadingAnnouncement } });
		expect(button().hasAttribute('aria-describedby')).toBe(false);
	});

	it('should be described by loading announcement AND whatever is passed to aria-describedby', async () => {
		await draw({ id: 'it', loading: true, 'aria-describedby': 'button-description' });
		expect(button().getAttribute('aria-describedby')).toBe(
			'it-loading-announcement button-description'
		);
	});

	it('should only set aria-disabled to "true" when the button is in a loading state', async () => {
		const { rerender } = await draw({ loading: false });
		expect(button().hasAttribute('aria-disabled')).toBe(false);
		await rerender({ given: { loading: true } });
		expect(button().getAttribute('aria-disabled')).toBe('true');
	});

	it('should preserve the accessible button name when the button is in a loading state', async () => {
		await draw({ loading: true }, { text: 'content' });
		await expect.element(page.getByRole('button')).toHaveAccessibleName('content');
	});

	it('does not call onClick while loading, and remains focusable', async () => {
		const onclick = vi.fn();
		await draw({ variant: 'primary', loading: true, onclick });
		button().click();
		expect(onclick).not.toHaveBeenCalled();
		button().focus();
		expect(document.activeElement).toBe(button());
	});
});

// A stylesheet whose pseudo-classes are classes, for an element to be put in a state by one.
const withStates = (css: string) =>
	css.replace(/:(hover|active|focus-visible|focus)(?![\w-])/g, '.is-$1');

// Every variable of Primer's stylesheets with a value of its own, as many have the same one in a theme.
const names = new Set(Array.from(primerStyles.matchAll(/var\((--[\w-]+)/g), ([, name]) => name));
// Primer gives it no value, and the stylesheets another variable in its place.
names.delete('--focus-outline-color');
const ownValues = Array.from(names, (name, index) => {
	const at = index + 1;
	if (/shadow/i.test(name)) return [name, `0 0 ${at}px red`];
	if (/color/i.test(name)) return [name, `rgb(${at}, ${255 - at}, 0)`];
	if (/weight/i.test(name)) return [name, 100 + at];
	if (/lineHeight/i.test(name)) return [name, 1 + at / 100];
	return [name, `${at}px`];
}).map(([name, value]) => `${name}: ${value} !important;`);

// The port's stylesheet, which is on the page once a button has been.
async function ownStyles() {
	const { unmount } = await draw();
	const [styles, ...others] = [...document.styleSheets]
		.map((sheet) => sheet.ownerNode?.textContent ?? '')
		.filter((css) => css.includes('.ButtonBase'));
	expect(others).toEqual([]);
	await unmount();
	return styles;
}

describe("Button, beside Primer's", () => {
	it.each(Object.entries(buttons))("draws Primer's markup: %s", async (shape, drawn) => {
		const { container } = await render(ButtonCases, drawn);
		expect(asDrawn(container.innerHTML)).toBe(asPorted(primerMarkup[shape]));
	});

	const states = [
		'',
		'is-hover',
		'is-active',
		'is-hover is-active',
		'is-focus',
		'is-focus is-focus-visible'
	];
	const underlines = ['', 'is-hover'].flatMap((state) => [
		[state, 'true'],
		[state, 'false']
	]);

	const looks = [
		['', undefined, 'the theme'],
		...[...states.map((state) => [state, undefined]), ...underlines].map((of) => [...of, 'its own'])
	];

	// Apart, as all of them at once take WebKit most of the time a test has.
	it.each(['button', 'icon button'].flatMap((kind) => looks.map((of) => [kind, ...of])))(
		"is styled as Primer's, %s: state '%s', underlined links %s, with values of %s",
		async (kind, state, underlined, values) => {
			if (underlined) document.documentElement.dataset.a11yLinkUnderlines = underlined;
			const ours = await ownStyles();
			add('style', document.head).textContent = withStates(
				[ours, primerStyles, hintStyles].join('\n')
			);
			if (values === 'its own')
				add('style', document.head).textContent = `:root { ${ownValues.join(' ')} }`;
			const theirs = add('div');

			// What is seen of a button. What is in an icon, and what is hidden, have their own tests.
			const seen = (root: Element) =>
				[...root.querySelectorAll<HTMLElement>('*')].filter(
					(element) =>
						!element.closest(
							'svg *, [class*="VisuallyHidden"], [data-component=Spinner], [popover]'
						)
				);
			const properties = [...getComputedStyle(theirs)];

			// The properties an element has otherwise than Primer's.
			function differences(port: HTMLElement, primer: HTMLElement, pseudo?: string) {
				const [ours, primers] = [port, primer].map((element) => getComputedStyle(element, pseudo));
				return properties.filter((name) => {
					const [value, expected] = [ours, primers].map((style) => style.getPropertyValue(name));
					if (value === expected) return false;
					// The port's link starts its text where the text around it starts.
					if (name === 'text-align') return !(value === 'start' && expected === 'left');
					// The port gives a shortcut's keys a direction, and draws a span around a button that
					// loads, which is a block or by itself in a line, as Primer's div is.
					return !(name === 'unicode-bidi' && port.matches('kbd, [data-loading-wrapper]'));
				});
			}

			for (const [shape, drawn] of Object.entries(buttons)) {
				if ('alone' in drawn !== (kind === 'icon button')) continue;
				// Only a variant's colors change with its state, and only a link's underline with the page's.
				if (state && !/ (default|primary|invisible|danger|link|dot)$/.test(shape)) continue;
				if (underlined && !shape.endsWith('link')) continue;
				const own = drawn.own?.class as string | undefined;
				const { container, unmount } = await draw({ class: [own, state] }, drawn);
				theirs.innerHTML = primerMarkup[shape];
				// Too narrow for the text of one that wraps.
				for (const box of [container, theirs])
					box.style.width = shape.startsWith('wrap ') ? '120px' : '';
				theirs.querySelector('[class*="ButtonBase"]')!.className += ` ${state}`;
				const [port, primer] = [seen(container), seen(theirs)];
				expect(port.length, shape).toBe(primer.length);
				port.forEach((element, index) => {
					const what = `${shape}: ${element.className}`;
					expect(differences(element, primer[index]), what).toEqual([]);
					if (element.matches('.ButtonBase, .LeadingVisual'))
						expect(differences(element, primer[index], '::before'), what).toEqual([]);
				});
				await unmount();
			}
		}
	);
});

describe("Button, beyond Primer's tests", () => {
	// How far each part is from the side its text starts on.
	function offsets() {
		const { left, right } = button().getBoundingClientRect();
		const rtl = getComputedStyle(button()).direction === 'rtl';
		return ['leadingVisual', 'text', 'trailingVisual', 'trailingAction']
			.map((name) => part(name)?.getBoundingClientRect())
			.map((box) => box && Math.round((rtl ? right - box.right : box.left - left) * 2) / 2);
	}

	it.each(['small', 'medium', 'large'])(
		'has the same spaces in right-to-left text: %s',
		async (size) => {
			for (const drawn of [
				buttons['variant default'],
				buttons['count default'],
				buttons['loading all'],
				buttons['icon and count medium']
			]) {
				const { rerender, unmount } = await draw({ size }, drawn);
				const spaces = offsets();
				document.documentElement.dir = 'rtl';
				await rerender({});
				expect(offsets()).toEqual(spaces);
				document.documentElement.removeAttribute('dir');
				await unmount();
			}
		}
	);

	it('starts the text of a link that wraps where the text around it starts', async () => {
		await draw({ variant: 'link' });
		expect(getComputedStyle(button()).textAlign).toBe('start');
	});

	it.each(['', 'is-hover', 'is-active', 'is-hover is-active'])(
		"looks disabled, and not inactive, when it is both: state '%s'",
		async (state) => {
			add('style', document.head).textContent = withStates(await ownStyles());
			const looks = async (given: Record<string, unknown>) => {
				const { unmount } = await draw({ ...given, class: state });
				const { color, backgroundColor, borderTopColor, cursor } = getComputedStyle(button());
				await unmount();
				return { color, backgroundColor, borderTopColor, cursor };
			};
			for (const variant of ['default', 'primary', 'danger', 'invisible']) {
				const disabled = await looks({ variant, disabled: true });
				expect(await looks({ variant, disabled: true, inactive: true })).toEqual(disabled);
				expect(await looks({ variant, 'aria-disabled': true, inactive: true })).toEqual(disabled);
				expect(await looks({ variant, inactive: true })).not.toEqual(disabled);
			}
		}
	);

	describe.runIf(server.browser === 'chromium')('in forced colors', () => {
		const force = (value: string) =>
			cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value }] });

		afterEach(() => force('none'));

		it('has an outline while it has the focus from a click', async () => {
			await force('active');
			await draw();
			await userEvent.click(button());
			const { outlineStyle, outlineWidth } = getComputedStyle(button());
			expect([outlineStyle, outlineWidth]).toEqual(['solid', '1px']);
		});

		it.each([
			['dot button', () => getComputedStyle(button(), '::before')],
			['dot visual', () => getComputedStyle(part('leadingVisual')!, '::before')]
		])('shows its dot: %s', async (shape, dot) => {
			await force('active');
			await draw({}, buttons[shape]);
			const system = add('div');
			system.style.color = 'LinkText';
			expect(dot().backgroundColor).toBe(getComputedStyle(system).color);
			system.style.color = 'Canvas';
			expect(dot().backgroundColor).not.toBe(getComputedStyle(system).color);
		});
	});

	describe('while it is loading', () => {
		it.each(['submit', 'reset'] as const)('does not %s its form', async (type) => {
			const told = vi.fn<(what: string) => void>();
			const { rerender } = await render(ButtonPage, {
				shown: 'form',
				type,
				given: { loading: true },
				told
			});
			const field = page.getByRole('textbox');
			await userEvent.type(field, 'typed');
			// Enter in a field clicks the form's submit button, if it has one.
			if (type === 'submit') await userEvent.keyboard('{Enter}');
			button().click();
			button().focus();
			await userEvent.keyboard('{Enter} ');
			expect(told).not.toHaveBeenCalled();
			await expect.element(field).toHaveValue('typed');
			await rerender({ given: { loading: false } });
			button().click();
			expect(told.mock.calls).toEqual([[type]]);
		});

		it('does not follow its link', async () => {
			const { rerender } = await draw(
				{ href: '#there', loading: true },
				{ link: true, text: 'Go' }
			);
			button().click();
			expect(location.hash).toBe('');
			await rerender({ given: { href: '#there', loading: false } });
			button().click();
			expect(location.hash).toBe('#there');
		});

		it.each([
			['its aria-label', { 'aria-label': 'Save the draft' }, 'Save the draft'],
			['its aria-labelledby', { 'aria-labelledby': 'note' }, 'Noted'],
			['its text, for a blank aria-label', { 'aria-label': ' ' }, 'Save']
		])('is still named by %s', async (_, given, name) => {
			Object.assign(add('span'), { id: 'note', textContent: 'Noted' });
			const { rerender } = await draw({ ...given, loading: false });
			const drawn = page.getByRole('button');
			await expect.element(drawn).toHaveAccessibleName(name);
			await rerender({ given: { ...given, loading: true } });
			await expect.element(drawn).toHaveAccessibleName(name);
		});

		it('is named by its text alone once it has no spinner', async () => {
			const { rerender } = await draw({ loading: true });
			expect(button().getAttribute('aria-labelledby')).toBe(part('text')!.id);
			await rerender({ given: { loading: false } });
			expect(button().hasAttribute('aria-labelledby')).toBe(false);
			expect(part('text')!.hasAttribute('id')).toBe(false);
		});

		it('has ids of its own, or that start with its id', async () => {
			await draw({ loading: true });
			await draw({ loading: true });
			await draw({ loading: true, id: 'it' });
			const labels = [...document.querySelectorAll('[data-component=text]')].map(({ id }) => id);
			expect(new Set(labels).size).toBe(3);
			expect(labels[2]).toBe('it-label');
			expect(labels).not.toContain('undefined-label');
		});
	});

	describe('as it starts to load', () => {
		beforeEach(() => void vi.useFakeTimers());
		afterEach(() => void vi.useRealTimers());

		const said = () =>
			[...document.querySelectorAll<LiveRegionElement>('live-region')].map((region) =>
				region.getMessage('polite')
			);

		it.each([
			[undefined, 'Loading'],
			['Saving the draft', 'Saving the draft']
		])('has screen readers say so: %s', async (loadingAnnouncement, words) => {
			const { rerender } = await draw({ loading: false, loadingAnnouncement });
			await vi.advanceTimersByTimeAsync(1000);
			expect(said()).toEqual([]);
			await rerender({ given: { loading: true, loadingAnnouncement } });
			await vi.advanceTimersByTimeAsync(1000);
			expect(said()).toEqual([words]);
		});
	});

	it('is the same element, with the focus, as it starts and stops loading', async () => {
		const { rerender } = await draw({ loading: false });
		const drawn = button();
		drawn.focus();
		for (const loading of [true, false, true]) {
			await rerender({ given: { loading } });
			expect([button(), document.activeElement]).toEqual([drawn, drawn]);
		}
	});

	it('follows its props', async () => {
		const { container, rerender } = await render(ButtonCases, buttons.plain);
		const gone = { link: false, leading: undefined, trailing: undefined, action: undefined };
		for (const shape of [
			'variant danger',
			'count primary',
			'loading all',
			'loading trailing and action',
			'icon and count large',
			'block start',
			'link full',
			'not loading link',
			'empty',
			'plain'
		]) {
			await rerender({ ...gone, own: undefined, text: undefined, ...buttons[shape] });
			expect(asDrawn(container.innerHTML), shape).toBe(asPorted(primerMarkup[shape]));
		}
	});

	it('opens and closes a Details as its summary', async () => {
		const { container } = await render(ButtonPage, { shown: 'details' });
		const details = container.querySelector('details')!;
		for (const open of [true, false]) {
			button().click();
			expect(details.open).toBe(open);
		}
	});

	it('warns of an element that is no button, link or summary', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		await draw({ as: 'div' });
		expect(warn.mock.calls).toEqual([
			['This component should be an instanceof a semantic button or anchor']
		]);
		warn.mockRestore();
	});

	it.each([
		['tooltip', 'Save', 'Keeps it', 'Loading Keeps it'],
		['tooltip label', 'Keeps it', '', 'Loading']
	] as const)('can have a Tooltip: %s', async (shown, name, description, whileLoading) => {
		const { rerender } = await render(ButtonPage, { shown, given: { loading: false } });
		const drawn = page.getByRole('button');
		await expect.element(drawn).toHaveAccessibleName(name);
		await expect.element(drawn).toHaveAccessibleDescription(description);
		await userEvent.keyboard('{F8}');
		button().focus();
		await expect
			.poll(() => document.querySelector('[popover]')!.matches(':popover-open'))
			.toBe(true);
		await rerender({ given: { loading: true } });
		await expect.element(drawn).toHaveAccessibleName(name);
		await expect.element(drawn).toHaveAccessibleDescription(whileLoading);
	});

	it("leaves a shortcut's keys alone where they aren't in a button", async () => {
		await draw();
		const { container } = await render(KeybindingHint, { keys: 'K' });
		const keys = container.querySelector('[data-kbd-chord]')!;
		expect(getComputedStyle(keys).transitionDuration).toBe('0s');
		await draw({}, buttons['keys default']);
		const inButton = document.querySelector('.ButtonBase [data-kbd-chord]')!;
		expect(getComputedStyle(inButton).transitionDuration).toBe('0.08s');
	});

	it('takes over what the server drew', async () => {
		const drawn = add('div');
		drawn.innerHTML = serverMarkup;
		const inParagraph = add('div');
		inParagraph.innerHTML = serverParagraph;
		const elements = () => [...drawn.querySelectorAll('*'), ...inParagraph.querySelectorAll('*')];
		const before = elements();
		const apps = [
			hydrate(ButtonCases, { target: drawn, props: buttons['loading all'] }),
			hydrate(ButtonPage, {
				target: inParagraph,
				props: { shown: 'paragraph', given: { loading: true } }
			})
		];
		flushSync();
		expect(elements()).toEqual(before);
		for (const app of apps) await unmountApp(app);
	});
});
