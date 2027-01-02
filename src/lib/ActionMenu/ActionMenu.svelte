<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Menu in
	packages/react/src/ActionMenu/ActionMenu.tsx, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer in that:
	- its `open` can be bound with `bind:open`, as AnchoredOverlay's can. It opens and closes also where
	  the app gives an `open` without binding it, until the app gives another. A binding that refuses
	  keeps it as it is.
	- its button is drawn where the app has it, by ActionMenu.Button or ActionMenu.Anchor. Primer's finds
	  it among the children and has the overlay draw it, in place of the overlay.
	- the Tab key leaves it on a narrow screen too where the app gives an `open`. Primer's then stays open
	  and keeps the focus on the same item (primer/react issue 9377).
	- its anchorRef is the element itself, where React's ref holds it.
-->
<!--
	@component
	A menu of things to do or to choose, that opens from a button.

	```svelte
	<ActionMenu>
		<ActionMenu.Button>Edit</ActionMenu.Button>
		<ActionMenu.Overlay>
			<ActionList>
				<ActionList.Item onSelect={copy}>Copy</ActionList.Item>
			</ActionList>
		</ActionMenu.Overlay>
	</ActionMenu>
	```
-->
<script lang="ts">
	import {
		getActionMenuContext,
		setActionMenuContext,
		type ActionMenuCloseGesture
	} from './ActionMenuContext.js';
	import type { ActionMenuProps } from './types.js';

	let {
		open = $bindable(),
		onOpenChange,
		anchorRef = $bindable(),
		children
	}: ActionMenuProps = $props();

	const anchorId = $props.id();
	const parent = getActionMenuContext();

	// Kept here as well, as an `open` that isn't bound is lost once the app spreads new props.
	let lastOpen = $state(false);
	const isOpen = $derived(open ?? lastOpen);

	function setOpen(next: boolean) {
		lastOpen = next;
		open = next;
		onOpenChange?.(next);
	}

	function close(gesture: ActionMenuCloseGesture) {
		setOpen(false);
		// These leave the menus around it too.
		if (gesture === 'tab' || gesture === 'item-select') parent?.close(gesture);
	}

	let drawnAnchor = $state.raw<HTMLElement | null>(null);
	let startsAtEnd = $state(false);
	let submenuReturnFocusRef = $state.raw<HTMLElement | null>();

	setActionMenuContext({
		get isOpen() {
			return isOpen;
		},
		isSubmenu: parent !== undefined,
		parent,
		get submenuReturnFocusRef() {
			return submenuReturnFocusRef;
		},
		set submenuReturnFocusRef(next) {
			submenuReturnFocusRef = next;
		},
		anchorId,
		get anchor() {
			return drawnAnchor ?? anchorRef;
		},
		setAnchor(anchor) {
			drawnAnchor = anchor;
			anchorRef = anchor;
		},
		get startsAtEnd() {
			return startsAtEnd;
		},
		set startsAtEnd(next) {
			startsAtEnd = next;
		},
		open(event) {
			startsAtEnd = event?.key === 'ArrowUp';
			setOpen(true);
		},
		close
	});
</script>

{@render children?.()}
