<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Details.tsx and Details.module.css
	in packages/react/src/Details, and packages/react/src/hooks/useDetails.tsx, in
	github.com/primer/react.

	It leaves out :not([data-default-summary]) where it looks for its summary, as Primer no longer
	draws a default one.

	It departs from Primer in that:
	- it does what Primer's useDetails does for its Details. Its open can be bound with `bind:open`,
	  and it takes the hook's closeOnOutsideClick and onClickOutside.
	- a click in a Details inside it isn't outside of it, nor is one on something inside it that the
	  click removes. Primer's closes on both.
	- a click outside of it that opens it, on a button of the app's, leaves it open. Primer's closes
	  again with the same click.
	- when it was opened before the page hydrated, it stays open and tells the app. Primer's stays
	  open while its hook says it is closed, so that a click outside doesn't close it. One that starts
	  open and was closed before then opens again, as the app has it, where Primer's stays closed.
	- its ref is a bindable prop, where React forwards a ref.
	- its class is Details, where Primer's CSS modules give it a hashed name, and Svelte adds its
	  scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	Content that opens and closes with a click on its summary, a Details.Summary or a summary.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { warning } from '../internal/utils/warning.js';
	import type { DetailsProps } from './types.js';

	let {
		open = $bindable(),
		closeOnOutsideClick = false,
		onClickOutside,
		ontoggle,
		class: className,
		'data-component': dataComponent,
		children,
		ref = $bindable(),
		...rest
	}: DetailsProps = $props();

	let details: HTMLDetailsElement | null | undefined;

	// What a click last made it, which it keeps while the app gives it no open. Svelte drops what a
	// click set open to when the app spreads a new object of props.
	let lastOpen: boolean | undefined;

	function isOpen() {
		if (open !== undefined && open !== lastOpen) lastOpen = undefined;
		return open ?? lastOpen ?? false;
	}

	function setOpen(next: boolean) {
		lastOpen = next;
		open = next;
	}

	const handleToggle: DetailsProps['ontoggle'] = (event) => {
		const drawnOpen = event.currentTarget.open;
		if (drawnOpen !== isOpen()) setOpen(drawnOpen);
		ontoggle?.(event);
	};

	// Whether it was open as a click began, before the click reached a button that opens it.
	let wasOpen = false;

	function handleClickStart() {
		wasOpen = closeOnOutsideClick && isOpen();
	}

	function handleClick(event: MouseEvent) {
		// The path is the click's from its start, whatever it has removed since.
		if (!wasOpen || !isOpen() || !details || event.composedPath().includes(details)) return;
		onClickOutside?.(event);
		if (!event.defaultPrevented) setOpen(false);
	}

	onMount(() => {
		if (!details) return;
		// Opened before the page hydrated.
		if (details.open && !isOpen()) setOpen(true);
		warning(
			details.querySelector('summary') === null,
			'The <Details> component must have a <summary> child component. You can either use <Details.Summary> or a native <summary> element.'
		);
	});
</script>

<svelte:document onclickcapture={handleClickStart} onclick={handleClick} />

<!-- It has an open only while it is open, so that hydrating leaves one opened earlier as it is. -->
<details
	bind:this={
		() => details,
		(drawn) => {
			details = drawn;
			ref = drawn;
		}
	}
	class={[className, 'Details']}
	{...rest}
	{...isOpen() ? { open: true } : {}}
	ontoggle={handleToggle}
	data-component={dataComponent ?? 'Details'}
>
	{@render children?.()}
</details>

<style>
	.Details > :global(summary) {
		list-style: none;
	}

	.Details > :global(summary::-webkit-details-marker) {
		display: none;
	}
</style>
