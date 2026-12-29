<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Subtitle in packages/react/src/Dialog/Dialog.tsx, and
	.Subtitle in Dialog.module.css, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer in that:
	- it describes its Dialog, whatever its id. In Primer's it does only with the id that the Dialog has for it
	  (known to Primer: pull request 9159).
	- its ref is a bindable prop, where React forwards a ref.
	- its class is Subtitle, where Primer's CSS modules give it a hashed name, and Svelte adds its scoping class,
	  which makes its rule one class more specific.
-->
<!--
	@component
	What is below the title of a Dialog, for a `header` of its own. It describes the Dialog.
-->
<script lang="ts">
	import { getDialogContext } from './DialogContext.js';
	import type { DialogSubtitleProps } from './types.js';

	let {
		class: className,
		id: ownId,
		children,
		ref = $bindable(),
		...rest
	}: DialogSubtitleProps = $props();

	const dialog = getDialogContext();
	const id = $derived(ownId ?? dialog?.subtitleId);

	$effect.pre(() => {
		dialog?.setSubtitle(id ?? undefined);
		return () => dialog?.setSubtitle(undefined);
	});
</script>

<h2 {...rest} {id} class={[className, 'Subtitle']} data-component="Dialog.Subtitle" bind:this={ref}>
	{@render children?.()}
</h2>

<style>
	.Subtitle {
		margin: 0; /* override default margin */
		margin-top: var(--base-size-4);
		font-size: var(--text-body-size-small);
		font-weight: var(--base-text-weight-normal);
		color: var(--fgColor-muted);
	}
</style>
