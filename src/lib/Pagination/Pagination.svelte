<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/Pagination/Pagination.tsx and Pagination.module.css, in github.com/primer/react.

	It leaves out the as attribute Primer's breaks carry, which HTML doesn't have.

	It departs from Primer in that:
	- given showPages for both regular and wide, a wide viewport goes by wide. Primer's hides the pages
	  there whenever regular does. So its data-hidden-viewport-ranges names wide too when only regular
	  is given, as a wide viewport then goes by it, as Primer's does.
	- the space between its pages follows the text's direction, where Primer's is always on their right.
	- its renderPage is a snippet, where Primer's is a function. It isn't given a key, which only React
	  needs, and its props have Svelte's names, class and onclick.
	- its classes are PaginationContainer, TablePaginationSteps and Page, where Primer's CSS modules give
	  them hashed names, and Svelte adds its scoping class, which makes the rules of the first two one
	  class more specific.
-->
<!--
	@component
	Links to the pages of something, with Previous and Next.
-->
<script lang="ts">
	import ChevronLeftIcon from '../octicons/__generated__/ChevronLeftIcon.svelte';
	import ChevronRightIcon from '../octicons/__generated__/ChevronRightIcon.svelte';
	import { buildComponentData, buildPaginationModel } from './model.js';
	import type { PaginationProps } from './types.js';

	let {
		class: className,
		pageCount,
		currentPage,
		onPageChange,
		hrefBuilder = (n) => `#${n}`,
		marginPageCount = 1,
		showPages = true,
		surroundingPageCount = 2,
		renderPage,
		...rest
	}: PaginationProps = $props();

	const pages = $derived(
		buildPaginationModel(
			pageCount,
			currentPage,
			!!showPages,
			marginPageCount,
			surroundingPageCount
		).map((page) =>
			buildComponentData(page, hrefBuilder, (event) => onPageChange?.(event, page.num))
		)
	);

	const hiddenViewportRanges = $derived.by(() => {
		if (!showPages) return 'narrow regular wide';
		const { narrow, regular, ...given } = {
			narrow: true,
			regular: true,
			...(showPages === true ? {} : showPages)
		};
		const wide = 'wide' in given ? given.wide : regular;
		return Object.entries({ narrow, regular, wide })
			.filter(([, shown]) => !shown)
			.map(([range]) => range)
			.join(' ');
	});

	const dataComponents = {
		PREV: 'Pagination.PreviousPage',
		NEXT: 'Pagination.NextPage',
		NUM: 'Pagination.Page',
		BREAK: 'Pagination.Page'
	};
</script>

<nav
	class={['PaginationContainer', className]}
	aria-label="Pagination"
	data-component="Pagination"
	{...rest}
>
	<div class="TablePaginationSteps" data-hidden-viewport-ranges={hiddenViewportRanges}>
		{#each pages as { type, num, key, content, props } (key)}
			{#snippet children()}
				<!-- No whitespace between the two, which Svelte would keep as a space. -->
				<!-- prettier-ignore -->
				{#if type === 'PREV'}<ChevronLeftIcon data-component="Pagination.PreviousPageIcon" />{content}{:else if type === 'NEXT'}{content}<ChevronRightIcon data-component="Pagination.NextPageIcon" />{:else}{content}{/if}
			{/snippet}
			{#if type === 'BREAK'}
				<span class="Page" data-component={dataComponents[type]} {...props}>{content}</span>
			{:else if renderPage}
				{@render renderPage({
					children,
					number: num,
					class: 'Page',
					'data-component': 'Pagination.Page',
					...props
				})}
			{:else}
				<a class="Page" data-component={dataComponents[type]} {...props}>{@render children()}</a>
			{/if}
		{/each}
	</div>
</nav>

<style>
	:where(.TablePaginationSteps) :global(.Page) {
		min-width: 32px;
		height: 32px;
		padding: var(--base-size-8) calc((var(--base-size-32) - var(--base-size-20)) / 2);
		margin-inline-end: var(--base-size-4);
		font-style: normal;
		line-height: 1;
		color: var(--fgColor-default);
		text-align: center;
		text-decoration: none;
		white-space: nowrap;
		vertical-align: middle;
		cursor: pointer;
		-webkit-user-select: none;
		user-select: none;
		background-color: transparent;
		border-radius: var(--borderRadius-medium);
		transition: background-color 0.2s cubic-bezier(0.3, 0, 0.5, 1);
		display: inline-flex;
		align-items: center;
		justify-content: center;
	}

	:where(.TablePaginationSteps) :global(.Page[rel='prev'] > svg),
	:where(.TablePaginationSteps) :global(.Page[rel='next'] > svg) {
		height: 1em;
		width: 1em;
	}

	:where(.TablePaginationSteps) :global(.Page[rel='prev'] > svg) {
		margin-inline-end: var(--base-size-4);
	}

	:where(.TablePaginationSteps) :global(.Page[rel='next'] > svg) {
		margin-inline-start: var(--base-size-4);
	}

	:where(.TablePaginationSteps) :global(.Page:last-child) {
		margin-inline-end: 0;
	}

	:where(.TablePaginationSteps) :global(.Page:hover),
	:where(.TablePaginationSteps) :global(.Page:focus) {
		text-decoration: none;
		background-color: var(--control-transparent-bgColor-hover);
		outline: 0;
		transition-duration: 0.1s;
	}

	:where(.TablePaginationSteps) :global(.Page:focus-visible) {
		outline: 2px solid var(--bgColor-accent-emphasis);
		outline-offset: -2px;
	}

	:where(.TablePaginationSteps) :global(.Page:active) {
		border-color: var(--borderColor-muted);
	}

	:where(.TablePaginationSteps) :global(.Page[rel='prev']),
	:where(.TablePaginationSteps) :global(.Page[rel='next']) {
		color: var(--fgColor-accent);
	}

	:where(.TablePaginationSteps) :global(.Page[aria-current]),
	:where(.TablePaginationSteps) :global(.Page[aria-current]:hover) {
		color: var(--fgColor-onEmphasis);
		background-color: var(--bgColor-accent-emphasis);
		border-color: transparent;
	}

	:where(.TablePaginationSteps) :global(.Page[aria-current]:focus-visible) {
		outline: 2px solid var(--bgColor-accent-emphasis);
		outline-offset: -2px;
		box-shadow: inset 0 0 0 3px var(--fgColor-onEmphasis);
	}

	:where(.TablePaginationSteps) :global(.Page[aria-hidden]),
	:where(.TablePaginationSteps) :global(.Page[aria-hidden]:hover),
	:where(.TablePaginationSteps) :global(.Page[role='presentation']),
	:where(.TablePaginationSteps) :global(.Page[role='presentation']:hover) {
		color: var(--fgColor-disabled);
		cursor: default;
		background-color: transparent;
	}

	.PaginationContainer {
		margin-top: 20px;
		margin-bottom: 15px;
		text-align: center;
	}

	.TablePaginationSteps {
		display: inline-block;
	}

	@media screen and (max-width: calc(48rem - 0.02px)) {
		.TablePaginationSteps[data-hidden-viewport-ranges*='narrow']
			> :global(*:not(:first-child):not(:last-child)) {
			display: none;
		}

		.TablePaginationSteps[data-hidden-viewport-ranges*='narrow'] > :global(*:first-child) {
			margin-inline-end: 0;
		}

		.TablePaginationSteps[data-hidden-viewport-ranges*='narrow'] > :global(*:last-child) {
			margin-inline-start: 0;
		}
	}

	@media screen and (min-width: 48rem) and (max-width: calc(87.5rem - 0.02px)) {
		.TablePaginationSteps[data-hidden-viewport-ranges*='regular']
			> :global(*:not(:first-child):not(:last-child)) {
			display: none;
		}

		.TablePaginationSteps[data-hidden-viewport-ranges*='regular'] > :global(*:first-child) {
			margin-inline-end: 0;
		}

		.TablePaginationSteps[data-hidden-viewport-ranges*='regular'] > :global(*:last-child) {
			margin-inline-start: 0;
		}
	}

	@media screen and (min-width: 87.5rem) {
		.TablePaginationSteps[data-hidden-viewport-ranges*='wide']
			> :global(*:not(:first-child):not(:last-child)) {
			display: none;
		}

		.TablePaginationSteps[data-hidden-viewport-ranges*='wide'] > :global(*:first-child) {
			margin-inline-end: 0;
		}

		.TablePaginationSteps[data-hidden-viewport-ranges*='wide'] > :global(*:last-child) {
			margin-inline-start: 0;
		}
	}
</style>
