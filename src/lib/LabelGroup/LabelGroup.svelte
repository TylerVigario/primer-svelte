<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/LabelGroup/LabelGroup.tsx and LabelGroup.module.css, in github.com/primer/react.

	It leaves out:
	- a component as `as`. Svelte draws an element by its name.
	- the class of its close button, whose one rule every IconButton has.

	It departs from Primer in that:
	- each label goes in a LabelGroup.Item, which draws the element around it. Primer's wraps its
	  children itself, which a Svelte component can't.
	- it adds up the widths of its labels and the button, where Primer's asks an IntersectionObserver
	  which labels are in view. So it hides the last labels in right-to-left text too, where Primer's
	  hides others in every frame (primer/react issue 9386). It shows a label again as soon as there is
	  room for it, where Primer's waits until there is room for it after the button (issue 9390). It
	  counts the gap before the button, where Primer's can cut off that much of the button.
	- it follows its labels as they are added, removed and moved. Primer's still counts the ones removed,
	  and shows the ones added whether or not there is room for them (issue 9388).
	- a number of labels is the most it shows, and it shows fewer where there is no room for them.
	  Primer's cuts off the rest there, and the button with them (issue 9389).
	- a visibleChildCount of 0 hides all labels. Primer's shows them all (issue 9392).
	- the server hides the labels after a number of them, where Primer's does once it is in the browser.
	- it draws the item of the button only along with the button. Primer's list has one more item than
	  labels where it shows all of them, with nothing in it (issue 9391).
	- its overlay covers its labels in right-to-left text too, where Primer's is on the other side of the
	  button (issue 9387).
	- its button says that it opens a dialog, with `aria-haspopup`, where Primer's says a menu (issue
	  9393).
	- it gives the focus to the first label newly shown in this group, where Primer's can take one of
	  another group, and will to this one with its pull request 9258.
	- as "Show less" hides labels again, the button that shows them has the focus at once. Primer's gets
	  it after 10 milliseconds, if it is there by then, and will as it is drawn with its pull request
	  9329.
	- its classes have their Primer names, where Primer's CSS modules give them hashed ones, and Svelte
	  adds its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	A row of labels, which can hide the ones there is no room for behind a button that shows them.

	```svelte
	<LabelGroup visibleChildCount="auto">
		{#each topics as topic (topic)}
			<LabelGroup.Item><Label>{topic}</Label></LabelGroup.Item>
		{/each}
	</LabelGroup>
	```
-->
<script lang="ts">
	import { iterateFocusableElements } from '@primer/behaviors/utils';
	import { tick } from 'svelte';
	import VisuallyHidden from '../_VisuallyHidden.svelte';
	import AnchoredOverlay from '../AnchoredOverlay/AnchoredOverlay.svelte';
	import type { AnchorAttributes } from '../AnchoredOverlay/types.js';
	import Button from '../Button/Button.svelte';
	import IconButton from '../Button/IconButton.svelte';
	import { XIcon } from '../octicons/index.js';
	import { setLabelGroupContext } from './LabelGroupContext.js';
	import LabelGroupCopies from './LabelGroupCopies.svelte';
	import type { LabelGroupProps } from './types.js';
	import { useFittingItems } from './useFittingItems.svelte.js';

	let {
		as = 'ul',
		overflowStyle = 'overlay',
		visibleChildCount,
		class: className,
		children
	}: LabelGroupProps = $props();

	let container = $state.raw<HTMLElement | null>();
	let toggle = $state.raw<HTMLElement | null>();
	let expandButton = $state.raw<HTMLButtonElement | null>();
	let collapseButton = $state.raw<HTMLButtonElement | null>();
	let isOverflowShown = $state(false);
	let isRtl = $state(false);

	const isList = $derived(as === 'ul' || as === 'ol');
	const wrapper = $derived(isList ? 'li' : 'span');
	const truncates = $derived(visibleChildCount !== undefined);
	const isShownInline = $derived(isOverflowShown && overflowStyle === 'inline');

	// Not state, as it is only for the first draw, of which the server's is one.
	let claimed = 0;

	const fitting = useFittingItems({
		get limit() {
			return typeof visibleChildCount === 'number'
				? Math.max(0, Math.ceil(visibleChildCount))
				: Infinity;
		},
		get firstTotal() {
			return claimed;
		},
		isItem: (child) => child.getAttribute('data-component') !== 'LabelGroup.Toggle',
		get counter() {
			return isShownInline ? undefined : toggle;
		}
	});

	setLabelGroupContext({
		get wrapper() {
			return truncates || isList ? wrapper : undefined;
		},
		get truncates() {
			return truncates;
		},
		claimPlace: () => claimed++,
		isHidden: (item, place) => !isShownInline && fitting.isHidden(item, place)
	});

	async function showInline() {
		const firstHidden = fitting.firstHidden;
		isOverflowShown = true;
		await tick();
		const [focusable] = firstHidden ? iterateFocusableElements(firstHidden as HTMLElement) : [];
		(focusable ?? collapseButton)?.focus();
	}

	async function showLess() {
		isOverflowShown = false;
		await tick();
		expandButton?.focus();
	}

	function openOverlay() {
		isRtl = container ? getComputedStyle(container).direction === 'rtl' : false;
		isOverflowShown = true;
	}
</script>

{#snippet count()}
	<!-- prettier-ignore -->
	<VisuallyHidden>Show +{fitting.hiddenCount} more</VisuallyHidden><span aria-hidden="true">
		+{fitting.hiddenCount}
	</span>
{/snippet}

{#snippet overlayButton(anchor: AnchorAttributes)}
	<Button variant="invisible" size="small" {...anchor} aria-haspopup="dialog">
		{@render count()}
	</Button>
{/snippet}

{#snippet closeIcon()}<XIcon />{/snippet}

<svelte:element
	this={as as string}
	bind:this={container}
	{@attach truncates && fitting.follow}
	data-overflow={!truncates || isShownInline ? 'inline' : undefined}
	data-list={isList || undefined}
	class={[className, 'LabelGroup']}
	data-component="LabelGroup"
>
	{@render children?.()}
	{#if truncates && (isOverflowShown || fitting.hiddenCount > 0)}
		<svelte:element this={wrapper} bind:this={toggle} data-component="LabelGroup.Toggle">
			{#if isShownInline}
				<Button bind:ref={collapseButton} onclick={showLess} size="small" variant="invisible">
					Show less
				</Button>
			{:else if overflowStyle === 'inline'}
				<Button bind:ref={expandButton} variant="invisible" size="small" onclick={showInline}>
					{@render count()}
				</Button>
			{:else}
				<AnchoredOverlay
					bind:open={
						() => isOverflowShown, (open) => (open ? openOverlay() : (isOverflowShown = false))
					}
					width="auto"
					height="auto"
					align="start"
					side={isRtl ? 'inside-left' : 'inside-right'}
					anchorOffset={-8}
					alignmentOffset={-8}
					renderAnchor={overlayButton}
					focusZoneSettings={{ disabled: true }}
					overlayProps={{
						role: 'dialog',
						'aria-label': `All ${fitting.total} labels`,
						'aria-modal': true
					}}
				>
					<!-- As wide as the labels shown and the button, which it covers. -->
					<div class="OverlayContainer" style:width="{fitting.width + 8}px">
						<div class="OverlayInner"><LabelGroupCopies {children} /></div>
						<IconButton
							onclick={() => (isOverflowShown = false)}
							icon={closeIcon}
							aria-label="Close"
							variant="invisible"
						/>
					</div>
				</AnchoredOverlay>
			{/if}
		</svelte:element>
	{/if}
</svelte:element>

<style>
	.LabelGroup {
		display: flex;
		flex-wrap: nowrap;
		gap: var(--base-size-4);
		line-height: 1;
		max-width: 100%;
		overflow: hidden;

		/* Isolate the show/hide of overflowing labels so it can't invalidate ancestor layout. Safe
		because the row already clips (overflow: hidden) and the expanded overlay is rendered
		separately, so it isn't affected by the new containing block/stacking context. */
		contain: layout;

		&:where([data-overflow='inline']) {
			flex-wrap: wrap;
		}

		&:where([data-list]) {
			padding-inline-start: 0;
			margin-block-start: 0;
			margin-block-end: 0;
			list-style-type: none;
		}
	}

	.OverlayContainer {
		align-items: flex-start;
		display: flex;
		padding: var(--base-size-8);
	}

	.OverlayInner {
		display: flex;
		flex-wrap: wrap;
		gap: var(--base-size-4);
	}
</style>
