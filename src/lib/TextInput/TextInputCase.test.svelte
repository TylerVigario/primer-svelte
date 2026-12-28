<!-- A text input with what a case gives it, between two buttons of a page. -->
<script lang="ts">
	import type { TextInputCase } from '../../testing/TextInputMarkup.js';
	import { SearchIcon } from '../octicons/index.js';
	import { TextInput } from './index.js';

	let { own, leading, trailing, action: actionGiven }: TextInputCase = $props();
</script>

{#snippet icon()}<SearchIcon />{/snippet}
{#snippet text()}{actionGiven?.text}{/snippet}
{#snippet action()}
	<TextInput.Action
		icon={actionGiven?.text ? undefined : icon}
		children={actionGiven?.text ? text : undefined}
		{...actionGiven?.own}
	/>
{/snippet}

<button type="button">Before</button>
<div class="around">
	<TextInput
		aria-label="Name"
		leadingVisual={leading === 'icon' ? icon : leading}
		trailingVisual={trailing === 'icon' ? icon : trailing}
		trailingAction={actionGiven && action}
		{...own}
	/>
</div>
<button type="button">After</button>
