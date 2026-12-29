<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Title in packages/react/src/Dialog/Dialog.tsx, and
	.Title in Dialog.module.css, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer in that:
	- it names its Dialog, whatever its id. In Primer's it does only with the id that the Dialog has for it, or
	  with none after 38.50.0 (its pull request 9174).
	- its ref is a bindable prop, where React forwards a ref.
	- its class is Title, where Primer's CSS modules give it a hashed name, and Svelte adds its scoping class,
	  which makes its rule one class more specific.
-->
<!--
	@component
	The heading of a Dialog, for a `header` of its own. It names the Dialog.
-->
<script lang="ts">
	import { getDialogContext } from './DialogContext.js';
	import type { DialogTitleProps } from './types.js';

	let {
		class: className,
		id: ownId,
		children,
		ref = $bindable(),
		...rest
	}: DialogTitleProps = $props();

	const dialog = getDialogContext();
	const id = $derived(ownId ?? dialog?.titleId);

	$effect.pre(() => dialog?.setTitle(id ?? undefined));
</script>

<h1 {...rest} {id} class={[className, 'Title']} data-component="Dialog.Title" bind:this={ref}>
	{@render children?.()}
</h1>

<style>
	.Title {
		margin: 0; /* override default margin */
		font-size: var(--text-body-size-medium);
		font-weight: var(--text-title-weight-large);
	}
</style>
