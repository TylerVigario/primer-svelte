<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/PageLayout/DragHandle.tsx, what paneUtils.ts does to the handle, and
	DraggableHandle in PageLayout.module.css, in github.com/primer/react.

	It is not exported, where Primer's is, and leaves out what only an app's own use of it needs: a
	name of its own, `formatValueText` and `data-component`.

	It departs from Primer in that:
	- `dragging` says whether it is being dragged, for the pane and the content to have what they need
	  meanwhile, where Primer's is handed their elements.
	- a handle that goes away while it is dragged ends the drag, and what it came to is saved. Primer's
	  leaves the pane and the content as they are while dragged, which takes no clicks.
	- in right-to-left text the left and right arrow keys are the other way round, as the handle is.
	- letting go of an arrow key after the focus left ends the change as well. Primer's never hears of
	  the key, so the pane and the content stay as they are while dragged, which takes no clicks.
	- it doesn't wait for the next frame to tell of a move, as browsers tell of one a frame themselves.
	- its class is DraggableHandle, where Primer's CSS modules give it a hashed name, and Svelte adds
	  its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	The handle on a divider that resizes the pane beside it, by dragging it or with the arrow keys.
-->
<script lang="ts">
	import type { DragHandleProps } from './types.js';

	let {
		onDragStart,
		onDrag,
		onDragEnd,
		ondblclick,
		'aria-valuemin': valueMin,
		'aria-valuemax': valueMax,
		'aria-valuenow': valueNow,
		dragging = $bindable(false)
	}: DragHandleProps = $props();

	// https://github.com/github/accessibility/issues/5101#issuecomment-1822870655
	const arrowKeyStep = 3;
	const steps: Partial<Record<string, number>> = {
		ArrowUp: arrowKeyStep,
		ArrowRight: arrowKeyStep,
		ArrowDown: -arrowKeyStep,
		ArrowLeft: -arrowKeyStep
	};

	let hasPointer = false;

	function end() {
		if (!dragging) return;
		dragging = hasPointer = false;
		onDragEnd();
	}

	$effect(() => end);
</script>

<div
	class="DraggableHandle"
	data-component="PageLayout.DragHandle"
	data-dragging={dragging || undefined}
	role="slider"
	aria-label="Draggable pane splitter"
	aria-valuemin={valueMin}
	aria-valuemax={valueMax}
	aria-valuenow={valueNow}
	aria-valuetext="Pane width {valueNow} pixels"
	tabindex="0"
	onpointerdown={(event) => {
		if (event.button !== 0) return;
		event.preventDefault();
		try {
			event.currentTarget.setPointerCapture(event.pointerId);
		} catch {
			// The pointer may be gone already.
		}
		hasPointer = dragging = true;
		onDragStart(event.clientX, event.currentTarget);
	}}
	onpointermove={(event) => {
		if (!hasPointer) return;
		event.preventDefault();
		onDrag(event.clientX, false);
	}}
	onpointerup={end}
	onlostpointercapture={end}
	onkeydown={(event) => {
		const step = steps[event.key];
		if (!step) return;
		event.preventDefault();
		dragging = true;
		const isMirrored =
			event.key !== 'ArrowUp' &&
			event.key !== 'ArrowDown' &&
			getComputedStyle(event.currentTarget).direction === 'rtl';
		onDrag(isMirrored ? -step : step, true);
	}}
	onkeyup={(event) => {
		if (!steps[event.key]) return;
		event.preventDefault();
		if (!hasPointer) end();
	}}
	onblur={() => {
		if (!hasPointer) end();
	}}
	{ondblclick}
></div>

<style>
	.DraggableHandle {
		position: absolute;
		inset: 0 -2px;
		cursor: col-resize;

		/* Prevent touch scrolling and text selection during drag */
		touch-action: none;
		-webkit-user-select: none;
		user-select: none;

		&:where([data-dragging]) {
			--draggable-handle--bg-color: var(--bgColor-accent-emphasis);
			--draggable-handle--drag-opacity: 1;
			--draggable-handle--transition: none;
		}
	}

	.DraggableHandle::before {
		content: '';
		position: absolute;
		inset: 0;
		background-color: var(--draggable-handle--bg-color, var(--bgColor-neutral-muted));
		opacity: var(--draggable-handle--drag-opacity, 0);
		transition: var(--draggable-handle--transition, opacity 150ms ease);
		border-radius: inherit;
	}

	/* Hover effect */
	.DraggableHandle:hover::before {
		opacity: 1;
	}
</style>
