// Test helpers, outside the package: what Primer draws for a PageHeader, and how to compare it with
// what the port draws.
import { withoutComments } from './RadioGroupMarkup.js';

// The markup Primer React 38.50.0 draws, from react-dom/server's renderToStaticMarkup, for each
// case in `pageHeaders`, which logged nothing.
export const primerMarkup = {
	minimal:
		'<div class="prc-PageHeader-PageHeader-YLwBQ" data-component="PageHeader" data-title-size-variant="medium"><div class="prc-PageHeader-TitleArea-2n2J0" data-component="TitleArea" data-size-variant="medium"><h2 class="prc-PageHeader-Title-p0Mgh prc-Heading-Heading-MtWFE" data-component="PH_Title" data-hidden="false">Title</h2></div></div>',
	everything:
		'<div class="prc-PageHeader-PageHeader-YLwBQ" data-component="PageHeader" data-has-border="true" data-has-nav="" data-title-size-variant="medium" aria-label="Page" role="banner"><div class="prc-PageHeader-ContextArea-ueeWv" data-component="PageHeader.ContextArea" data-hidden-regular="true"><a class="prc-PageHeader-ParentLink-AJ9VB prc-Link-Link-9ZwDx" data-component="PageHeader.ParentLink" data-muted="true" data-hidden-regular="true" href="/up"><svg data-component="Octicon" aria-hidden="true" focusable="false" class="octicon octicon-arrow-left" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"><path d="M7.78 12.53a.75.75 0 0 1-1.06 0L2.47 8.28a.75.75 0 0 1 0-1.06l4.25-4.25a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042L4.81 7h7.44a.75.75 0 0 1 0 1.5H4.81l2.97 2.97a.75.75 0 0 1 0 1.06Z"></path></svg><div>Repositories</div></a><div class="prc-PageHeader-ContextBar-8AoJ5" data-component="PageHeader.ContextBar" data-hidden-regular="true">Bar</div><div class="prc-PageHeader-ContextAreaActions-DLQP5" data-component="PageHeader.ContextAreaActions" data-hidden-regular="true">Context actions</div></div><div class="prc-PageHeader-LeadingAction-4NMe9" data-component="PH_LeadingAction" data-hidden-narrow="true">Leading action</div><div class="prc-PageHeader-Breadcrumbs-FGVQU" data-component="PH_Breadcrumbs">Crumbs</div><div class="prc-PageHeader-TitleArea-2n2J0" data-component="TitleArea" data-size-variant="medium"><div class="prc-PageHeader-LeadingVisual-njece" data-component="PH_LeadingVisual">LV</div><h2 class="prc-PageHeader-Title-p0Mgh prc-Heading-Heading-MtWFE" data-component="PH_Title" data-hidden="false">Title</h2><div class="prc-PageHeader-TrailingVisual-Zb96K" data-component="PH_TrailingVisual">TV</div></div><div class="prc-PageHeader-TrailingAction-xqlZJ" data-component="PH_TrailingAction" data-hidden-narrow="true">Trailing action</div><div class="prc-PageHeader-Actions-wawWm" data-component="PH_Actions">Actions</div><div class="prc-PageHeader-Description-w-ejP" data-component="PageHeader.Description">Description</div><nav aria-label="Local" class="prc-PageHeader-Navigation--uLav" data-component="PH_Navigation">Navigation</nav></div>',
	large:
		'<div class="prc-PageHeader-PageHeader-YLwBQ" data-component="PageHeader" data-title-size-variant="large"><div class="prc-PageHeader-TitleArea-2n2J0" data-component="TitleArea" data-size-variant="large"><h2 class="prc-PageHeader-Title-p0Mgh prc-Heading-Heading-MtWFE" data-component="PH_Title" data-hidden="false">Title</h2></div><div class="prc-PageHeader-Actions-wawWm" data-component="PH_Actions">Actions</div></div>',
	subtitle:
		'<div class="prc-PageHeader-PageHeader-YLwBQ" data-component="PageHeader" data-title-size-variant="subtitle"><div class="prc-PageHeader-TitleArea-2n2J0" data-component="TitleArea" data-size-variant="subtitle"><h2 class="prc-PageHeader-Title-p0Mgh prc-Heading-Heading-MtWFE" data-component="PH_Title" data-hidden="false">Title</h2></div><div class="prc-PageHeader-Actions-wawWm" data-component="PH_Actions">Actions</div></div>',
	responsiveSize:
		'<div class="prc-PageHeader-PageHeader-YLwBQ" data-component="PageHeader" data-title-size-variant-narrow="large" data-title-size-variant-regular="medium" data-title-size-variant-wide="subtitle"><div class="prc-PageHeader-TitleArea-2n2J0" data-component="TitleArea" data-size-variant-narrow="large" data-size-variant-regular="medium" data-size-variant-wide="subtitle"><h2 class="prc-PageHeader-Title-p0Mgh prc-Heading-Heading-MtWFE" data-component="PH_Title" data-hidden="false">Title</h2></div><div class="prc-PageHeader-LeadingAction-4NMe9" data-component="PH_LeadingAction" data-hidden-narrow="true">LA</div><div class="prc-PageHeader-TrailingAction-xqlZJ" data-component="PH_TrailingAction" data-hidden-narrow="true">TA</div></div>',
	narrowSizeOnly:
		'<div class="prc-PageHeader-PageHeader-YLwBQ" data-component="PageHeader" data-title-size-variant-narrow="subtitle"><div class="prc-PageHeader-TitleArea-2n2J0" data-component="TitleArea" data-size-variant-narrow="subtitle"><h2 class="prc-PageHeader-Title-p0Mgh prc-Heading-Heading-MtWFE" data-component="PH_Title" data-hidden="false">Title</h2></div><div class="prc-PageHeader-Actions-wawWm" data-component="PH_Actions">A</div></div>',
	noTitleArea:
		'<div class="prc-PageHeader-PageHeader-YLwBQ" data-component="PageHeader" data-has-border="true"><div class="prc-PageHeader-Description-w-ejP" data-component="PageHeader.Description">Description</div></div>',
	header:
		'<header class="prc-PageHeader-PageHeader-YLwBQ mine" data-component="PageHeader" data-title-size-variant="medium" aria-label="Top"><div class="prc-PageHeader-TitleArea-2n2J0" data-component="TitleArea" data-size-variant="medium"><h2 class="prc-PageHeader-Title-p0Mgh prc-Heading-Heading-MtWFE" data-component="PH_Title" data-hidden="false">Title</h2></div></header>',
	borderNoNav:
		'<div class="prc-PageHeader-PageHeader-YLwBQ" data-component="PageHeader" data-has-border="true" data-title-size-variant="medium"><div class="prc-PageHeader-TitleArea-2n2J0" data-component="TitleArea" data-size-variant="medium"><h2 class="prc-PageHeader-Title-p0Mgh prc-Heading-Heading-MtWFE" data-component="PH_Title" data-hidden="false">Title</h2></div></div>',
	borderNav:
		'<div class="prc-PageHeader-PageHeader-YLwBQ" data-component="PageHeader" data-has-border="true" data-has-nav="" data-title-size-variant="medium"><div class="prc-PageHeader-TitleArea-2n2J0" data-component="TitleArea" data-size-variant="medium"><h2 class="prc-PageHeader-Title-p0Mgh prc-Heading-Heading-MtWFE" data-component="PH_Title" data-hidden="false">Title</h2></div><div class="prc-PageHeader-Navigation--uLav" data-component="PH_Navigation">Nav</div></div>',
	borderNavHidden:
		'<div class="prc-PageHeader-PageHeader-YLwBQ" data-component="PageHeader" data-has-border="true" data-has-nav="" data-title-size-variant="medium" data-nav-hidden-all="true"><div class="prc-PageHeader-TitleArea-2n2J0" data-component="TitleArea" data-size-variant="medium"><h2 class="prc-PageHeader-Title-p0Mgh prc-Heading-Heading-MtWFE" data-component="PH_Title" data-hidden="false">Title</h2></div><div class="prc-PageHeader-Navigation--uLav" data-component="PH_Navigation" data-hidden-all="true">Nav</div></div>',
	borderNavHiddenNarrow:
		'<div class="prc-PageHeader-PageHeader-YLwBQ" data-component="PageHeader" data-has-border="true" data-has-nav="" data-title-size-variant="medium" data-nav-hidden-narrow="true"><div class="prc-PageHeader-TitleArea-2n2J0" data-component="TitleArea" data-size-variant="medium"><h2 class="prc-PageHeader-Title-p0Mgh prc-Heading-Heading-MtWFE" data-component="PH_Title" data-hidden="false">Title</h2></div><div class="prc-PageHeader-Navigation--uLav" data-component="PH_Navigation" data-hidden-narrow="true">Nav</div></div>',
	borderNavHiddenWide:
		'<div class="prc-PageHeader-PageHeader-YLwBQ" data-component="PageHeader" data-has-border="true" data-has-nav="" data-title-size-variant="medium" data-nav-hidden-wide="true"><div class="prc-PageHeader-TitleArea-2n2J0" data-component="TitleArea" data-size-variant="medium"><h2 class="prc-PageHeader-Title-p0Mgh prc-Heading-Heading-MtWFE" data-component="PH_Title" data-hidden="false">Title</h2></div><div class="prc-PageHeader-Navigation--uLav" data-component="PH_Navigation" data-hidden-wide="true">Nav</div></div>',
	navDiv:
		'<div class="prc-PageHeader-PageHeader-YLwBQ" data-component="PageHeader" data-has-nav="" data-title-size-variant="medium"><div class="prc-PageHeader-TitleArea-2n2J0" data-component="TitleArea" data-size-variant="medium"><h2 class="prc-PageHeader-Title-p0Mgh prc-Heading-Heading-MtWFE" data-component="PH_Title" data-hidden="false">Title</h2></div><div class="prc-PageHeader-Navigation--uLav" data-component="PH_Navigation">Nav</div></div>',
	navLabelledBy:
		'<div class="prc-PageHeader-PageHeader-YLwBQ" data-component="PageHeader" data-has-nav="" data-title-size-variant="medium"><div class="prc-PageHeader-TitleArea-2n2J0" data-component="TitleArea" data-size-variant="medium"><h2 class="prc-PageHeader-Title-p0Mgh prc-Heading-Heading-MtWFE" data-component="PH_Title" data-hidden="false">Title</h2></div><nav aria-labelledby="x" class="prc-PageHeader-Navigation--uLav" data-component="PH_Navigation">Nav</nav></div>',
	hiddenParts:
		'<div class="prc-PageHeader-PageHeader-YLwBQ" data-component="PageHeader" data-title-size-variant="medium"><div class="prc-PageHeader-ContextArea-ueeWv" data-component="PageHeader.ContextArea"><a class="prc-PageHeader-ParentLink-AJ9VB prc-Link-Link-9ZwDx" data-component="PageHeader.ParentLink" data-muted="true" href="/"><svg data-component="Octicon" aria-hidden="true" focusable="false" class="octicon octicon-arrow-left" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"><path d="M7.78 12.53a.75.75 0 0 1-1.06 0L2.47 8.28a.75.75 0 0 1 0-1.06l4.25-4.25a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042L4.81 7h7.44a.75.75 0 0 1 0 1.5H4.81l2.97 2.97a.75.75 0 0 1 0 1.06Z"></path></svg><div>Up</div></a></div><div class="prc-PageHeader-TitleArea-2n2J0" data-component="TitleArea" data-size-variant="medium"><h2 class="prc-PageHeader-Title-p0Mgh prc-Heading-Heading-MtWFE" data-component="PH_Title" data-hidden="false">Title</h2></div><div class="prc-PageHeader-LeadingAction-4NMe9" data-component="PH_LeadingAction" data-hidden-all="true">LA</div><div class="prc-PageHeader-TrailingAction-xqlZJ" data-component="PH_TrailingAction">TA</div><div class="prc-PageHeader-Actions-wawWm" data-component="PH_Actions" data-hidden-regular="true">A</div><div class="prc-PageHeader-Description-w-ejP" data-component="PageHeader.Description" data-hidden-narrow="true" data-hidden-wide="true">D</div><div class="prc-PageHeader-Breadcrumbs-FGVQU" data-component="PH_Breadcrumbs" data-hidden-all="true">B</div></div>',
	titleProps:
		'<div class="prc-PageHeader-PageHeader-YLwBQ" data-component="PageHeader" data-title-size-variant="medium"><div class="prc-PageHeader-TitleArea-2n2J0 area" data-component="TitleArea" data-size-variant="medium"><h1 class="prc-PageHeader-Title-p0Mgh mine prc-Heading-Heading-MtWFE" data-component="PH_Title" id="t" aria-describedby="d" tabindex="-1" title="Tip" data-hidden="false">Title</h1></div></div>',
	titleHidden:
		'<div class="prc-PageHeader-PageHeader-YLwBQ" data-component="PageHeader" data-title-size-variant="medium"><div class="prc-PageHeader-TitleArea-2n2J0" data-component="TitleArea" data-size-variant="medium"><h2 class="prc-PageHeader-Title-p0Mgh prc-Heading-Heading-MtWFE" data-component="PH_Title" data-hidden="true" data-hidden-all="true">Title</h2></div></div>',
	titleHiddenNarrow:
		'<div class="prc-PageHeader-PageHeader-YLwBQ" data-component="PageHeader" data-title-size-variant="medium"><div class="prc-PageHeader-TitleArea-2n2J0" data-component="TitleArea" data-size-variant="medium"><h2 class="prc-PageHeader-Title-p0Mgh prc-Heading-Heading-MtWFE" data-component="PH_Title" data-hidden="[object Object]" data-hidden-narrow="true">Title</h2></div></div>',
	parentLinkProps:
		'<div class="prc-PageHeader-PageHeader-YLwBQ" data-component="PageHeader" data-title-size-variant="medium"><div class="prc-PageHeader-ContextArea-ueeWv ctx" data-component="PageHeader.ContextArea" data-hidden-regular="true"><a class="prc-PageHeader-ParentLink-AJ9VB mine prc-Link-Link-9ZwDx" data-component="Mine" data-muted="true" aria-label="Back" data-hidden-regular="true" href="/up" target="_blank" rel="noopener" data-testid="parent"><svg data-component="Octicon" aria-hidden="true" focusable="false" class="octicon octicon-arrow-left" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"><path d="M7.78 12.53a.75.75 0 0 1-1.06 0L2.47 8.28a.75.75 0 0 1 0-1.06l4.25-4.25a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042L4.81 7h7.44a.75.75 0 0 1 0 1.5H4.81l2.97 2.97a.75.75 0 0 1 0 1.06Z"></path></svg><div>Up</div></a></div><div class="prc-PageHeader-TitleArea-2n2J0" data-component="TitleArea" data-size-variant="medium"><h2 class="prc-PageHeader-Title-p0Mgh prc-Heading-Heading-MtWFE" data-component="PH_Title" data-hidden="false">Title</h2></div></div>',
	parentLinkNotMuted:
		'<div class="prc-PageHeader-PageHeader-YLwBQ" data-component="PageHeader" data-title-size-variant="medium"><div class="prc-PageHeader-ContextArea-ueeWv" data-component="PageHeader.ContextArea" data-hidden-regular="true"><a class="prc-PageHeader-ParentLink-AJ9VB prc-Link-Link-9ZwDx" data-component="PageHeader.ParentLink" data-muted="false" data-inline="true" data-hidden-regular="true" href="/up"><svg data-component="Octicon" aria-hidden="true" focusable="false" class="octicon octicon-arrow-left" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"><path d="M7.78 12.53a.75.75 0 0 1-1.06 0L2.47 8.28a.75.75 0 0 1 0-1.06l4.25-4.25a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042L4.81 7h7.44a.75.75 0 0 1 0 1.5H4.81l2.97 2.97a.75.75 0 0 1 0 1.06Z"></path></svg><div>Up</div></a></div><div class="prc-PageHeader-TitleArea-2n2J0" data-component="TitleArea" data-size-variant="medium"><h2 class="prc-PageHeader-Title-p0Mgh prc-Heading-Heading-MtWFE" data-component="PH_Title" data-hidden="false">Title</h2></div></div>'
};

export type PageHeaderPart =
	| 'Root'
	| 'ContextArea'
	| 'ParentLink'
	| 'ContextBar'
	| 'TitleArea'
	| 'ContextAreaActions'
	| 'LeadingAction'
	| 'Breadcrumbs'
	| 'LeadingVisual'
	| 'Title'
	| 'TrailingVisual'
	| 'TrailingAction'
	| 'Actions'
	| 'Description'
	| 'Navigation';

// A case: the PageHeader, as [part, props, ...children], where part is 'Root' or the name of one of
// its parts, and each child is text or a part, given the same way.
export type PageHeaderElement = [PageHeaderPart, Record<string, unknown>, ...PageHeaderNode[]];
export type PageHeaderNode = string | PageHeaderElement;

const title = (props: Record<string, unknown> = {}): PageHeaderElement => [
	'TitleArea',
	props,
	['Title', {}, 'Title']
];

export const pageHeaders: Record<keyof typeof primerMarkup, PageHeaderElement> = {
	minimal: ['Root', {}, title()],
	everything: [
		'Root',
		{ 'aria-label': 'Page', role: 'banner', hasBorder: true },
		[
			'ContextArea',
			{},
			['ParentLink', { href: '/up' }, 'Repositories'],
			['ContextBar', {}, 'Bar'],
			['ContextAreaActions', {}, 'Context actions']
		],
		['LeadingAction', {}, 'Leading action'],
		['Breadcrumbs', {}, 'Crumbs'],
		[
			'TitleArea',
			{},
			['LeadingVisual', {}, 'LV'],
			['Title', {}, 'Title'],
			['TrailingVisual', {}, 'TV']
		],
		['TrailingAction', {}, 'Trailing action'],
		['Actions', {}, 'Actions'],
		['Description', {}, 'Description'],
		['Navigation', { as: 'nav', 'aria-label': 'Local' }, 'Navigation']
	],
	large: ['Root', {}, title({ variant: 'large' }), ['Actions', {}, 'Actions']],
	subtitle: ['Root', {}, title({ variant: 'subtitle' }), ['Actions', {}, 'Actions']],
	responsiveSize: [
		'Root',
		{},
		title({ variant: { narrow: 'large', regular: 'medium', wide: 'subtitle' } }),
		['LeadingAction', {}, 'LA'],
		['TrailingAction', {}, 'TA']
	],
	narrowSizeOnly: ['Root', {}, title({ variant: { narrow: 'subtitle' } }), ['Actions', {}, 'A']],
	noTitleArea: ['Root', { hasBorder: true }, ['Description', {}, 'Description']],
	header: ['Root', { as: 'header', class: 'mine', 'aria-label': 'Top' }, title()],
	borderNoNav: ['Root', { hasBorder: true }, title()],
	borderNav: ['Root', { hasBorder: true }, title(), ['Navigation', {}, 'Nav']],
	borderNavHidden: ['Root', { hasBorder: true }, title(), ['Navigation', { hidden: true }, 'Nav']],
	borderNavHiddenNarrow: [
		'Root',
		{ hasBorder: true },
		title(),
		['Navigation', { hidden: { narrow: true } }, 'Nav']
	],
	borderNavHiddenWide: [
		'Root',
		{ hasBorder: true },
		title(),
		['Navigation', { hidden: { narrow: false, regular: false, wide: true } }, 'Nav']
	],
	navDiv: ['Root', {}, title(), ['Navigation', { 'aria-label': 'Dropped' }, 'Nav']],
	navLabelledBy: [
		'Root',
		{},
		title(),
		['Navigation', { as: 'nav', 'aria-labelledby': 'x' }, 'Nav']
	],
	hiddenParts: [
		'Root',
		{},
		['ContextArea', { hidden: false }, ['ParentLink', { href: '/', hidden: false }, 'Up']],
		title(),
		['LeadingAction', { hidden: { narrow: true, regular: true, wide: true } }, 'LA'],
		['TrailingAction', { hidden: { narrow: false, regular: false, wide: false } }, 'TA'],
		['Actions', { hidden: { regular: true } }, 'A'],
		['Description', { hidden: { narrow: true, wide: true } }, 'D'],
		['Breadcrumbs', { hidden: true }, 'B']
	],
	titleProps: [
		'Root',
		{},
		[
			'TitleArea',
			{ class: 'area' },
			[
				'Title',
				{
					as: 'h1',
					class: 'mine',
					id: 't',
					'aria-describedby': 'd',
					tabindex: -1,
					title: 'Tip',
					'data-component': 'Mine'
				},
				'Title'
			]
		]
	],
	titleHidden: ['Root', {}, ['TitleArea', {}, ['Title', { hidden: true }, 'Title']]],
	titleHiddenNarrow: [
		'Root',
		{},
		['TitleArea', {}, ['Title', { hidden: { narrow: true } }, 'Title']]
	],
	parentLinkProps: [
		'Root',
		{},
		[
			'ContextArea',
			{ class: 'ctx' },
			[
				'ParentLink',
				{
					href: '/up',
					class: 'mine',
					'aria-label': 'Back',
					target: '_blank',
					rel: 'noopener',
					'data-testid': 'parent',
					'data-component': 'Mine'
				},
				'Up'
			]
		],
		title()
	],
	parentLinkNotMuted: [
		'Root',
		{},
		[
			'ContextArea',
			{},
			['ParentLink', { href: '/up', muted: false, inline: true, hoverColor: 'accent.fg' }, 'Up']
		],
		title()
	]
};

// Primer's markup with its CSS modules' hashed class names as this port names them, its icon's
// vertical-align as the port's Octicon carries it, and without the attributes its root copies from
// its TitleArea and Navigation, which the port's root doesn't carry.
export function asPorted(markup: string) {
	return markup
		.replace(/prc-(?:PageHeader|Link|Heading)-([A-Za-z]+)-[\w-]{5}(?=[ "])/g, '$1')
		.replace(/ style="vertical-align:([a-z-]+)"/g, ' data-vertical-align="$1"')
		.replace(/ data-(?:title-size-variant(?:-[a-z]+)?|has-nav|nav-hidden-[a-z]+)="[^"]*"/g, '');
}

// The port's markup without Svelte's comments and scoping classes.
export function asDrawn(markup: string) {
	return withoutComments(markup)
		.replace(/ class="svelte-[a-z0-9]+"/g, '')
		.replace(/ svelte-[a-z0-9]+(?=")/g, '');
}
