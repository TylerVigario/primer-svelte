<!-- A page with a button and, inside a listener for Escape, two Popovers, the second on its own or
     inside the first. It hands `told` what each of them hears. -->
<script lang="ts">
	import { useOnEscapePress } from '../internal/hooks/useOnEscapePress.svelte.js';
	import { Popover } from './index.js';

	interface Props {
		first?: boolean;
		second?: boolean;
		nested?: boolean;
		ignore?: boolean;
		told: (what: string, event: Event) => void;
	}

	let { first = false, second = false, nested = false, ignore = false, told }: Props = $props();

	let button = $state<HTMLButtonElement>();

	useOnEscapePress(
		() => true,
		(event) => told('page escape', event)
	);
</script>

{#snippet inner()}
	<Popover open={second} style="top: 80px; left: 0">
		<Popover.Content
			data-testid="second"
			onClickOutside={(event: MouseEvent) => told('second click', event)}
			onEscape={(event: KeyboardEvent) => told('second escape', event)}
		>
			Second
		</Popover.Content>
	</Popover>
{/snippet}

<button type="button" bind:this={button} style="position: fixed; right: 0; bottom: 0">
	<span>Page</span>
</button>
<Popover open={first}>
	<Popover.Content
		data-testid="first"
		ignoreClickRefs={ignore ? [null, button] : undefined}
		onClickOutside={(event: MouseEvent) => told('first click', event)}
		onEscape={(event: KeyboardEvent) => told('first escape', event)}
	>
		<b>First</b>
		{#if nested}{@render inner()}{/if}
	</Popover.Content>
</Popover>
{#if !nested}<div style="position: absolute; top: 200px">{@render inner()}</div>{/if}
