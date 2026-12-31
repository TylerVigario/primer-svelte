<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): ItemSeparator in
	packages/react/src/Breadcrumbs/Breadcrumbs.tsx, with its rules in Breadcrumbs.module.css, in
	github.com/primer/react.

	It departs from Primer in that it is there while no crumb is in the menu too, hidden. Svelte takes over
	what the server drew before it knows how many crumbs there are, and has to find the same elements.
-->
<!--
	@component
	What is between two crumbs while some are in the menu.
-->
<span class="ItemSeparator">
	<svg
		width="16"
		height="16"
		viewBox="0 0 16 16"
		xmlns="http://www.w3.org/2000/svg"
		aria-hidden="true"
	>
		<path
			d="M10.956 1.27994L6.06418 14.7201L5 14.7201L9.89181 1.27994L10.956 1.27994Z"
			fill="currentcolor"
		/>
	</svg>
</span>

<style>
	.ItemSeparator {
		color: var(--fgColor-muted);
		display: flex;
		align-self: center;
		justify-content: center;
		white-space: nowrap;
		-webkit-user-select: none;
		user-select: none;
	}

	:global(.ItemWrapper) > .ItemSeparator,
	:global(.BreadcrumbsItem:last-child) > .ItemSeparator {
		display: none;
	}
</style>
