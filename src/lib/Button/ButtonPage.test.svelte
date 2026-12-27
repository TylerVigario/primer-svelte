<!--
	Test page: a button in what `shown` names. A form it submits, with a field, a Details it opens, a
	Tooltip it has, or a paragraph. `told` is told of each submit, reset and press on the way up.
-->
<script lang="ts">
	import { Details } from '../Details/index.js';
	import { Tooltip } from '../Tooltip/index.js';
	import type { TooltipTriggerAttributes } from '../Tooltip/types.js';
	import Button from './Button.svelte';
	import type { ButtonProps } from './types.js';

	let {
		shown,
		given,
		type,
		told
	}: {
		shown: 'form' | 'details' | 'tooltip' | 'tooltip label' | 'paragraph';
		given?: Omit<ButtonProps, 'as' | 'ref'>;
		type?: 'submit' | 'reset';
		told?: (what: string) => void;
	} = $props();

	function submitted(event: SubmitEvent) {
		event.preventDefault();
		told?.('submit');
	}
</script>

{#if shown === 'form'}
	<form onsubmit={submitted} onreset={() => told?.('reset')}>
		<input aria-label="Name" />
		<Button {type} {...given}>Save</Button>
	</form>
{:else if shown === 'details'}
	<Details>
		<Button as="summary">More</Button>
		<p>Shown</p>
	</Details>
{:else if shown === 'paragraph'}
	<p>Then <Button {...given}>Save</Button> it.</p>
{:else}
	<Tooltip text="Keeps it" type={shown === 'tooltip' ? 'description' : 'label'}>
		{#snippet children(trigger: TooltipTriggerAttributes)}
			<Button {...trigger} {...given}>Save</Button>
		{/snippet}
	</Tooltip>
{/if}
