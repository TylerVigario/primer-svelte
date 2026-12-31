<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/ActionList/Item.tsx,
	LinkItemWrapper in LinkItem.tsx, VisualOrIndicator in Visuals.tsx, and their styles in
	ActionList.module.css, in github.com/primer/react, with the mixins focusOutline and
	activeIndicatorLine from packages/postcss-preset-primer/src/mixins written out where they are used.

	It leaves out:
	- `as` on an Item, and `groupId`, `renderItem` and `handleAddItem`, which do nothing in Primer.
	- a component as `as` on a LinkItem. Svelte draws an element by its name.

	It departs from Primer in that:
	- in a list whose role is "list", its items are the buttons they are in one without a role. Primer's
	  are then li that take the focus and a click, with nothing to say that they can be pressed.
	- in a list whose role is "menu", its items have the role of a menu's, as they do in an ActionMenu, and
	  in a listbox they are options whether or not they can be selected. Primer's have no role there.
	- in a menu, the items of a `selectionVariant` of "radio" say which is checked, as those of "single"
	  do.
	- an item that can be selected says so also where it isn't told whether it is (primer/react issue
	  8948), and so does a treeitem, for which Primer's needs a context.
	- an `onclick` runs with `onSelect`, before it, and preventing its default keeps the item from being
	  selected. In Primer's it takes the place of `onSelect`, and runs for a disabled item too (issue 8980).
	  An `onkeypress` likewise.
	- in a menu, Space follows a link, and Enter and Space click a button drawn as a LinkItem. Primer's menu
	  closes without either (issue 9567).
	- it is described by an `aria-describedby` of its own and by its description, and named by an
	  `aria-label` of its own, where Primer's has one description, and its text as its name (issue 9155).
	- it isn't named by its trailing visual while a spinner is in its place. Primer's is then "Loading"
	  twice.
	- a description that is cut short shows in a tooltip without the item being drawn again. Primer's
	  button loses the focus as its description comes to be cut.
	- the line above an item with an inline description is as the others are. Primer's is drawn twice there.
	- the lines above and below an item don't cross its focus ring, also where the item is a button.
	- in right-to-left text, the spaces in it, the side its text is on and the line by an active item
	  follow the text. Primer's are as in left-to-right text (its pull request 8853 for the first two).
	- its colors while inactive or disabled ask for a class of its own, so that hovering anything on the page
	  doesn't have the browser look at all that is in it (its pull request 8682).
	- it has the font of what it is in also where it is a button. Primer's then has the browser's own
	  (primer/react issue 9555).
	- a NavList's section that is closed around the current item has the outline that marks an active item in
	  Windows' high contrast mode. Primer's has none there (primer/react issue 9562).
	- its stylesheet asks its description, with :has(), whether it is beside or below its text.
	- how far a NavList's nested item is set in comes from its stylesheet. Primer's is an inline style,
	  which a `style` of the app's takes the place of (primer/react issue 9561).
	- its parts are snippets, where Primer's item finds them among its children.
	- its ref is a bindable prop, where React forwards a ref.
	- its classes have their Primer names, where Primer's CSS modules give them hashed ones, and Svelte
	  adds its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	What ActionList.Item, ActionList.LinkItem and NavList.Item draw.
-->
<script lang="ts">
	import type { Component } from 'svelte';
	import type { AriaRole } from 'svelte/elements';
	import { attachRef } from '../internal/utils/attachRef.js';
	import { invariant } from '../internal/utils/invariant.js';
	import Link from '../Link/Link.svelte';
	import { AlertIcon } from '../octicons/index.js';
	import Spinner from '../Spinner/Spinner.svelte';
	import Tooltip from '../Tooltip/Tooltip.svelte';
	import VisuallyHidden from '../_VisuallyHidden.svelte';
	import {
		createPartId,
		getActionListContainerContext,
		getGroupContext,
		getListContext,
		selectionVariantOf,
		setItemContext
	} from './ActionListContext.svelte.js';
	import ActionListItemTooltip from './ActionListItemTooltip.svelte';
	import ActionListLeadingVisual from './ActionListLeadingVisual.svelte';
	import ActionListSelection from './ActionListSelection.svelte';
	import ActionListTrailingVisual from './ActionListTrailingVisual.svelte';
	import type { ActionListItemBaseProps, ActionListVisualProps } from './types.js';

	let {
		link,
		variant = 'default',
		size = 'medium',
		disabled: givenDisabled = false,
		inactiveText,
		selected,
		active = false,
		loading = false,
		onSelect,
		id,
		role,
		class: className,
		'aria-label': ariaLabel,
		'aria-labelledby': ariaLabelledBy,
		'aria-describedby': ariaDescribedBy,
		onclick,
		onkeypress,
		children,
		leadingVisual,
		description,
		trailingVisual,
		trailingAction,
		subItem,
		tooltipText,
		ref = $bindable(),
		...rest
	}: ActionListItemBaseProps = $props();

	const container = getActionListContainerContext();
	const list = getListContext();
	const group = getGroupContext();

	// Primer's to do: ask the list's role instead, once github.com has no trailing actions in listboxes.
	const isInMenu =
		container.container === 'ActionMenu' ||
		container.container === 'SelectPanel' ||
		container.container === 'FilteredActionList';

	$effect.pre(() => {
		invariant(
			!trailingAction || !isInMenu,
			`ActionList.TrailingAction can not be used within a list with an ARIA role of "menu" or "listbox".`
		);
	});

	const selectionVariant = $derived(selectionVariantOf(list, group));
	const inactive = $derived(Boolean(inactiveText));
	// A link has none, and what is drawn as another element instead has its own.
	const disabled = $derived(givenDisabled && link === undefined);
	const isPopupList = $derived(list.role === 'menu' || list.role === 'listbox');

	/** Infer item role based on the list's */
	const inferredRole = $derived.by((): AriaRole | undefined => {
		if (list.role === 'menu') {
			if (!selectionVariant) return 'menuitem';
			return selectionVariant === 'multiple' ? 'menuitemcheckbox' : 'menuitemradio';
		}
		if (list.role === 'listbox') return 'option';
		if (list.role === 'tablist') return 'tab';
	});
	const itemRole = $derived(role || inferredRole);

	const selection = $derived.by(() => {
		const isChecked = itemRole === 'menuitemradio' || itemRole === 'menuitemcheckbox';
		if (!isChecked && itemRole !== 'option' && itemRole !== 'treeitem') return {};
		const attribute =
			container.selectionAttribute ?? (isChecked ? 'aria-checked' : 'aria-selected');
		return { [attribute]: selected ?? (selectionVariant ? false : undefined) };
	});

	// Whether it is the li that takes the focus, and not a button or a link in it.
	const isListItem = $derived(
		link === undefined &&
			(inactive ||
				['listbox', 'menu', 'tree'].includes(list.role ?? '') ||
				['option', 'menuitem', 'menuitemradio', 'menuitemcheckbox', 'tab'].includes(itemRole ?? ''))
	);
	const isButton = $derived(link === undefined && !isListItem);

	// What takes the place of a visual: the leading one, or the trailing one in an item without it.
	const indicator = $derived(
		inactive && !isPopupList ? ('inactive' as const) : loading ? ('loading' as const) : undefined
	);

	const uid = $props.id();
	const itemId = $derived(id ?? uid);
	const labelId = $derived(`${itemId}--label`);
	const descriptionId = $derived(`${itemId}--description`);
	const warningId = $derived(inactive && isPopupList ? `${itemId}--warning-message` : undefined);
	const hasOwnTooltip = $derived(Boolean(tooltipText) && !inactive);
	const tooltipId = $derived(`${itemId}--tooltip`);
	const trailingVisualId = createPartId(() => `${itemId}--trailing-visual`);

	const labelledBy = $derived.by(() => {
		if (ariaLabelledBy || ariaLabel) return ariaLabelledBy;
		const isTrailingVisualShown = trailingVisual && !(indicator && !leadingVisual);
		return isTrailingVisualShown ? `${labelId} ${trailingVisualId.current}` : labelId;
	});
	const describedBy = $derived(
		[ariaDescribedBy, description && descriptionId, warningId, hasOwnTooltip && tooltipId]
			.filter(Boolean)
			.join(' ') || undefined
	);

	let cutText = $state<string>();
	let isActionLoading = $state(false);

	setItemContext({
		get descriptionId() {
			return descriptionId;
		},
		get trailingVisualId() {
			return trailingVisualId.current;
		},
		setOwnTrailingVisualId: trailingVisualId.setOwn,
		get hasTooltip() {
			return isButton && !hasOwnTooltip;
		},
		setCutText: (text) => (cutText = text),
		setActionLoading: (isLoading) => (isActionLoading = isLoading)
	});

	const hasDescription = $derived(Boolean(description));
	$effect(() => list.countItem?.(hasDescription));

	function select(event: MouseEvent | KeyboardEvent) {
		onSelect?.(event);
		if (!event.defaultPrevented) container.afterSelect?.(event);
	}

	const isOff = $derived(disabled || inactive || loading);

	type ClickEvent = Parameters<NonNullable<typeof onclick>>[0];
	function handleClick(event: ClickEvent) {
		if (isOff) return;
		if (link !== undefined) {
			// An app that follows the link itself prevents its default, and a menu it is in closes all the same.
			select(event);
			onclick?.(event);
			return;
		}
		onclick?.(event);
		if (!event.defaultPrevented) select(event);
	}

	type KeypressEvent = Parameters<NonNullable<typeof onkeypress>>[0];
	function handleKeypress(event: KeypressEvent) {
		onkeypress?.(event);
		if (isOff || event.defaultPrevented || (event.key !== ' ' && event.key !== 'Enter')) return;
		// A menu closes before the browser makes a click of the key, as it only does of Enter on a link, and
		// Chrome and Safari do without a keypress.
		const isFollowed = event.key === 'Enter' && event.currentTarget.matches('a[href]');
		if (isInMenu && link !== undefined && !isFollowed) {
			event.preventDefault();
			event.currentTarget.click();
			return;
		}
		select(event);
		// Keeps Space from scrolling. Last, as an onSelect that prevents the default keeps a menu open.
		if (event.key === ' ') event.preventDefault();
	}

	let drawn = $state.raw<HTMLElement | null>(null);
	// Not a binding, as it is another element that takes the focus once the item is inactive.
	const attachedRef = attachRef<HTMLElement>((element) => {
		drawn = element;
		ref = element;
	});

	const interactive = $derived({
		onclick: handleClick,
		// A button makes a click of its own of those keys.
		onkeypress: isButton ? onkeypress : handleKeypress,
		'aria-disabled': disabled ? true : undefined,
		'data-inactive': inactive ? true : undefined,
		'data-loading': loading && !inactive ? true : undefined,
		tabindex: indicator === 'inactive' ? undefined : 0,
		'aria-label': ariaLabel,
		'aria-labelledby': labelledBy,
		'aria-describedby': describedBy,
		...selection,
		role: itemRole,
		id: itemId,
		...attachedRef
	});

	const hasTrailingAction = $derived(trailingAction && !isInMenu && !inactive && !loading);
</script>

<!-- No whitespace in an item but the app's, which its text would have. -->
<!-- What is drawn in place of a visual, in a button that says why where the item is inactive. -->
<!-- prettier-ignore -->
{#snippet replaced(position: 'leading' | 'trailing', Visual: Component<ActionListVisualProps>)}
	{#if indicator === 'inactive'}<span class="InactiveButtonWrap" data-position={position}><Tooltip
		text={inactiveText ?? ''}
		type="description"
	>{#snippet children(trigger)}<button
		type="button"
		class="InactiveButtonReset"
		aria-labelledby={labelId}
		{...trigger}
	><Visual><AlertIcon /></Visual></button>{/snippet}</Tooltip></span>{:else}<Visual><Spinner size="small" /></Visual>{/if}
{/snippet}

<!-- That it is loading is in its label, to be read with it. -->
<!-- prettier-ignore -->
{#snippet label()}<span id={labelId} class="ItemLabel" data-component="ActionList.Item.Label">{@render children?.()}{#if loading && !inactive}<VisuallyHidden>Loading</VisuallyHidden>{/if}</span>{/snippet}

<!-- prettier-ignore -->
{#snippet content()}<span class="Spacer"></span><ActionListSelection
		{selected}
	/>{#if indicator && leadingVisual}{@render replaced('leading', ActionListLeadingVisual)}{:else}{@render leadingVisual?.()}{/if}<span
		class="ActionListSubContent"
		data-component="ActionList.Item--DividerContainer"
	>{#if description}<div class="ItemDescriptionWrap">{@render label()}{@render description()}</div>{:else}{@render label()}{/if}{#if indicator && !leadingVisual}{@render replaced('trailing', ActionListTrailingVisual)}{:else if trailingVisual}{@render trailingVisual()}{:else if container.defaultTrailingVisual}<ActionListTrailingVisual>{@render container.defaultTrailingVisual()}</ActionListTrailingVisual>{/if}{#if warningId}<span
		class="InactiveWarning"
		id={warningId}
	>{inactiveText}</span>{/if}</span>{/snippet}

<li
	{...isListItem ? { ...interactive, ...rest } : { role: inferredRole ? 'none' : undefined }}
	class={[
		className,
		'ActionListItem',
		{ InactiveColors: inactive && !disabled, DisabledColors: disabled }
	]}
	data-component="ActionList.Item"
	data-variant={variant === 'danger' ? variant : undefined}
	data-active={active ? true : undefined}
	data-inactive={inactive ? true : undefined}
	data-is-disabled={disabled ? true : undefined}
	data-has-subitem={subItem ? true : undefined}
	data-has-description={hasDescription}
	data-has-trailing-action={hasTrailingAction ? true : undefined}
	data-trailing-action-loading={isActionLoading ? true : undefined}
>
	{#if isListItem}
		<div class="ActionListContent" data-size={size}>{@render content()}</div>
	{:else if link === undefined}
		<button type="button" {...interactive} {...rest} class="ActionListContent" data-size={size}>
			{@render content()}
		</button>{#if drawn && cutText && !hasOwnTooltip}<ActionListItemTooltip
				button={drawn}
				text={cutText}
			/>{/if}
	{:else if inactive}
		<span {...interactive} onclick={undefined} class="ActionListContent" data-size={size}>
			{@render content()}
		</span>
	{:else}
		<Link
			as={link as 'a'}
			{...interactive}
			{...givenDisabled ? { disabled: true } : {}}
			{...rest}
			class="ActionListContent"
			data-size={size}
			children={content}
		/>
	{/if}{#if hasOwnTooltip}<ActionListItemTooltip
			id={tooltipId}
			button={drawn}
			text={tooltipText ?? ''}
		/>{/if}{#if hasTrailingAction}{@render trailingAction?.()}{/if}{@render subItem?.()}
</li>

<style>
	/* ActionListItem is a li that handles visual state, while ActionListItemContent controls actual state via button or link */
	.ActionListItem {
		position: relative;
		list-style: none;
		background-color: var(--control-transparent-bgColor-rest);
		border-radius: var(--borderRadius-medium);

		/* apply flex if trailing action exists as an immediate child */
		&[data-has-trailing-action] {
			display: flex;
			flex-wrap: nowrap;
		}

		/* state */
		@media (forced-colors: active) {
			& :global(:focus),
			&:focus-visible,
			&:global([data-is-active-descendant]) {
				/* Support for Windows high contrast https://sarahmhigley.com/writing/whcm-quick-tips */
				outline: solid 1px transparent !important;
			}
		}

		&:not([data-is-disabled], [data-has-subitem]) {
			@media (hover: hover) {
				&:hover,
				&:active {
					cursor: pointer;
				}

				&:hover {
					background-color: var(--control-transparent-bgColor-hover);

					&:not([data-active], :focus-visible) {
						/* Support for "Windows high contrast mode" https:sarahmhigley.com/writing/whcm-quick-tips/ */
						outline: solid var(--borderWidth-thin) transparent;
						outline-offset: calc(-1 * var(--borderWidth-thin));
						box-shadow: var(--boxShadow-thin) var(--control-transparent-borderColor-active);
					}
				}
			}

			&:active {
				background-color: var(--control-transparent-bgColor-active);

				&:not([data-active]) {
					/* Support for "Windows high contrast mode" https:sarahmhigley.com/writing/whcm-quick-tips/ */
					outline: solid var(--borderWidth-thin) transparent;
					outline-offset: calc(-1 * var(--borderWidth-thin));
					box-shadow: var(--boxShadow-thin) var(--control-transparent-borderColor-active);
				}
			}

			&:focus-visible {
				outline: 2px solid var(--focus-outline-color, var(--focus-outlineColor));
				outline-offset: 0;
				box-shadow: none;
			}

			/* danger */
			&:where([data-variant='danger']:not([data-inactive])) {
				& :global(.LeadingAction),
				& :global(.LeadingVisual),
				& .ItemLabel {
					color: var(--control-danger-fgColor-rest);
				}

				@media (hover: hover) {
					&:hover {
						background: var(--control-danger-bgColor-hover);

						& :global(.LeadingAction),
						& :global(.LeadingVisual),
						& .ItemLabel {
							color: var(--control-danger-fgColor-hover);
						}

						& :global([data-kbd-chord]) {
							background-color: var(--bgColor-default);
							transition: none;
						}
					}
				}

				&:active {
					background: var(--control-danger-bgColor-active);

					& :global(.LeadingAction),
					& :global(.LeadingVisual),
					& .ItemLabel {
						color: var(--control-danger-fgColor-hover);
					}

					& :global([data-kbd-chord]) {
						background-color: var(--bgColor-default);
						transition: none;
					}
				}
			}

			/* active state [aria-current] */
			&:where([data-active]) {
				background: var(--control-transparent-bgColor-selected);

				/* provides a visual indication of the current item for Windows high-contrast mode */
				outline: 2px solid transparent;

				& .ItemLabel {
					font-weight: var(--base-text-weight-semibold);
					color: var(--control-fgColor-rest);
				}

				@media (hover: hover) {
					&:hover {
						background-color: var(--control-transparent-bgColor-hover);
					}
				}
			}

			&:where(:global([data-is-active-descendant])) {
				background: var(--control-transparent-bgColor-selected);

				/* provides a visual indication of the current item for Windows high-contrast mode */
				outline: 2px solid transparent;
			}

			/* accent line */
			&:where([data-active], :global([data-is-active-descendant]))::after {
				position: absolute;
				inset-block-start: var(--base-size-4);
				inset-inline-start: calc(-1 * var(--base-size-8));
				width: var(--base-size-4);
				height: calc(100% - var(--base-size-8));
				content: '';
				background: var(--borderColor-accent-emphasis);
				border-radius: var(--borderRadius-medium);
			}

			/* inactive */
			&:where([data-inactive='true']) {
				@media (hover: hover) {
					&:hover {
						cursor: not-allowed;
						background-color: transparent;
					}
				}

				&:active {
					background: transparent;
				}
			}

			&:where([data-loading='true']),
			& > [data-loading='true'] {
				& .ItemLabel,
				& :global(.Description),
				& :global(.VisualWrap) {
					color: var(--fgColor-muted);
				}
			}

			/* hide dividers where the item is focused, active or hovered */
			&:focus-visible,
			&:where([data-active]) {
				& .ActionListSubContent::before,
				& + :global(.ActionListItem .ActionListSubContent)::before {
					visibility: hidden;
				}
			}

			@media (hover: hover) {
				&:hover {
					& .ActionListSubContent::before,
					& + :global(.ActionListItem .ActionListSubContent)::before {
						visibility: hidden;
					}
				}
			}
		}

		/* if item has subitem, move hover styles to ActionListContent */
		&[data-has-subitem] {
			/* first child */
			& > :global(.ActionListContent) {
				z-index: 1;

				@media (hover: hover) {
					&:hover {
						cursor: pointer;
						background-color: var(--control-transparent-bgColor-hover);
					}
				}

				&:active {
					background-color: var(--control-transparent-bgColor-active);
				}
			}

			& .Spacer {
				display: block;
			}
		}

		/* ignore tooltip */
		&.InactiveColors :global(* :not([popover], .InactiveWarning)) {
			color: var(--fgColor-muted);
		}

		/* disabled */
		&.DisabledColors {
			& > :global(.ActionListContent *) {
				color: var(--control-fgColor-disabled);
			}

			@media (hover: hover) {
				& > :global(.ActionListContent:hover) {
					cursor: not-allowed;
					background-color: transparent;
				}

				&:hover {
					background-color: transparent;
				}
			}

			& :global(.MultiSelectCheckbox) {
				background-color: var(--control-bgColor-disabled);
				border-color: var(--control-borderColor-disabled);
			}
		}

		/* When TrailingAction is in loading state, keep labels and descriptions accessible */
		&[data-trailing-action-loading]:not([data-is-disabled]) {
			& .ItemLabel,
			& :global(.Description) {
				color: var(--fgColor-default);
			}
		}

		/*
		* checkbox item [aria-checked]
		* listbox [aria-selected]
		*/
		& :global(.MultiSelectCheckbox) {
			position: relative;
			display: grid;
			width: var(--base-size-16);
			height: var(--base-size-16);
			margin: 0;
			cursor: pointer;
			background-color: var(--bgColor-default);
			border: var(--borderWidth-thin) solid var(--control-borderColor-emphasis);
			border-radius: var(--borderRadius-small);

			/* checked -> unchecked - add 120ms delay to fully see animation-out */
			transition:
				background-color,
				border-color 80ms cubic-bezier(0.33, 1, 0.68, 1);
			place-content: center;

			&::before {
				width: var(--base-size-16);
				height: var(--base-size-16);
				content: '';
				background-color: var(--control-checked-fgColor-rest);
				transition: visibility 0s linear 230ms;
				clip-path: inset(var(--base-size-16) 0 0 0);

				/* octicon checkmark image */
				mask-image: url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMiIgaGVpZ2h0PSI5IiBmaWxsPSJub25lIiB2aWV3Qm94PSIwIDAgMTIgOSI+PHBhdGggZmlsbD0iI2ZmZiIgZmlsbC1ydWxlPSJldmVub2RkIiBkPSJNMTEuNzguMjJhLjc1Ljc1IDAgMCAxIDAgMS4wNjFMNC41MiA4LjU0MWEuNzUuNzUgMCAwIDEtMS4wNjIgMEwuMjAyIDUuMjg1YS43NS43NSAwIDAgMSAxLjA2MS0xLjA2MWwyLjcyNSAyLjcyM0wxMC43MTguMjJhLjc1Ljc1IDAgMCAxIDEuMDYyIDAiIGNsaXAtcnVsZT0iZXZlbm9kZCIvPjwvc3ZnPg==');
				mask-size: 75%;
				mask-repeat: no-repeat;
				mask-position: center;

				/* forwards;  slightly snappier animation out */
				animation: checkmarkOut 80ms cubic-bezier(0.65, 0, 0.35, 1);
			}

			@media (forced-colors: active) {
				/* Support for Windows high contrast https://sarahmhigley.com/writing/whcm-quick-tips */
				/* background-color will be overriden but border-width is a workaround */
				border-width: var(--borderWidth-thin);
			}
		}

		&[aria-checked='true'],
		&[aria-selected='true'] {
			& :global(.MultiSelectCheckbox) {
				background-color: var(--control-checked-bgColor-rest);
				border-color: var(--control-checked-borderColor-rest);

				/* unchecked -> checked */
				transition:
					background-color,
					border-color 80ms cubic-bezier(0.32, 0, 0.67, 0) 0ms;

				&::before {
					visibility: visible;
					transition: visibility 0s linear 0s;
					animation: checkmarkIn 80ms cubic-bezier(0.65, 0, 0.35, 1) forwards 80ms;
				}

				@media (forced-colors: active) {
					/* Support for Windows high contrast https://sarahmhigley.com/writing/whcm-quick-tips
					background-color will be overriden but border-width is a workaround */
					border-width: 8px;
				}
			}

			&.DisabledColors :global(.MultiSelectCheckbox) {
				background-color: var(--control-checked-bgColor-disabled);
				border-color: var(--control-checked-bgColor-disabled);

				&::before {
					background-color: var(--control-checked-fgColor-disabled);
				}
			}

			& :global(.SingleSelectCheckmark) {
				visibility: visible;
			}
		}

		&[aria-checked='false'],
		&[aria-selected='false'] {
			& :global(.MultiSelectCheckbox)::before {
				visibility: hidden;
			}
		}

		/* hide by default to support inactive state where role cannot be menuitemradio or menuitemcheckbox */
		& :global(.SingleSelectCheckmark) {
			visibility: hidden;
		}

		/* button or a tag */
		/* [ [spacer] [leadingAction] [leadingVisual] [content] ] */
		& > :global(.ActionListContent) {
			position: relative;
			display: grid;
			width: 100%;
			font-family: inherit;
			color: var(--control-fgColor-rest);
			text-align: start;
			-webkit-user-select: none;
			user-select: none;
			background-color: transparent;
			border: none;
			border-radius: var(--borderRadius-medium);
			transition: background 33.333ms linear;
			padding-block: var(--control-medium-paddingBlock);
			padding-inline: var(--control-medium-paddingInline-condensed);
			touch-action: manipulation;
			-webkit-tap-highlight-color: transparent;
			grid-template-rows: min-content;
			grid-template-areas: 'spacer leadingAction leadingVisual content';
			grid-template-columns: min-content min-content min-content minmax(0, auto);
			align-items: start;

			/* column-gap persists with empty grid-areas, margin applies only when children exist */
			& > :global(:not(:last-child, .Spacer)) {
				margin-inline-end: var(--control-medium-gap);
			}

			&:hover {
				text-decoration: none;
				cursor: pointer;
			}

			/* over the line above the next item, which would cross its ring */
			&:focus-visible {
				z-index: 1;

				& .ActionListSubContent::before {
					visibility: hidden;
				}
			}

			/* small */
			&:global([data-size='small']) {
				padding-block: var(--control-small-paddingBlock);
			}

			/* large */
			&:global([data-size='large']) {
				padding-block: var(--control-large-paddingBlock);
			}

			/* collapsible item [aria-expanded] */
			&:global([aria-expanded='true'] .ExpandIcon) {
				transform: scaleY(-1);
			}

			&:global([aria-expanded='false'] .ExpandIcon) {
				transform: scaleY(1);
			}

			&:global([aria-expanded='false']) {
				& ~ :global(.SubGroup) {
					display: none;
				}
			}
		}

		/* the active indicator on a collapsed item with the active one in it */
		&[data-active] > :global(.ActionListContent[aria-expanded='false']) {
			background: var(--control-transparent-bgColor-selected);

			/* provides a visual indication of the current item for Windows high-contrast mode */
			&:not(:focus-visible) {
				outline: 2px solid transparent;
			}

			& .ItemLabel {
				font-weight: var(--base-text-weight-semibold);
			}

			& .ActionListSubContent::before {
				visibility: hidden;
			}

			/* accent line */
			&::after {
				position: absolute;
				inset-block-start: var(--base-size-4);
				inset-inline-start: calc(-1 * var(--base-size-8));
				width: var(--base-size-4);
				height: calc(100% - var(--base-size-8));
				content: '';
				background: var(--borderColor-accent-emphasis);
				border-radius: var(--borderRadius-medium);
			}
		}
	}

	/* [ [content] [trailingVisual] [trailingAction] ] */
	.ActionListSubContent {
		grid-area: content;
		position: relative;
		display: grid;
		width: 100%;
		grid-template-rows: min-content;
		grid-template-areas: 'label trailingVisual trailingAction';
		grid-template-columns: minmax(0, auto) min-content min-content;
		align-items: start;

		/* column-gap persists with empty grid-areas, margin applies only when children exist */
		& > :global(:not(:last-child)) {
			margin-inline-end: var(--control-medium-gap);
		}

		/* the chevron of a NavList's item, after a trailing visual of the app's */
		& > :global(.TrailingVisual ~ .TrailingVisual) {
			grid-area: trailingAction;
		}
	}

	/* place children on grid */
	/* spacer used to create depth for nested lists */
	.Spacer {
		display: none;
		width: max(0px, var(--subitem-depth) * 8px);
		grid-area: spacer;
	}

	/* wrapper span
	default block */
	.ItemDescriptionWrap {
		grid-area: label;
		display: flex;
		flex-direction: column;
		gap: var(--base-size-4);

		& .ItemLabel {
			font-weight: var(--base-text-weight-semibold);
			word-break: break-word;
		}

		/* inline */
		&:where(:has(> :global(.Description[data-variant='inline']))) {
			position: relative;
			word-break: normal;
			flex-direction: row;
			align-items: baseline;
			gap: var(--base-size-8);

			& .ItemLabel {
				word-break: normal;
			}
		}
	}

	/* text */
	.ItemLabel {
		position: relative;
		font-size: var(--text-body-size-medium);
		font-weight: var(--base-text-weight-normal);
		line-height: 20px;

		/* temporary until we fix line-height rounding in primitives */
		color: var(--fgColor-default);
		grid-area: label;
		word-break: break-word;
	}

	:global(.ActionListContent[data-size='small']) .ItemLabel {
		font-size: var(--text-body-size-small);
		line-height: var(--text-body-lineHeight-small);
	}

	.InactiveButtonWrap {
		&[data-position='trailing'] {
			grid-area: trailingVisual;
		}

		&[data-position='leading'] {
			grid-area: leadingVisual;
		}
	}

	.InactiveButtonReset {
		display: flex;
		padding: 0;
		font: inherit;
		color: inherit;
		cursor: pointer;
		background: none;
		border: none;
	}

	.InactiveWarning {
		font-size: var(--text-body-size-small);
		line-height: 16px;
		color: var(--fgColor-attention);
		grid-row: 2/2;
	}

	@keyframes checkmarkIn {
		from {
			clip-path: inset(var(--base-size-16) 0 0 0);
		}

		to {
			clip-path: inset(0 0 0 0);
		}
	}

	@keyframes checkmarkOut {
		from {
			clip-path: inset(0 0 0 0);
		}

		to {
			clip-path: inset(var(--base-size-16) 0 0 0);
		}
	}
</style>
