<!-- A button named by its words and a CounterLabel, holding a count or nothing. -->
<script lang="ts">
	import CounterLabelText from './CounterLabelText.test.svelte';

	let { text }: { text?: string } = $props();
</script>

<button>Issues<CounterLabelText {text} /></button>
