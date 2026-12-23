<!--
	A custom input that takes what its FormControl forwards with useFormControlForwardedProps, merged
	with the props given as `external`, and hands what it took to `onforwarded`.
-->
<script lang="ts">
	import { useFormControlForwardedProps } from './FormControlContext.js';

	let {
		external,
		onforwarded
	}: {
		external: Record<string, unknown>;
		onforwarded?: (props: Record<string, unknown>) => void;
	} = $props();

	// svelte-ignore state_referenced_locally
	const forwarded = useFormControlForwardedProps(external);
	// svelte-ignore state_referenced_locally
	onforwarded?.(forwarded);
</script>

<input type="text" {...forwarded} />
