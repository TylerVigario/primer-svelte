<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/live-region/AriaStatus.tsx, in github.com/primer/react.

	It leaves out a component as `as`, and departs from Primer only as Announce does.
-->
<!--
	@component
	Has screen readers say what it holds each time its words change, after what is being said, as an
	element with the role `status` should.
-->
<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'div'">
	import type { SvelteHTMLElements } from 'svelte/elements';
	import Announce from './Announce.svelte';
	import type { AnnounceProps, AriaStatusProps } from './types.js';

	let { announceOnShow = false, ...rest }: AriaStatusProps<As> = $props();
</script>

<Announce {...rest as AnnounceProps} {announceOnShow} politeness="polite" />
