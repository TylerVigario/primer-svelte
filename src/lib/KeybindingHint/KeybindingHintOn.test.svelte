<!-- A KeybindingHint on the given platform, or on the one it is seen on. -->
<script lang="ts">
	import KeybindingHint from './KeybindingHint.svelte';
	import { overridePlatform, type Platform } from './platform.js';
	import type { KeybindingHintProps } from './types.js';

	let { platform, ...props }: KeybindingHintProps & { platform?: Platform } = $props();

	// svelte-ignore state_referenced_locally
	if (platform) overridePlatform(platform);
</script>

<KeybindingHint {...props} />
