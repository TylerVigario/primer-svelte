<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/live-region/AriaAlert.tsx, in github.com/primer/react.

	It leaves out a component as `as`, and departs from Primer only as Announce does.
-->
<!--
	@component
	Has screen readers say what it holds at once, over what is being said, when it is shown and each
	time its words change, as an element with the role `alert` should.
-->
<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'div'">
	import type { SvelteHTMLElements } from 'svelte/elements';
	import Announce from './Announce.svelte';
	import type { AnnounceProps, AriaAlertProps } from './types.js';

	let { announceOnShow = true, ...rest }: AriaAlertProps<As> = $props();
</script>

<Announce {...rest as AnnounceProps} {announceOnShow} politeness="assertive" />
