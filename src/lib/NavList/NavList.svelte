<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/NavList/NavList.tsx,
	and its styles in NavList.module.css, in github.com/primer/react.

	It leaves out `disableItemGap`, which does nothing but behind a feature flag.

	It departs from Primer in that:
	- its heading is a snippet, where Primer's finds it among its children.
	- its ref is a bindable prop, where React forwards a ref.
-->
<!--
	@component
	A vertical list of navigation links.

	```svelte
	<NavList aria-label="Main">
		<NavList.Item href="/" aria-current="page">Home</NavList.Item>
		<NavList.Item>
			Reports
			{#snippet subNav()}
				<NavList.SubNav>
					<NavList.Item href="/reports/sales">Sales</NavList.Item>
				</NavList.SubNav>
			{/snippet}
		</NavList.Item>
	</NavList>
	```
-->
<script lang="ts">
	import ActionList from '../ActionList/ActionList.svelte';
	import {
		createPartId,
		setActionListContainerContext
	} from '../ActionList/ActionListContext.svelte.js';
	import { setNavListContext } from './NavListContext.svelte.js';
	import type { NavListProps } from './types.js';

	let {
		heading,
		'aria-label': ariaLabel,
		'aria-labelledby': ariaLabelledBy,
		children: content,
		ref = $bindable(),
		...rest
	}: NavListProps = $props();

	const uid = $props.id();
	const headingId = createPartId(() => `${uid}-heading`);
	let headingLevel = $state<number>();

	setNavListContext({
		get headingLevel() {
			return headingLevel;
		},
		get headingId() {
			return headingId.current;
		},
		setOwnHeadingId: headingId.setOwn,
		setHeading: (as) => (headingLevel = as && Number(as.slice(1)))
	});
	setActionListContainerContext({ container: 'NavList' });

	const labelledBy = $derived(
		ariaLabelledBy ?? (heading && !ariaLabel ? headingId.current : undefined)
	);
</script>

<nav
	{...rest}
	bind:this={ref}
	aria-label={ariaLabel}
	aria-labelledby={labelledBy}
	data-component="NavList"
>
	{@render heading?.()}
	<ActionList children={content} />
</nav>
