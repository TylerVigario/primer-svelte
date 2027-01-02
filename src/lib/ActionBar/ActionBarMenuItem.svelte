<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): what ActionBar draws in its menu for a button, in
	packages/react/src/ActionBar/ActionBar.tsx, in github.com/primer/react.

	It departs from Primer in that:
	- a link goes where it does in the bar, and a button submits its form. Primer's only calls the handler that the
	  app gives the button (primer/react issue 9654).
	- it can't be pressed while the button is loading, and says that it is (issue 9652).
	- the app's handler has the event of the button, and not of the item in the menu.
-->
<!--
	@component
	A button of an ActionBar in the bar's menu, while there is no room for it. A link is one there too. Any other
	has the button itself clicked, so that it does all that it does in the bar.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { AriaAttributes, HTMLAnchorAttributes } from 'svelte/elements';
	import { ActionList } from '../ActionList/index.js';
	import type { ButtonProps, IconButtonProps } from '../Button/types.js';

	interface Props {
		/** The button that is in the bar. */
		button: HTMLElement | null;
		props: Omit<ButtonProps, 'ref'> | Omit<IconButtonProps, 'ref'>;
		visual?: Snippet;
		'aria-label'?: AriaAttributes['aria-label'];
		'aria-labelledby'?: AriaAttributes['aria-labelledby'];
		children: Snippet;
	}

	let { button, props, visual, children, ...name }: Props = $props();

	const { disabled, loading } = $derived(props);

	// What says where a link goes, and how.
	const isForLinks = (attribute: string) =>
		/^(href(lang)?|target|rel|download|ping|referrerpolicy|type|aria-current|data-sveltekit-.+|onclick)$/.test(
			attribute
		);
	const link = $derived(
		Object.fromEntries(
			Object.entries(props).filter(([attribute]) => isForLinks(attribute))
		) as HTMLAnchorAttributes
	);
	const isLink = $derived(link.href != null && !disabled && !loading);

	function press(event: MouseEvent | KeyboardEvent) {
		const { ctrlKey, shiftKey, altKey, metaKey } = event;
		const click = { ctrlKey, shiftKey, altKey, metaKey, bubbles: true, cancelable: true };
		// Preventing the default of the click keeps the menu open.
		if (!button?.dispatchEvent(new MouseEvent('click', click))) event.preventDefault();
	}
</script>

{#snippet leadingVisual()}
	<ActionList.LeadingVisual>{@render visual?.()}</ActionList.LeadingVisual>
{/snippet}

{#if isLink}
	<ActionList.LinkItem {...link} {...name} leadingVisual={visual && leadingVisual} {children} />
{:else}
	<ActionList.Item
		{...name}
		onSelect={press}
		disabled={Boolean(disabled)}
		{loading}
		leadingVisual={visual && leadingVisual}
		{children}
	/>
{/if}
