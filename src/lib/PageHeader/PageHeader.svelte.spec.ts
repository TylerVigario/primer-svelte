// @primer/react 38.50.0's own tests (packages/react/src/PageHeader/PageHeader.test.tsx), case by
// case, and tests of the stylesheet, which Primer checks by screenshot. Primer's tests of refs are
// in ../ref.svelte.spec.ts. Its test of a component as ParentLink's `as` isn't ported: the port takes
// none. Its tests of the attributes its root copies from its TitleArea and Navigation are ported as
// tests of what those attributes draw, which the port's stylesheet draws from the parts' own.
import '@primer/primitives/dist/css/primitives.css';
import '@primer/primitives/dist/css/functional/themes/light.css';
import { createRawSnippet } from 'svelte';
import { page, userEvent } from 'vitest/browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import type { PageHeaderElement, PageHeaderPart } from '../../testing/PageHeaderMarkup.js';
import PageHeaderInSnippets from './PageHeaderInSnippets.test.svelte';
import PageHeaderTitleContent from './PageHeaderTitleContent.test.svelte';
import PageHeaderTree from './PageHeaderTree.test.svelte';

// The widths at each edge of Primer's viewport ranges: narrow below 768px, wide from 1400px.
const widths = { narrow: 767, regular: 768, lastRegular: 1399, wide: 1400 };

async function draw(node: PageHeaderElement) {
	const drawn = await render(PageHeaderTree, { node });
	const root = drawn.container.firstElementChild;
	if (!(root instanceof HTMLElement)) throw new Error('No PageHeader drawn');
	return root;
}

function part(root: Element, dataComponent: string) {
	const found = root.querySelector(`[data-component="${dataComponent}"]`);
	if (!(found instanceof HTMLElement)) throw new Error(`No ${dataComponent} drawn`);
	return found;
}

const title = (props: Record<string, unknown> = {}): PageHeaderElement => [
	'TitleArea',
	props,
	['Title', {}, 'Title']
];

// What a token computes to here, for one property.
function token(name: string, property: string) {
	expect(getComputedStyle(document.documentElement).getPropertyValue(name)).not.toBe('');
	const probe = document.createElement('span');
	probe.style.setProperty(property, `var(${name})`);
	document.body.append(probe);
	const value = getComputedStyle(probe).getPropertyValue(property);
	probe.remove();
	return value;
}

// The font size, weight and line height that three tokens compute to here.
function font(size: string, weight: string, lineHeight: string) {
	const probe = document.createElement('div');
	for (const [property, name] of [
		['font-size', size],
		['font-weight', weight],
		['line-height', lineHeight]
	]) {
		expect(getComputedStyle(document.documentElement).getPropertyValue(name)).not.toBe('');
		probe.style.setProperty(property, `var(${name})`);
	}
	document.body.append(probe);
	const style = getComputedStyle(probe);
	const computed = [style.fontSize, style.fontWeight, style.lineHeight];
	probe.remove();
	return computed;
}

function pageStyle(rules: string) {
	const style = document.createElement('style');
	style.id = 'page-style';
	style.textContent = rules;
	document.head.append(style);
}

const html = (markup: string) => createRawSnippet(() => ({ render: () => markup }));

const interactiveTitleWarning =
	'When PageHeader.ContextArea or PageHeader.LeadingAction is present, we recommended not to include any interactive items in the PageHeader.TitleArea to make sure the focus order is logical.';

beforeEach(() => {
	Object.assign(document.documentElement.dataset, {
		colorMode: 'light',
		lightTheme: 'light',
		darkTheme: 'dark'
	});
});

afterEach(async () => {
	for (const name of ['colorMode', 'lightTheme', 'darkTheme'])
		delete document.documentElement.dataset[name];
	document.getElementById('page-style')?.remove();
	vi.restoreAllMocks();
	await page.viewport(1280, 720);
});

describe('PageHeader', () => {
	const classes: [PageHeaderPart, string][] = [
		['Root', 'PageHeader'],
		['ContextArea', 'ContextArea'],
		['ParentLink', 'ParentLink'],
		['ContextBar', 'ContextBar'],
		['TitleArea', 'TitleArea'],
		['ContextAreaActions', 'ContextAreaActions'],
		['LeadingAction', 'LeadingAction'],
		['Breadcrumbs', 'Breadcrumbs'],
		['LeadingVisual', 'LeadingVisual'],
		['Title', 'Title'],
		['TrailingVisual', 'TrailingVisual'],
		['TrailingAction', 'TrailingAction'],
		['Actions', 'Actions'],
		['Description', 'Description'],
		['Navigation', 'Navigation']
	];
	for (const [name, className] of classes) {
		it(`renders with the custom className: ${name}`, async () => {
			await render(PageHeaderTree, { node: [name, { class: 'test-class' }] });
			const elements = document.getElementsByClassName(className);
			expect(elements).toHaveLength(1);
			expect(elements[0]).toHaveClass('test-class');
		});
	}

	it('forwards heading props to the rendered title', async () => {
		await draw([
			'Title',
			{
				id: 'project-title',
				'aria-describedby': 'description',
				tabindex: -1,
				title: 'Project title'
			},
			'Project'
		]);
		const heading = page.getByRole('heading', { name: 'Project' });
		await expect.element(heading).toHaveAttribute('id', 'project-title');
		await expect.element(heading).toHaveAttribute('aria-describedby', 'description');
		await expect.element(heading).toHaveAttribute('tabindex', '-1');
		await expect.element(heading).toHaveAttribute('title', 'Project title');
	});

	it('renders data-component attributes for PageHeader and exported subcomponents', async () => {
		const root = await draw([
			'Root',
			{ 'aria-label': 'Title', role: 'banner' },
			['ContextArea', {}, 'ContextArea'],
			['ParentLink', { href: '#' }, 'ParentLink'],
			['ContextBar', {}, 'ContextBar'],
			[
				'TitleArea',
				{},
				['LeadingAction', {}, 'LeadingAction'],
				['Breadcrumbs', {}, 'Breadcrumbs'],
				['LeadingVisual', {}, 'LeadingVisual'],
				['Title', {}, 'Title'],
				['TrailingVisual', {}, 'TrailingVisual'],
				['TrailingAction', {}, 'TrailingAction'],
				['Actions', {}, 'Actions']
			],
			['ContextAreaActions', {}, 'ContextAreaActions'],
			['Description', {}, 'Description'],
			['Navigation', {}, 'Navigation']
		]);
		expect(root).toHaveAttribute('data-component', 'PageHeader');
		for (const name of [
			'PageHeader.ContextArea',
			'PageHeader.ParentLink',
			'PageHeader.ContextBar',
			'PageHeader.ContextAreaActions',
			'PageHeader.Description',
			'TitleArea',
			'PH_LeadingAction',
			'PH_Breadcrumbs',
			'PH_LeadingVisual',
			'PH_Title',
			'PH_TrailingVisual',
			'PH_TrailingAction',
			'PH_Actions',
			'PH_Navigation'
		]) {
			expect(root.querySelector(`[data-component="${name}"]`), name).toBeInTheDocument();
		}
	});

	it('respects the title variant prop', async () => {
		await draw([
			'Root',
			{ role: 'banner', 'aria-label': 'Title' },
			title({ variant: 'large' }),
			['ContextArea', {}, 'ContextArea']
		]);
		expect(page.getByText('Title').element()).toHaveStyle('font-size: 32px');
	});

	it('renders "aria-label" prop when Navigation is rendered as "nav" landmark', async () => {
		await draw([
			'Root',
			{ role: 'banner', 'aria-label': 'Title' },
			title(),
			['Navigation', { as: 'nav', 'aria-label': 'Custom' }, 'Navigation']
		]);
		expect(page.getByLabelText('Custom').element()).toBeInTheDocument();
		expect(page.getByText('Navigation').element()).toHaveAttribute('aria-label', 'Custom');
	});

	it('does not render "aria-label" prop when Navigation is rendered as "div"', async () => {
		await draw([
			'Root',
			{ role: 'banner', 'aria-label': 'Title' },
			title(),
			['Navigation', { 'aria-label': 'Custom' }, 'Navigation']
		]);
		expect(page.getByText('Navigation').element()).not.toHaveAttribute('aria-label');
	});

	it('logs a warning when Navigation is a nav with no "aria-label" or "aria-labelledby"', async () => {
		const consoleSpy = vi.spyOn(globalThis.console, 'warn').mockImplementation(() => {});
		await draw([
			'Root',
			{ role: 'banner', 'aria-label': 'Title' },
			title(),
			['Navigation', { as: 'nav' }, 'Navigation']
		]);
		expect(consoleSpy).toHaveBeenCalled();
	});

	it('does not render "role" attribute when not explicitly specified', async () => {
		const root = await draw(['Root', {}, title()]);
		expect(root).not.toHaveAttribute('role');
	});

	it('renders "role" attribute when explicitly specified', async () => {
		const root = await draw(['Root', { role: 'banner' }, title()]);
		expect(root).toHaveAttribute('role', 'banner');
	});

	it('does not render "aria-label" attribute when not explicitly specified', async () => {
		const root = await draw(['Root', { role: 'banner' }, title()]);
		expect(root).not.toHaveAttribute('aria-label');
	});

	it('renders custom "aria-label" attribute when explicitly specified', async () => {
		const root = await draw([
			'Root',
			{ 'aria-label': 'Custom aria-label', role: 'banner' },
			title()
		]);
		expect(root).toHaveAttribute('aria-label', 'Custom aria-label');
	});

	// Primer's root carries these as attributes it copies from its children; the port's stylesheet
	// reads them from the children. Each test checks what Primer's attribute draws.
	describe("what Primer's root draws from its TitleArea and Navigation", () => {
		it("sizes the title by the TitleArea's variant", async () => {
			const root = await draw(['Root', { role: 'banner' }, title({ variant: 'large' })]);
			expect(getComputedStyle(root).fontSize).toBe('32px');
		});

		it('sizes the title as medium when TitleArea has no variant', async () => {
			const root = await draw(['Root', { role: 'banner' }, title()]);
			expect(getComputedStyle(root).fontSize).toBe('20px');
			expect(getComputedStyle(root).fontWeight).toBe('600');
		});

		it("sizes the title by a TitleArea's variant drawn from a snippet", async () => {
			const drawn = await render(PageHeaderInSnippets);
			const root = drawn.container.firstElementChild as HTMLElement;
			expect(getComputedStyle(root).fontSize).toBe('32px');
		});

		it('sizes no title when no TitleArea is rendered', async () => {
			const root = await draw([
				'Root',
				{ role: 'banner' },
				['Navigation', { as: 'nav', 'aria-label': 'Custom' }, 'Navigation']
			]);
			expect(getComputedStyle(root).fontSize).toBe(getComputedStyle(document.body).fontSize);
			expect(getComputedStyle(root).getPropertyValue('--title-line-height')).toBe('');
		});

		it('draws no border when a Navigation child is rendered', async () => {
			const root = await draw([
				'Root',
				{ role: 'banner', hasBorder: true },
				title(),
				['Navigation', { as: 'nav', 'aria-label': 'Custom' }, 'Navigation']
			]);
			expect(getComputedStyle(root).borderBottomWidth).toBe('0px');
		});

		it('draws no border when a Navigation child is rendered from a snippet', async () => {
			const drawn = await render(PageHeaderInSnippets, { hasBorder: true });
			const root = drawn.container.firstElementChild as HTMLElement;
			expect(getComputedStyle(root).borderBottomWidth).toBe('0px');
		});

		it('draws the border when no Navigation child is rendered', async () => {
			const root = await draw(['Root', { role: 'banner', hasBorder: true }, title()]);
			expect(getComputedStyle(root).borderBottomWidth).toBe('1px');
			expect(getComputedStyle(root).borderBottomStyle).toBe('solid');
			expect(getComputedStyle(root).paddingBottom).toBe('8px');
		});

		it("draws the border where the Navigation's hidden state hides it", async () => {
			const root = await draw([
				'Root',
				{ role: 'banner', hasBorder: true },
				title(),
				[
					'Navigation',
					{
						as: 'nav',
						'aria-label': 'Custom',
						hidden: { narrow: true, regular: false, wide: false }
					},
					'Navigation'
				]
			]);
			const seen = [];
			for (const width of Object.values(widths)) {
				await page.viewport(width, 720);
				seen.push(getComputedStyle(root).borderBottomWidth);
			}
			expect(seen).toEqual(['1px', '0px', '0px', '0px']);
		});
	});

	it('forwards rest props to the underlying element in ParentLink', async () => {
		await draw([
			'Root',
			{ role: 'banner', 'aria-label': 'Title' },
			[
				'ContextArea',
				{},
				['ParentLink', { href: '/parent', 'data-testid': 'parent-link' }, 'Parent']
			],
			title()
		]);
		expect(page.getByTestId('parent-link').element()).toBeInTheDocument();
		expect(page.getByTestId('parent-link').element()).toHaveAttribute('href', '/parent');
	});
});

// Beyond Primer's tests.

describe('PageHeader, drawn', () => {
	it.each([
		['large', 'large', 'normal', 'large'],
		['medium', 'medium', 'semibold', 'medium'],
		['subtitle', 'medium', 'normal', 'medium']
	])(
		"draws the %s title's font, and its actions and visuals as tall as its line",
		async (variant, size, weight, lineHeight) => {
			const [fontSize, fontWeight, line] = font(
				`--text-title-size-${size}`,
				`--base-text-weight-${weight}`,
				`--text-title-lineHeight-${lineHeight}`
			);
			// Content taller than the title's line, which the actions and visuals don't grow to fit.
			pageStyle('.tall { line-height: 100px; }');
			const tall = { class: 'tall' };
			const root = await draw([
				'Root',
				{},
				['LeadingAction', tall, 'LA'],
				[
					'TitleArea',
					{ variant },
					['LeadingVisual', tall, 'LV'],
					['Title', {}, 'Title'],
					['TrailingVisual', tall, 'TV']
				],
				['TrailingAction', tall, 'TA'],
				['Actions', tall, 'A']
			]);
			const heading = part(root, 'PH_Title');
			expect([
				getComputedStyle(heading).fontSize,
				getComputedStyle(heading).fontWeight,
				getComputedStyle(heading).lineHeight
			]).toEqual([fontSize, fontWeight, line]);
			for (const name of [
				'PH_LeadingAction',
				'PH_LeadingVisual',
				'PH_TrailingVisual',
				'PH_TrailingAction',
				'PH_Actions'
			]) {
				expect([name, getComputedStyle(part(root, name)).height]).toEqual([name, line]);
			}
		}
	);

	it("draws each range's title size at that width", async () => {
		const root = await draw([
			'Root',
			{},
			title({ variant: { narrow: 'large', regular: 'medium', wide: 'subtitle' } })
		]);
		const seen = [];
		for (const width of Object.values(widths)) {
			await page.viewport(width, 720);
			seen.push([getComputedStyle(root).fontSize, getComputedStyle(root).fontWeight]);
		}
		expect(seen).toEqual([
			['32px', '400'],
			['20px', '600'],
			['20px', '600'],
			['20px', '400']
		]);
	});

	it('lets a page set the title font through its custom properties', async () => {
		const root = await draw([
			'Root',
			{},
			['TitleArea', { variant: 'large' }, ['Title', {}, 'Title']]
		]);
		root.style.setProperty('--custom-font-size', '10px');
		root.style.setProperty('--custom-font-weight', '300');
		expect([getComputedStyle(root).fontSize, getComputedStyle(root).fontWeight]).toEqual([
			'10px',
			'300'
		]);
	});

	it('places each part in the row its --grid-row-order property names, as Primer ships it', async () => {
		const root = await draw([
			'Root',
			{},
			['ContextArea', { hidden: false }, 'C'],
			['LeadingAction', { hidden: false }, 'LA'],
			['Breadcrumbs', {}, 'B'],
			title(),
			['TrailingAction', { hidden: false }, 'TA'],
			['Actions', {}, 'A'],
			['Description', {}, 'D'],
			['Navigation', {}, 'N']
		]);
		const names = {
			'context-area': 'PageHeader.ContextArea',
			'leading-action': 'PH_LeadingAction',
			breadcrumbs: 'PH_Breadcrumbs',
			'title-area': 'TitleArea',
			'trailing-action': 'PH_TrailingAction',
			actions: 'PH_Actions',
			description: 'PageHeader.Description',
			navigation: 'PH_Navigation'
		};
		const rows = () =>
			Object.values(names).map((name) => getComputedStyle(part(root, name)).gridRowStart);
		expect(rows()).toEqual(['1', '2', '2', '2', '2', '2', '3', '4']);
		for (const area of Object.keys(names)) root.style.setProperty(`--grid-row-order-${area}`, '5');
		expect(rows()).toEqual(['5', '5', '5', '5', '5', '5', '5', '5']);
	});

	// Primer's rules are .PageHeader[data-title-size-variant='large'], two classes' worth, and
	// .PageHeader[data-has-border='true']:not([data-has-nav]), three.
	it("keeps the title size and border as specific as Primer's", async () => {
		const drawRoot = () =>
			draw(['Root', { class: 'mine', hasBorder: true }, title({ variant: 'large' })]);
		pageStyle('.mine { font-size: 10px; } .mine.mine { border-bottom-width: 3px; }');
		let root = await drawRoot();
		expect([getComputedStyle(root).fontSize, getComputedStyle(root).borderBottomWidth]).toEqual([
			'32px',
			'1px'
		]);
		document.getElementById('page-style')?.remove();
		pageStyle('.mine.mine { font-size: 10px; } .mine.mine.mine { border-bottom-width: 3px; }');
		root = await drawRoot();
		expect([getComputedStyle(root).fontSize, getComputedStyle(root).borderBottomWidth]).toEqual([
			'10px',
			'3px'
		]);
	});

	it('draws no border unless hasBorder is given', async () => {
		const root = await draw(['Root', {}, title()]);
		expect(getComputedStyle(root).borderBottomWidth).toBe('0px');
	});

	it('draws the border where a Navigation hidden on wide viewports is hidden', async () => {
		const root = await draw([
			'Root',
			{ hasBorder: true },
			title(),
			['Navigation', { hidden: { narrow: false, regular: false, wide: true } }, 'Navigation']
		]);
		const seen = [];
		for (const width of Object.values(widths)) {
			await page.viewport(width, 720);
			seen.push(getComputedStyle(root).borderBottomWidth);
		}
		expect(seen).toEqual(['0px', '0px', '0px', '1px']);
	});

	it('draws the border when its Navigation is hidden everywhere', async () => {
		const root = await draw([
			'Root',
			{ hasBorder: true },
			title(),
			['Navigation', { hidden: true }, 'Nav']
		]);
		expect(getComputedStyle(root).borderBottomWidth).toBe('1px');
	});

	it('reads only its own children for its title size and border, as Primer does', async () => {
		const root = await draw([
			'Root',
			{ hasBorder: true },
			['Description', {}, title({ variant: 'large' }), ['Navigation', {}, 'Nav']]
		]);
		expect(getComputedStyle(root).fontSize).toBe(getComputedStyle(document.body).fontSize);
		expect(getComputedStyle(root).borderBottomWidth).toBe('1px');
	});

	it('hides each part by default where Primer does, and shows it elsewhere', async () => {
		const root = await draw([
			'Root',
			{},
			[
				'ContextArea',
				{},
				['ParentLink', { href: '/' }, 'Up'],
				['ContextBar', {}, 'Bar'],
				['ContextAreaActions', {}, 'CA']
			],
			['LeadingAction', {}, 'LA'],
			['Breadcrumbs', {}, 'B'],
			title(),
			['TrailingAction', {}, 'TA'],
			['Actions', {}, 'A'],
			['Description', {}, 'D'],
			['Navigation', {}, 'N']
		]);
		const names = [
			'PageHeader.ContextArea',
			'PageHeader.ParentLink',
			'PageHeader.ContextBar',
			'PageHeader.ContextAreaActions',
			'PH_LeadingAction',
			'PH_Breadcrumbs',
			'TitleArea',
			'PH_Title',
			'PH_TrailingAction',
			'PH_Actions',
			'PageHeader.Description',
			'PH_Navigation'
		];
		const seen: Record<string, string[]> = {};
		for (const width of Object.values(widths)) {
			await page.viewport(width, 720);
			for (const name of names)
				(seen[name] ??= []).push(getComputedStyle(part(root, name)).display);
		}
		expect(seen).toEqual({
			'PageHeader.ContextArea': ['flex', 'none', 'none', 'none'],
			'PageHeader.ParentLink': ['flex', 'none', 'none', 'none'],
			'PageHeader.ContextBar': ['flex', 'none', 'none', 'none'],
			'PageHeader.ContextAreaActions': ['flex', 'none', 'none', 'none'],
			PH_LeadingAction: ['none', 'flex', 'flex', 'flex'],
			PH_Breadcrumbs: ['flex', 'flex', 'flex', 'flex'],
			TitleArea: ['flex', 'flex', 'flex', 'flex'],
			PH_Title: ['block', 'block', 'block', 'block'],
			PH_TrailingAction: ['none', 'flex', 'flex', 'flex'],
			PH_Actions: ['flex', 'flex', 'flex', 'flex'],
			'PageHeader.Description': ['flex', 'flex', 'flex', 'flex'],
			PH_Navigation: ['block', 'block', 'block', 'block']
		});
	});

	it('hides a part where its hidden prop says, at each width', async () => {
		const root = await draw([
			'Root',
			{},
			['ContextArea', { hidden: false }, 'C'],
			['TitleArea', {}, ['Title', { hidden: { narrow: true } }, 'Title']],
			['LeadingAction', { hidden: true }, 'LA'],
			['TrailingAction', { hidden: false }, 'TA'],
			['Actions', { hidden: { regular: true } }, 'A'],
			['Description', { hidden: { narrow: true, regular: false, wide: true } }, 'D'],
			['Breadcrumbs', { hidden: { narrow: false, regular: true, wide: true } }, 'B']
		]);
		const names = [
			'PageHeader.ContextArea',
			'PH_Title',
			'PH_LeadingAction',
			'PH_TrailingAction',
			'PH_Actions',
			'PageHeader.Description',
			'PH_Breadcrumbs'
		];
		const seen: Record<string, string[]> = {};
		for (const width of Object.values(widths)) {
			await page.viewport(width, 720);
			for (const name of names)
				(seen[name] ??= []).push(getComputedStyle(part(root, name)).display);
		}
		expect(seen).toEqual({
			'PageHeader.ContextArea': ['flex', 'flex', 'flex', 'flex'],
			PH_Title: ['none', 'block', 'block', 'block'],
			PH_LeadingAction: ['none', 'none', 'none', 'none'],
			PH_TrailingAction: ['flex', 'flex', 'flex', 'flex'],
			PH_Actions: ['flex', 'none', 'none', 'none'],
			'PageHeader.Description': ['none', 'flex', 'flex', 'none'],
			PH_Breadcrumbs: ['flex', 'none', 'none', 'none']
		});
	});

	it('draws what is hidden on regular viewports on wide ones, where wide says so', async () => {
		const hidden = { narrow: false, regular: true, wide: false };
		const root = await draw([
			'Root',
			{ hasBorder: true },
			['ContextArea', { hidden }, 'C'],
			['TitleArea', { hidden }, ['Title', { hidden: { regular: true, wide: false } }, 'Title']],
			['LeadingAction', { hidden: { narrow: true, regular: true, wide: false } }, 'LA'],
			['LeadingVisual', { hidden: { narrow: true, wide: false } }, 'LV'],
			['TrailingVisual', { hidden: { regular: true, wide: undefined } }, 'TV'],
			['Actions', { hidden: { regular: true } }, 'A'],
			['Description', { hidden }, 'D'],
			['Navigation', { hidden }, 'N']
		]);
		const names = [
			'PageHeader.ContextArea',
			'TitleArea',
			'PH_Title',
			'PH_LeadingAction',
			'PH_LeadingVisual',
			'PH_TrailingVisual',
			'PH_Actions',
			'PageHeader.Description',
			'PH_Navigation'
		];
		const seen: Record<string, string[]> = { border: [] };
		for (const width of Object.values(widths)) {
			await page.viewport(width, 720);
			seen.border.push(getComputedStyle(root).borderBottomWidth);
			for (const name of names)
				(seen[name] ??= []).push(getComputedStyle(part(root, name)).display);
		}
		expect(seen).toEqual({
			'PageHeader.ContextArea': ['flex', 'none', 'none', 'flex'],
			TitleArea: ['flex', 'none', 'none', 'flex'],
			PH_Title: ['block', 'none', 'none', 'block'],
			PH_LeadingAction: ['none', 'none', 'none', 'flex'],
			PH_LeadingVisual: ['none', 'flex', 'flex', 'flex'],
			PH_TrailingVisual: ['flex', 'none', 'none', 'none'],
			PH_Actions: ['flex', 'none', 'none', 'none'],
			'PageHeader.Description': ['flex', 'none', 'none', 'flex'],
			PH_Navigation: ['block', 'none', 'none', 'block'],
			border: ['0px', '1px', '1px', '0px']
		});
	});

	it('hides a hidden Title by its data-hidden, outside a PageHeader too', async () => {
		const heading = await draw(['Title', { hidden: true }, 'T']);
		expect(heading).toHaveAttribute('data-hidden', 'true');
		expect(getComputedStyle(heading).display).toBe('none');
	});

	it("draws a Title on its own in the page's font, over the Heading's", async () => {
		pageStyle('body { font-size: 13px; font-weight: 300; }');
		const heading = await draw(['Title', {}, 'T']);
		expect([getComputedStyle(heading).fontSize, getComputedStyle(heading).fontWeight]).toEqual([
			'13px',
			'300'
		]);
		expect(getComputedStyle(heading).marginTop).toBe('0px');
	});

	it('draws a ParentLink on its own as a muted Link, its arrow and text in a row', async () => {
		const link = await draw(['ParentLink', { href: '/up' }, 'Up']);
		expect([getComputedStyle(link).display, getComputedStyle(link).color]).toEqual([
			'flex',
			token('--fgColor-muted', 'color')
		]);
	});

	it("draws the Title in its TitleArea's font and place, over the Heading's", async () => {
		const root = await draw(['Root', {}, title({ variant: 'subtitle' })]);
		const heading = part(root, 'PH_Title');
		expect(getComputedStyle(heading).fontWeight).toBe('400');
		expect(getComputedStyle(heading).order).toBe('1');
		expect(getComputedStyle(heading).marginTop).toBe('0px');
	});

	it('keeps the text of a ParentLink drawn as a button from being selected', async () => {
		const link = await draw(['ParentLink', { as: 'button', type: 'button' }, 'Up']);
		const style = getComputedStyle(link);
		expect(style.userSelect).toBe('none');
		// Safari before 27.3 has only this name for it.
		expect(style.getPropertyValue('-webkit-user-select')).toBe('none');
	});

	it('draws the ParentLink as a muted Link, its arrow and text in a row', async () => {
		const root = await draw([
			'Root',
			{},
			['ContextArea', {}, ['ParentLink', { href: '/up' }, 'Up']]
		]);
		await page.viewport(widths.narrow, 720);
		const link = part(root, 'PageHeader.ParentLink');
		expect(link).toHaveAttribute('data-muted', 'true');
		expect(link).toHaveClass('Link');
		expect(link.tagName).toBe('A');
		expect([getComputedStyle(link).display, getComputedStyle(link).alignItems]).toEqual([
			'flex',
			'center'
		]);
		expect(getComputedStyle(link).columnGap).toBe('8px');
		expect([getComputedStyle(link).color, getComputedStyle(link).textDecorationLine]).toEqual([
			token('--fgColor-muted', 'color'),
			'none'
		]);
		await userEvent.hover(link);
		expect([getComputedStyle(link).color, getComputedStyle(link).textDecorationLine]).toEqual([
			token('--fgColor-accent', 'color'),
			'none'
		]);
		await userEvent.unhover(link);
		expect(link.firstElementChild?.getAttribute('class')).toContain('octicon-arrow-left');
		expect(link.lastElementChild?.textContent).toBe('Up');
	});

	it('draws its root as the element named', async () => {
		const root = await draw(['Root', { as: 'header' }, title()]);
		expect(root.tagName).toBe('HEADER');
		expect(getComputedStyle(root).display).toBe('grid');
	});

	it('labels a nav by aria-labelledby, and not a div', async () => {
		const root = await draw([
			'Root',
			{},
			['Navigation', { as: 'nav', 'aria-labelledby': 'l' }, 'A'],
			['Navigation', { 'aria-labelledby': 'l' }, 'B']
		]);
		const [nav, div] = root.querySelectorAll('[data-component="PH_Navigation"]');
		expect(nav).toHaveAttribute('aria-labelledby', 'l');
		expect(div).not.toHaveAttribute('aria-labelledby');
	});

	it('warns of an unlabelled nav once, with its message, and not of a labelled one', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		await draw([
			'Root',
			{},
			['Navigation', { as: 'nav' }, 'A'],
			['Navigation', { as: 'nav', 'aria-label': 'B' }, 'B']
		]);
		expect(warn.mock.calls).toEqual([
			[
				'Warning:',
				'Use `aria-label` or `aria-labelledby` prop to provide an accessible label to the `nav` landmark for assistive technology'
			]
		]);
	});
});

describe('PageHeader, checking the elements its parts draw', () => {
	it("warns, in Primer's words, of a Title drawn as no heading, and not of one drawn as a heading", async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		await draw(['Root', {}, ['TitleArea', {}, ['Title', { as: 'p' }, 'Title']]]);
		expect(warn.mock.calls).toEqual([['This Heading component should be an instanceof of h1-h6']]);
		await draw(['Root', {}, ['TitleArea', {}, ['Title', { as: 'h1' }, 'Title']]]);
		expect(warn).toHaveBeenCalledTimes(1);
	});

	it("logs, in Primer's words, a ParentLink drawn as no link or button, and not one drawn as either", async () => {
		const error = vi.spyOn(console, 'error').mockImplementation(() => {});
		const parentLink = (as: string): PageHeaderElement => [
			'Root',
			{},
			['ContextArea', {}, ['ParentLink', { as }, 'Up']],
			title()
		];
		const root = await draw(parentLink('span'));
		expect(error.mock.calls).toEqual([
			[
				'Error: Found `Link` component that renders an inaccessible element',
				root.querySelector('span[data-component="PageHeader.ParentLink"]'),
				'Please ensure `Link` always renders as <a> or <button>'
			]
		]);
		await draw(parentLink('a'));
		await draw(parentLink('button'));
		expect(error).toHaveBeenCalledTimes(1);
	});
});

describe('PageHeader, checking its title area for interactive items', () => {
	it.each([
		['a link', '<a href="/">Edit</a>'],
		['a button', '<button>Edit</button>'],
		['a role="button"', '<span role="button">Edit</span>'],
		['a tabindex', '<span tabindex="0">Edit</span>'],
		['a link a level down', '<span><a href="/">Edit</a></span>']
	])('warns of %s with a ContextArea', async (_, markup) => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		await render(PageHeaderTitleContent, { content: html(markup), contextArea: true });
		expect(warn.mock.calls).toEqual([['Warning:', interactiveTitleWarning]]);
	});

	it('warns of a link with a LeadingAction', async () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		await render(PageHeaderTitleContent, {
			content: html('<a href="/">Edit</a>'),
			leadingAction: true
		});
		expect(warn.mock.calls).toEqual([['Warning:', interactiveTitleWarning]]);
	});

	it('warns of nothing without a ContextArea or a LeadingAction', async () => {
		const warn = vi.spyOn(console, 'warn');
		await render(PageHeaderTitleContent, { content: html('<a href="/">Edit</a>') });
		expect(warn).not.toHaveBeenCalled();
	});

	it('warns of nothing more than two levels down, as Primer checks no deeper', async () => {
		const warn = vi.spyOn(console, 'warn');
		await render(PageHeaderTitleContent, {
			content: html('<span><span><a href="/">Edit</a></span></span>'),
			contextArea: true
		});
		expect(warn).not.toHaveBeenCalled();
	});

	// Primer's fix after 38.50.0, in primer/react pull request 9165: an element with a negative
	// tabindex is focusable from script but adds no Tab stop, so it can't make the focus order
	// illogical.
	it('warns of nothing for an item with a negative tabindex', async () => {
		const warn = vi.spyOn(console, 'warn');
		await render(PageHeaderTitleContent, {
			content: html('<span tabindex="-1">Edit</span>'),
			contextArea: true
		});
		expect(warn).not.toHaveBeenCalled();
	});

	it('warns of nothing for a Title with a negative tabindex, focused from script', async () => {
		const warn = vi.spyOn(console, 'warn');
		await draw([
			'Root',
			{},
			['ContextArea', { hidden: false }, ['ParentLink', { href: '/projects' }, 'Projects']],
			['TitleArea', {}, ['Title', { as: 'h1', tabindex: -1 }, 'Project']]
		]);
		expect(warn).not.toHaveBeenCalled();
	});

	it('warns of nothing in a title area that holds only text', async () => {
		const warn = vi.spyOn(console, 'warn');
		await render(PageHeaderTitleContent, {
			content: html('<span>Edit</span>'),
			contextArea: true,
			leadingAction: true
		});
		expect(warn).not.toHaveBeenCalled();
	});
});
