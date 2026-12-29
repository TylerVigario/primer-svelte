<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Buttons in
	packages/react/src/Dialog/Dialog.tsx, in github.com/primer/react.

	It leaves out a `ref` for each button, which Primer's takes and never sets, but for one with `autoFocus`
	(primer/react issue 9534).

	It departs from Primer in that:
	- `autoFocus` is `autofocus`, as in HTML, and is the browser's: the first button that has it and isn't
	  disabled has the focus as the Dialog opens. One that comes later takes it only where nothing has it.
	- the text of a button is a string or a snippet.
-->
<!--
	@component
	The buttons of a Dialog's footer, for a Dialog.Footer that has more than these.
-->
<script lang="ts">
	import Button from '../Button/Button.svelte';
	import type { DialogButtonsProps } from './types.js';

	let { buttons }: DialogButtonsProps = $props();
</script>

{#each buttons as { content, buttonType = 'default', ...button }, index (index)}
	<Button
		data-component="Dialog.FooterButton"
		{...button}
		variant={buttonType === 'normal' ? 'default' : buttonType}
	>
		{#if typeof content === 'string'}{content}{:else}{@render content()}{/if}
	</Button>
{/each}
