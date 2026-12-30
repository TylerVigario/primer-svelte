<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	what packages/react/src/TextInput/TextInput.tsx and packages/react/src/Textarea/Textarea.tsx each draw
	for a characterLimit, with the rules both have for it and Text.module.css's for small text, in
	github.com/primer/react.

	It departs from Primer only in that:
	- it draws no div, which ends the paragraph a field is in (primer/react issues 9404 and 9554).
	- its classes aren't hashed, and Svelte adds its scoping class, which makes each rule one class more
	  specific.
-->
<!--
	@component
	The count below a field of how many characters are left, or are over its limit, which screen readers
	are told too.
-->
<script lang="ts">
	import InternalVisuallyHidden from '../../_VisuallyHidden.svelte';
	import AriaStatus from '../../live-region/AriaStatus.svelte';
	import { AlertFillIcon } from '../../octicons/index.js';
	import {
		characters,
		SCREEN_READER_DELAY,
		type CharacterCountState
	} from '../utils/characterCounter.js';

	let {
		counter,
		limit,
		limitId,
		countId,
		'data-component': dataComponent
	}: {
		/** How the field's text stands to its limit. */
		counter: CharacterCountState;
		limit: number;
		/** The id of the words that say what the limit is, which describe the field. */
		limitId: string;
		/** The id of the count, which describes the field once it is over its limit. */
		countId: string;
		'data-component': string;
	} = $props();
</script>

<InternalVisuallyHidden>
	<AriaStatus as="span" delayMs={SCREEN_READER_DELAY}>{counter.message}</AriaStatus>
</InternalVisuallyHidden>
<InternalVisuallyHidden id={limitId}>
	You can enter up to {limit}
	{characters(limit)}
</InternalVisuallyHidden>
<span
	aria-hidden="true"
	id={countId}
	class={['CharacterCounter', { 'CharacterCounter--error': counter.isOverLimit }]}
	data-component={dataComponent}
	data-size="small"
>
	{#if counter.isOverLimit}<AlertFillIcon size={16} />{/if}
	{counter.message}
</span>

<style>
	.CharacterCounter {
		display: flex;
		align-items: center;
		gap: var(--control-xsmall-gap);
		font-size: var(--text-body-size-small);
		line-height: var(--text-body-lineHeight-small);
		color: var(--fgColor-muted);
	}

	.CharacterCounter--error {
		color: var(--fgColor-danger);
	}
</style>
