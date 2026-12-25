// @primer/react 38.50.0's own tests (packages/react/src/Details/__tests__/Details.test.tsx), case
// by case, with `bind:open` and closeOnOutsideClick where Primer's use useDetails, and tests of the
// markup, of what Primer's hook does, and of the stylesheet, which Primer checks by screenshot.
import { hydrate, unmount, type ComponentProps } from 'svelte';
import { page, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import {
	asDrawn,
	asPorted,
	detailses,
	primerMarkup,
	withSortedAttributes,
	type DetailsCase
} from '../../testing/DetailsMarkup.js';
import closedMarkup from '../../testing/DetailsBound.closed.server.txt?raw';
import openMarkup from '../../testing/DetailsBound.open.server.txt?raw';
import DetailsBound from './DetailsBound.test.svelte';
import DetailsCases from './DetailsCases.test.svelte';

const noSummary =
	'The <Details> component must have a <summary> child component. You can either use <Details.Summary> or a native <summary> element.';

async function draw(given: DetailsCase = { summary: {} }) {
	const drawn = await render(DetailsCases, { given });
	const details = drawn.container.querySelector('details');
	if (!details) throw new Error('No details drawn');
	return { ...drawn, details, again: (next: DetailsCase) => drawn.rerender({ given: next }) };
}

const drawBound = (props: ComponentProps<typeof DetailsBound> = {}) =>
	render(DetailsBound, { closeOnOutsideClick: true, ...props });

const button = (name: string) => page.getByRole('button', { name, exact: true });
const outer = page.getByTestId('details');
const inner = page.getByTestId('inner');
const told = page.getByTestId('told');

// Whether the bound Details is open, by the browser and by what the app was told.
async function expectOpen(open: boolean, saying = String(open)) {
	await expect.element(outer).toHaveProperty('open', open);
	await expect.element(told).toHaveTextContent(saying);
}

// Long enough for the browser to tell a details that it opened or closed, which it does in a task
// of its own, and for Svelte to draw what follows.
const settled = () => new Promise((resolve) => setTimeout(resolve, 50));

afterEach(() => {
	vi.restoreAllMocks();
});

describe('Details', () => {
	it('renders with the custom className', async () => {
		const { details } = await draw({ class: 'test-class', summary: {} });
		expect(details).toHaveClass('Details', 'test-class');
	});

	it('Toggles when you click outside', async () => {
		await drawBound();
		document.body.click();
		await expect.element(outer).not.toHaveAttribute('open');
	});

	it('Accurately passes down open state', async () => {
		await drawBound();
		document.body.click();
		await expect.element(page.getByText('Closed', { exact: true })).toBeInTheDocument();
		await expect.element(outer).not.toHaveAttribute('open');
	});

	it('Can manipulate state with setOpen', async () => {
		await drawBound({ start: true });
		await userEvent.click(button('Close it'));
		await expect.element(page.getByText('Closed', { exact: true })).toBeInTheDocument();
		await expect.element(outer).not.toHaveAttribute('open');
	});

	it('Does not toggle when you click inside', async () => {
		await drawBound({ start: true });
		await userEvent.click(button('Inside'));
		await settled();
		await expect.element(page.getByText('Open', { exact: true })).toBeInTheDocument();
	});

	describe('Details.Summary', () => {
		it('should support a custom `className` on the container element', async () => {
			await draw({ summary: { class: 'custom-class' } });
			await expect.element(page.getByText('See', { exact: true })).toHaveClass('custom-class');
		});

		it('should pass extra props onto the container element', async () => {
			await draw({ summary: { 'data-testid': 'test' } });
			await expect
				.element(page.getByText('See', { exact: true }))
				.toHaveAttribute('data-testid', 'test');
		});
	});

	describe('Details data-component attributes', () => {
		it('renders data-component attributes', async () => {
			await draw();
			await expect.element(page.getByRole('group')).toHaveAttribute('data-component', 'Details');
			await expect
				.element(page.getByText('See', { exact: true }))
				.toHaveAttribute('data-component', 'Details.Summary');
		});
	});
});

describe("Details, beyond Primer's tests", () => {
	for (const [shape, given] of Object.entries(detailses)) {
		it(`draws Primer's markup: ${shape}`, async () => {
			const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
			const { container } = await draw(given);
			expect(withSortedAttributes(asDrawn(container.innerHTML))).toBe(
				withSortedAttributes(asPorted(primerMarkup[shape as keyof typeof primerMarkup]))
			);
			expect(warn.mock.calls).toEqual(shape === 'empty' ? [['Warning:', noSummary]] : []);
		});
	}

	it("hides its own summary's marker, a Details.Summary's or the page's", async () => {
		for (const summary of [{}, 'native'] as const) {
			const { container, unmount } = await draw({ summary });
			const drawn = container.querySelector('summary')!;
			expect(getComputedStyle(drawn).listStyleType).toBe('none');
			await unmount();
		}
		// Older Safaris draw the marker as an element of their own, which no style here shows.
		const rules = [...document.styleSheets].flatMap((sheet) => [...sheet.cssRules]);
		expect(rules.map((rule) => rule.cssText.replace(/\.svelte-[a-z0-9]+/g, ''))).toContain(
			'.Details > summary::-webkit-details-marker { display: none; }'
		);
	});

	it("leaves the marker of a page's own details inside it", async () => {
		await drawBound({ start: true });
		const plain = page.getByTestId('plain').element();
		expect(getComputedStyle(plain).listStyleType).toBe('disclosure-closed');
	});

	describe('its open', () => {
		it('is told to the app as its summary is clicked', async () => {
			await drawBound();
			await expectOpen(false, 'undefined');
			await userEvent.click(page.getByText('Closed', { exact: true }));
			await expectOpen(true);
			await userEvent.click(page.getByText('Open', { exact: true }));
			await expectOpen(false);
		});

		it('is told to the app as its summary is pressed from the keyboard', async () => {
			await drawBound();
			await userEvent.tab();
			await userEvent.keyboard('{Enter}');
			await expectOpen(true);
			await userEvent.keyboard(' ');
			await expectOpen(false);
		});

		it('follows the app', async () => {
			await drawBound({ closeOnOutsideClick: false });
			for (const [name, open] of [
				['Open it', true],
				['Close it', false],
				['Open it', true]
			] as const) {
				await userEvent.click(button(name));
				await expectOpen(open);
			}
		});

		it('is changed before its own ontoggle is called', async () => {
			const heard = vi.fn();
			await drawBound({ heard });
			await userEvent.click(page.getByText('Closed', { exact: true }));
			await expectOpen(true);
			expect(heard.mock.calls).toEqual([[true, true]]);
		});

		it('starts open given one it is not bound to, and closes', async () => {
			const { details, again } = await draw({ open: true, summary: {} });
			expect(details.open).toBe(true);
			await userEvent.click(page.getByText('See', { exact: true }));
			await settled();
			expect(details.open).toBe(false);
			await again({ open: false, summary: {} });
			await again({ open: true, summary: {} });
			expect(details.open).toBe(true);
			await settled();
			await again({ summary: {} });
			expect(details.open).toBe(false);
		});

		it('is what the app last gave it once the app gives it none', async () => {
			const { details, again } = await draw({ open: false, summary: {} });
			await userEvent.click(page.getByText('See', { exact: true }));
			await settled();
			expect(details.open).toBe(true);
			for (const open of [null, undefined]) {
				await again({ open, summary: {} });
				await settled();
				expect(details.open).toBe(false);
			}
		});

		it('is kept while the app gives it none and changes its other props', async () => {
			const { details, again } = await draw({ id: 'first', summary: {} });
			await userEvent.click(page.getByText('See', { exact: true }));
			await settled();
			await again({ id: 'second', summary: {} });
			expect(details.id).toBe('second');
			expect(details.open).toBe(true);
			await userEvent.click(page.getByText('See', { exact: true }));
			await settled();
			await again({ id: 'third', summary: {} });
			expect(details.open).toBe(false);
		});

		it('is false for each of a group of the same name but the last opened', async () => {
			await drawBound({ start: true, name: 'group', closeOnOutsideClick: false });
			await draw({ name: 'group', summary: {} });
			await userEvent.click(page.getByText('See', { exact: true }));
			await expectOpen(false);
		});
	});

	describe('a click outside of it', () => {
		it('closes it and tells the app', async () => {
			await drawBound({ start: true });
			await userEvent.click(told);
			await expectOpen(false);
		});

		it('leaves it open without closeOnOutsideClick, and calls nothing', async () => {
			const onClickOutside = vi.fn();
			await drawBound({ start: true, closeOnOutsideClick: false, onClickOutside });
			await userEvent.click(told);
			await settled();
			await expectOpen(true);
			expect(onClickOutside).not.toHaveBeenCalled();
		});

		it('calls onClickOutside, only while it is open', async () => {
			const onClickOutside = vi.fn<(event: MouseEvent) => void>();
			await drawBound({ onClickOutside });
			await userEvent.click(told);
			expect(onClickOutside).not.toHaveBeenCalled();
			await userEvent.click(page.getByText('Closed', { exact: true }));
			await expectOpen(true);
			await userEvent.click(told);
			await expectOpen(false);
			expect(onClickOutside).toHaveBeenCalledOnce();
			expect(onClickOutside.mock.calls[0][0].target).toBe(told.element());
		});

		it("leaves it open when onClickOutside prevents the event's default", async () => {
			await drawBound({
				start: true,
				onClickOutside: (event: MouseEvent) => event.preventDefault()
			});
			await userEvent.click(told);
			await settled();
			await expectOpen(true);
		});

		// Primer's closes again with the same click.
		it('leaves it open when the click opens it, and the next one closes it', async () => {
			const onClickOutside = vi.fn();
			await drawBound({ onClickOutside });
			await userEvent.click(button('Open it'));
			await settled();
			await expectOpen(true);
			expect(onClickOutside).not.toHaveBeenCalled();
			await userEvent.click(told);
			await expectOpen(false);
			expect(onClickOutside).toHaveBeenCalledOnce();
		});

		it('is not told of when the click closes it', async () => {
			const onClickOutside = vi.fn();
			await drawBound({ start: true, onClickOutside });
			await userEvent.click(button('Close it'));
			await settled();
			await expectOpen(false);
			expect(onClickOutside).not.toHaveBeenCalled();
		});

		it('closes it when the click is on the summary of another, which opens', async () => {
			await drawBound({ start: true });
			const { details } = await draw({ closeOnOutsideClick: true, summary: {} });
			await userEvent.click(page.getByText('See', { exact: true }));
			await expectOpen(false);
			expect(details.open).toBe(true);
		});
	});

	describe('a click inside of it', () => {
		// Primer's closes the outer Details.
		it('leaves it open, in a Details inside it too', async () => {
			const onClickOutside = vi.fn();
			await drawBound({ start: true, onClickOutside });
			await userEvent.click(button('Inside the inner'));
			await settled();
			await expectOpen(true);
			await userEvent.click(page.getByText('Inner summary', { exact: true }));
			await expect.element(inner).toHaveProperty('open', false);
			await settled();
			await expectOpen(true);
			expect(onClickOutside).not.toHaveBeenCalled();
		});

		// Primer's closes.
		it('leaves it open, on a button that removes itself too', async () => {
			await drawBound({ start: true });
			await userEvent.click(button('Remove me'));
			await expect.element(button('Remove me')).not.toBeInTheDocument();
			await settled();
			await expectOpen(true);
		});
	});

	describe('hydrated', () => {
		const early: [string, string, boolean, boolean][] = [
			['stays closed', closedMarkup, false, false],
			['stays open when it was opened before, and tells the app', closedMarkup, true, true],
			['stays open', openMarkup, false, true],
			['opens when it was closed before, as the app has it', openMarkup, true, true]
		];

		for (const [named, markup, clicked, open] of early) {
			it(named, async () => {
				const target = document.createElement('div');
				target.innerHTML = markup;
				document.body.append(target);
				const drawn = target.querySelector('details')!;
				const start = drawn.open || undefined;
				if (clicked) {
					await userEvent.click(target.querySelector('summary')!);
					await settled();
				}
				const app = hydrate(DetailsBound, { target, props: { start, closeOnOutsideClick: true } });
				try {
					await settled();
					await expectOpen(open, open ? 'true' : 'undefined');
					expect(target.querySelector('details')).toBe(drawn);
					if (open) {
						await userEvent.click(told);
						await expectOpen(false);
					}
				} finally {
					await unmount(app);
					target.remove();
				}
			});
		}
	});
});
