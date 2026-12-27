<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/Button/ButtonBase.tsx
	and ButtonBase.module.css, and the component ConditionalWrapper, in github.com/primer/react.

	It leaves out a component as `as`, and the look of a disabled button while loading, which Primer has
	behind a flag that is off.

	It departs from Primer only in that:
	- a click does nothing while it is loading. Primer's still submits its form, resets it, or follows
	  its link (primer/react issue 8971).
	- it keeps the name an aria-label or an aria-labelledby gives it while it is loading. Primer's is
	  then named by its text (8971 too).
	- screen readers say that it is loading as it starts to. Primer's does so after 38.50.0, in its pull
	  request 8528.
	- the spaces between its parts, and the text of a link variant that wraps, follow the text's
	  direction. In right-to-left text, Primer's icons touch the text (issue 9340).
	- one that is both disabled and inactive looks disabled while hovered too, as Primer documents.
	  Primer's then looks inactive (issue 9343).
	- its notification dot is seen in forced colors, such as a Windows contrast theme. Primer's is there
	  the color of the page (issue 9341).
	- what it draws around itself to load is a span, and so is what screen readers are told. Primer's are
	  divs, which end the paragraph a button is in (issue 9342).
	- its icon, its visuals and its trailing action are snippets, where Primer's are components or elements.
	- the rule for a shortcut's keys is for those in a button. Primer's is for any on the page.
	- its ref is a bindable prop, where React forwards a ref.
	- its classes are ButtonBase, ButtonContent and so on, where Primer's CSS modules give them hashed
	  names, and Svelte adds its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	What Button, IconButton and LinkButton draw.
-->
<script lang="ts">
	import { DEV } from 'esm-env';
	import { onMount, type Snippet } from 'svelte';
	import AriaStatus from '../live-region/AriaStatus.svelte';
	import CounterLabel from '../CounterLabel/CounterLabel.svelte';
	import Spinner from '../Spinner/Spinner.svelte';
	import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.svelte';
	import type { ButtonBaseProps } from './types.js';

	let {
		as,
		icon,
		children,
		leadingVisual,
		trailingVisual,
		trailingAction,
		'aria-describedby': ariaDescribedBy,
		'aria-label': ariaLabel,
		'aria-labelledby': ariaLabelledBy,
		count,
		id,
		variant = 'default',
		size = 'medium',
		alignContent = 'center',
		block = false,
		disabled,
		loading,
		loadingAnnouncement = 'Loading',
		inactive,
		onclick,
		labelWrap,
		notificationIndicator,
		class: className,
		ref = $bindable(),
		...rest
	}: ButtonBaseProps = $props();

	// Typed as any element's name, so that the element takes the attributes of any.
	const tag = $derived(as as keyof HTMLElementTagNameMap);

	const uid = $props.id();
	const labelId = $derived(`${id ?? uid}-label`);
	const announcementId = $derived(`${id ?? uid}-loading-announcement`);

	const describedBy = $derived(
		[loading && announcementId, ariaDescribedBy].filter(Boolean).join(' ') || undefined
	);
	// Its text is hidden while a spinner is in its place, so it is named by it. A name of the app's own
	// is there still, but for a blank aria-label, which browsers take no notice of. An icon has no text.
	const labelledBy = $derived(
		loading && !icon && !ariaLabelledBy && !ariaLabel?.trim() ? labelId : ariaLabelledBy
	);

	const noVisuals = $derived(!leadingVisual && !trailingVisual && !trailingAction);
	const hasCount = $derived(count !== undefined);

	let element: HTMLElement | null | undefined;

	// Primer checks, in development, the element it drew, and that a dot for a visual has one.
	onMount(() => {
		if (DEV && element && !['A', 'BUTTON', 'SUMMARY'].includes(element.tagName))
			console.warn('This component should be an instanceof a semantic button or anchor');
	});

	$effect(() => {
		if (DEV && notificationIndicator === 'leadingVisual' && !leadingVisual)
			console.warn(
				'Button: `notificationIndicator="leadingVisual"` requires a `leadingVisual` prop.'
			);
	});
</script>

{#snippet spinner()}<Spinner size="small" />{/snippet}

{#snippet counter()}<CounterLabel data-component="ButtonCounter">{count}</CounterLabel>{/snippet}

<!-- The first of the parts that is there gives its place to the spinner. -->
{#snippet part(name: string, content: Snippet, loads: boolean | undefined)}
	<!-- prettier-ignore -->
	<span
		data-component={name}
		class={[
			{ Visual: content !== counter, LeadingVisual: name === 'leadingVisual' },
			loads ? 'LoadingSpinner' : 'VisualWrap'
		]}
	>{@render (loads ? spinner : content)()}</span>
{/snippet}

<!-- No whitespace between the parts, which Svelte would keep as spaces in the button's text. -->
{#snippet button()}
	<!-- prettier-ignore -->
	<svelte:element
		this={tag}
		bind:this={() => element, (drawn) => { element = drawn; ref = drawn; }}
		aria-disabled={loading ? true : undefined}
		data-component="Button"
		disabled={disabled && tag !== 'button' ? '' : disabled}
		aria-label={ariaLabel}
		{...rest}
		class={['ButtonBase', className]}
		data-block={block ? 'block' : undefined}
		data-inactive={inactive ? true : undefined}
		data-loading={Boolean(loading)}
		data-no-visuals={noVisuals ? true : undefined}
		data-size={size}
		data-variant={variant}
		data-label-wrap={labelWrap}
		data-notification-indicator={notificationIndicator}
		data-has-count={hasCount ? true : undefined}
		data-icon-only-counter={hasCount && leadingVisual && !children ? true : undefined}
		aria-describedby={describedBy}
		aria-labelledby={labelledBy}
		{id}
		onclick={loading ? (event: MouseEvent) => event.preventDefault() : onclick}
	>{#if icon}{@render (loading ? spinner : icon)()}{:else}<span data-component="buttonContent" data-align={alignContent} class="ButtonContent"
		>{#if loading && noVisuals && !hasCount}{@render part('loadingSpinner', spinner, true)}{/if}<!--
		-->{#if leadingVisual}{@render part('leadingVisual', leadingVisual, loading)}{/if}<!--
		-->{#if children}<span data-component="text" class="Label" id={loading ? labelId : undefined}>{@render children()}</span>{/if}<!--
		-->{#if trailingVisual || hasCount}{@render part('trailingVisual', trailingVisual ?? counter, loading && !leadingVisual)}{/if}</span><!--
		-->{#if trailingAction}{@render part('trailingAction', trailingAction, loading && !leadingVisual && !trailingVisual)}{/if}{/if}</svelte:element>
{/snippet}

<!-- There before it loads, so that the button is the same element once it does, and keeps the focus. -->
{#if loading === undefined}
	{@render button()}
{:else}
	<!-- prettier-ignore -->
	<span
		class={!block && variant === 'link' ? 'ConditionalWrapperLink' : 'ConditionalWrapper'}
		data-loading-wrapper="true"
	>{@render button()}{#if loading}<VisuallyHidden
		><AriaStatus as="span" id={announcementId} announceOnShow>{loadingAnnouncement}</AriaStatus></VisuallyHidden>{/if}</span>
{/if}

<style>
	/* Base styles */
	.ButtonBase {
		display: flex;
		min-width: max-content;
		height: var(--control-medium-size);
		padding: 0 var(--control-medium-paddingInline-normal);
		font-family: inherit;
		font-size: var(--text-body-size-medium);
		font-weight: var(--base-text-weight-medium);
		color: var(--button-default-fgColor-rest);
		text-align: center;
		text-decoration: none;
		cursor: pointer;
		-webkit-user-select: none;
		user-select: none;
		background-color: transparent;
		border: var(--borderWidth-thin) solid;
		border-color: var(--button-default-borderColor-rest);
		border-radius: var(--borderRadius-medium);
		transition: 80ms cubic-bezier(0.65, 0, 0.35, 1);
		transition-property: color, fill, background-color, border-color;
		appearance: none;
		align-items: center;
		justify-content: space-between;
		gap: var(--base-size-8);

		&:has(:global([data-kbd-chord])) {
			padding-inline-end: var(--base-size-6);
		}

		&:hover {
			transition-duration: 80ms;
		}

		&:focus-visible {
			outline: 2px solid var(--focus-outline-color, var(--focus-outlineColor));
			outline-offset: -2px;
			box-shadow: none;
		}

		&:active {
			transition: none;
		}

		&:where(
			[data-notification-indicator='button'],
			[data-notification-indicator='icon'].IconButton
		) {
			position: relative;
		}

		&:where([data-notification-indicator='leadingVisual']) .LeadingVisual {
			position: relative;
		}

		&:where([data-notification-indicator='button'])::before,
		&:where([data-notification-indicator='icon'].IconButton)::before,
		&:where([data-notification-indicator='leadingVisual']) .LeadingVisual::before {
			position: absolute;
			display: block;
			width: var(--base-size-8);
			height: var(--base-size-8);
			content: '';
			background-color: var(--fgColor-accent);
			border-radius: var(--borderRadius-full);
			box-shadow: 0 0 0 calc(var(--base-size-4) / 2) var(--bgColor-inset);
		}

		&:where([data-notification-indicator='button'])::before {
			top: calc(var(--base-size-4) / -2);
			right: calc(var(--base-size-4) / -2);
		}

		&:where([data-notification-indicator='icon'].IconButton)::before {
			top: calc(50% - var(--base-size-12));
			right: calc(50% - var(--base-size-12));
		}

		&:where([data-notification-indicator='leadingVisual']) .LeadingVisual::before {
			top: calc(var(--base-size-4) * -1);
			right: calc(var(--base-size-4) * -1);
		}

		&:disabled,
		&[aria-disabled='true']:not([data-loading='true']) {
			cursor: not-allowed;
			box-shadow: none;

			& .Visual,
			& :global([data-component='ButtonCounter']) {
				color: inherit;
			}
		}

		& :global([data-kbd-chord]) {
			transition: 80ms ease-in;
			transition-property: color, background-color, border-color;
		}

		@media (forced-colors: active) {
			/* Primer's has no rule for the dot, whose color the browser then replaces with the page's. */
			&:where([data-notification-indicator='button'])::before,
			&:where([data-notification-indicator='icon'].IconButton)::before,
			&:where([data-notification-indicator='leadingVisual']) .LeadingVisual::before {
				background-color: LinkText;
			}

			&:focus {
				outline: solid 1px transparent;
			}
		}

		/* Visuals */
		& :where(.Visual) {
			display: flex;
			color: var(--fgColor-muted);
			pointer-events: none;
		}

		/* mostly for CounterLabel */
		& :where(.VisualWrap) {
			display: flex;
			pointer-events: none;
		}

		/* IconButton */

		&:where(.IconButton) {
			display: inline-grid;
			width: var(--control-medium-size);
			min-width: unset;
			padding: unset;
			place-content: center;
			flex-shrink: 0;

			&:where([data-size='small']) {
				width: var(--control-small-size);
			}

			&:where([data-size='large']) {
				width: var(--control-large-size);
			}
		}

		/* LinkButton */

		&:where([href]) {
			display: inline-flex;

			&:hover {
				text-decoration: none;
			}
		}

		/* Button layout */

		& :where(.ButtonContent) {
			flex: 1 0 auto;
			display: grid;
			grid-template-areas: 'leadingVisual text trailingVisual';
			grid-template-columns: min-content minmax(0, auto) min-content;
			align-items: center;
			align-content: center;

			& > :not(:last-child) {
				margin-inline-end: var(--base-size-8);
			}

			/* Content alignment */

			&:where([data-align='center']) {
				justify-content: center;
			}

			&:where([data-align='start']) {
				justify-content: flex-start;
			}
		}

		& :where([data-component='leadingVisual']) {
			grid-area: leadingVisual;
		}

		& :where(.Label) {
			line-height: var(--text-body-lineHeight-medium);
			white-space: nowrap;
			grid-area: text;
		}

		& :where([data-component='trailingVisual']) {
			grid-area: trailingVisual;
		}

		& :where([data-component='trailingAction']) {
			margin-inline-end: calc(var(--base-size-4) * -1);
		}

		/* Size */

		&:where([data-size='small']) {
			height: var(--control-small-size);
			padding: 0 var(--control-small-paddingInline-condensed);
			gap: var(--control-small-gap);
			font-size: var(--text-body-size-small);

			& .ButtonContent > :not(:last-child) {
				margin-inline-end: var(--control-small-gap);
			}

			& .Label {
				line-height: var(--text-body-lineHeight-small);
			}
		}

		&:where([data-size='large']) {
			height: var(--control-large-size);
			padding: 0 var(--control-large-paddingInline-spacious);
			gap: var(--control-large-gap);

			& .ButtonContent > :not(:last-child) {
				margin-inline-end: var(--control-large-gap);
			}

			&:has(:global([data-kbd-chord])) {
				padding-inline-end: var(--base-size-8);
			}
		}

		/* Full width */

		&:where([data-block='block']) {
			width: 100%;
		}

		/* Wrap label text */

		&:where([data-label-wrap='true']) {
			min-width: fit-content;
			height: unset;
			min-height: var(--control-medium-size);

			& .ButtonContent {
				flex: 1 1 auto;
				align-self: stretch;
				padding-block: calc(var(--control-medium-paddingBlock) - var(--base-size-2));
			}

			& .Label {
				word-break: break-word;
				white-space: unset;
			}

			&:where([data-size='small']) {
				height: unset;
				min-height: var(--control-small-size);

				& .ButtonContent {
					padding-block: calc(var(--control-small-paddingBlock) - var(--base-size-2));
				}
			}

			&:where([data-size='large']) {
				height: unset;
				min-height: var(--control-large-size);
				padding-inline: var(--control-large-paddingInline-spacious);

				& .ButtonContent {
					padding-block: calc(var(--control-large-paddingBlock) - var(--base-size-2));
				}
			}
		}

		/* Loading */

		/* only hide label if there's no leading/trailing visuals
  * move spinner to label spot if not leading/trailing visuals
  */

		&:where([data-loading='true']) {
			&
				.LoadingSpinner:not(
					[data-component='leadingVisual'],
					[data-component='trailingVisual'],
					[data-component='trailingAction']
				) {
				grid-area: text;
				margin-inline-end: 0 !important;
				place-self: center;

				& + .Label {
					visibility: hidden;
				}
			}
		}

		/* Styles for the spinner element displayed when the Button is in a loading state.
   * Ensures the spinner is centered within its container. */
		.LoadingSpinner {
			display: flex;
			align-items: center;
			justify-content: center;
		}

		/* Default Variant */

		&:where([data-variant='default']) {
			color: var(--button-default-fgColor-rest);
			background-color: var(--button-default-bgColor-rest);
			box-shadow: var(--button-default-shadow-resting);

			&[aria-expanded='true'] {
				background-color: var(--button-default-bgColor-active);
				border-color: var(--button-default-borderColor-active);
			}

			&:hover {
				background-color: var(--button-default-bgColor-hover);
				border-color: var(--button-default-borderColor-hover);
			}

			&:active {
				background-color: var(--button-default-bgColor-active);
				border-color: var(--button-default-borderColor-active);
			}

			&:disabled,
			&[aria-disabled='true']:not([data-loading='true']) {
				color: var(--control-fgColor-disabled);
				background-color: var(--button-default-bgColor-disabled);
				border-color: var(--button-default-borderColor-disabled);
				box-shadow: none;

				& :global([data-kbd-chord]) {
					background: var(--buttonKeybindingHint-default-bgColor-disabled);
					color: var(--buttonKeybindingHint-default-fgColor-disabled);
					border-color: var(--buttonKeybindingHint-default-borderColor-disabled);
				}
			}

			& :global([data-component='ButtonCounter']) {
				background-color: var(--buttonCounter-default-bgColor-rest) !important;
			}

			& :global([data-kbd-chord]) {
				background: var(--buttonKeybindingHint-default-bgColor-rest);
				color: var(--buttonKeybindingHint-default-fgColor-rest);
				border-color: var(--buttonKeybindingHint-default-borderColor-rest);
			}

			&:where(.IconButton) {
				color: var(--fgColor-muted);
			}
		}

		/* Primary variant */

		&:where([data-variant='primary']) {
			color: var(--button-primary-fgColor-rest);
			background-color: var(--button-primary-bgColor-rest);
			border-color: var(--button-primary-borderColor-rest);
			box-shadow: var(--shadow-resting-small);

			&[aria-expanded='true'] {
				background-color: var(--button-primary-bgColor-active);
				box-shadow: var(--button-primary-shadow-selected);
			}

			&:hover {
				background-color: var(--button-primary-bgColor-hover);
				border-color: var(--button-primary-borderColor-hover);
			}

			&:focus-visible {
				outline: 2px solid var(--focus-outline-color, var(--focus-outlineColor));
				outline-offset: -2px;
				box-shadow: inset 0 0 0 3px var(--fgColor-onEmphasis);
			}

			&:active {
				background-color: var(--button-primary-bgColor-active);
				box-shadow: var(--button-primary-shadow-selected);
			}

			&:disabled,
			&[aria-disabled='true']:not([data-loading='true']) {
				color: var(--button-primary-fgColor-disabled);
				background-color: var(--button-primary-bgColor-disabled);
				border-color: var(--button-primary-borderColor-disabled);
				box-shadow: none;

				& :global([data-kbd-chord]) {
					background: var(--buttonKeybindingHint-primary-bgColor-disabled);
					color: var(--buttonKeybindingHint-primary-fgColor-disabled);
					border-color: var(--buttonKeybindingHint-primary-borderColor-disabled);
				}
			}

			& :global([data-component='ButtonCounter']) {
				color: var(--button-primary-fgColor-rest) !important;
				background-color: var(--buttonCounter-primary-bgColor-rest) !important;
			}

			& :global([data-kbd-chord]) {
				background: var(--buttonKeybindingHint-primary-bgColor-rest);
				color: var(--buttonKeybindingHint-primary-fgColor-rest);
				border-color: var(--buttonKeybindingHint-primary-borderColor-rest);
			}

			/* temporarily using the fgColor to match legacy and reduce visual changes- will eventually be iconColor */
			& .Visual {
				color: var(--button-primary-fgColor-rest);
			}
		}

		/* Danger variant */

		&:where([data-variant='danger']) {
			color: var(--button-danger-fgColor-rest);
			background-color: var(--button-danger-bgColor-rest);
			box-shadow: var(--button-default-shadow-resting);

			&[aria-expanded='true'] {
				color: var(--button-danger-fgColor-active);
				background-color: var(--button-danger-bgColor-active);
				border-color: var(--button-danger-borderColor-active);
				box-shadow: var(--button-danger-shadow-selected);

				& .Visual {
					color: var(--button-danger-iconColor-hover);
				}
			}

			&:hover {
				color: var(--button-danger-fgColor-hover);
				background-color: var(--button-danger-bgColor-hover);
				border-color: var(--button-danger-borderColor-hover);
				box-shadow: var(--shadow-resting-small);

				& :global([data-component='ButtonCounter']) {
					color: var(--buttonCounter-danger-fgColor-hover) !important;
					background-color: var(--buttonCounter-danger-bgColor-hover) !important;
				}

				& :global([data-kbd-chord]) {
					background: var(--buttonKeybindingHint-danger-bgColor-hover);
					color: var(--buttonKeybindingHint-danger-fgColor-hover);
					border-color: var(--buttonKeybindingHint-danger-borderColor-hover);
					transition: 80ms ease-out;
				}

				& .Visual {
					color: var(--button-danger-iconColor-hover);
				}
			}

			&:active {
				color: var(--button-danger-fgColor-active);
				background-color: var(--button-danger-bgColor-active);
				border-color: var(--button-danger-borderColor-active);
				box-shadow: var(--button-danger-shadow-selected);

				& :global([data-component='ButtonCounter']) {
					color: var(--buttonCounter-danger-fgColor-hover) !important;
					background-color: var(--buttonCounter-danger-bgColor-hover) !important;
				}

				& :global([data-kbd-chord]) {
					background: var(--buttonKeybindingHint-danger-bgColor-active);
					color: var(--buttonKeybindingHint-danger-fgColor-active);
					border-color: var(--buttonKeybindingHint-danger-borderColor-active);
					transition: 80ms ease-out;
				}

				& .Visual {
					color: var(--button-danger-iconColor-hover);
				}
			}

			&:disabled,
			&[aria-disabled='true']:not([data-loading='true']) {
				color: var(--button-danger-fgColor-disabled);
				background-color: var(--button-danger-bgColor-disabled);
				border-color: var(--button-default-borderColor-disabled);
				box-shadow: none;

				& :global([data-component='ButtonCounter']) {
					color: var(--buttonCounter-danger-fgColor-disabled) !important;
					background-color: var(--buttonCounter-danger-bgColor-disabled) !important;
				}

				& :global([data-kbd-chord]) {
					background: var(--buttonKeybindingHint-danger-bgColor-disabled);
					color: var(--buttonKeybindingHint-danger-fgColor-disabled);
					border-color: var(--buttonKeybindingHint-danger-borderColor-disabled);
				}
			}

			& :global([data-component='ButtonCounter']) {
				color: var(--buttonCounter-danger-fgColor-rest) !important;
				background-color: var(--buttonCounter-danger-bgColor-rest) !important;
			}

			& :global([data-kbd-chord]) {
				background: var(--buttonKeybindingHint-danger-bgColor-rest);
				color: var(--buttonKeybindingHint-danger-fgColor-rest);
				border-color: var(--buttonKeybindingHint-danger-borderColor-rest);
			}

			& .Visual {
				color: var(--button-danger-iconColor-rest);
			}
		}

		/* Invisible variant */

		&:where([data-variant='invisible']) {
			color: var(--button-default-fgColor-rest);
			border-color: var(--button-invisible-borderColor-rest);
			box-shadow: none;

			&[aria-expanded='true'] {
				background-color: var(--button-invisible-bgColor-active);
			}

			&:hover {
				background-color: var(--button-invisible-bgColor-hover);
				border-color: var(--button-invisible-borderColor-hover);

				& .Visual {
					color: var(--button-invisible-iconColor-hover);
				}

				& :global([data-kbd-chord]) {
					background: var(--buttonKeybindingHint-invisible-bgColor-hover);
					transition: 80ms ease-out;
				}
			}

			&:active {
				background-color: var(--button-invisible-bgColor-active);

				& .Visual {
					color: var(--button-invisible-iconColor-hover);
				}

				& :global([data-kbd-chord]) {
					background: var(--buttonKeybindingHint-invisible-bgColor-active);
					transition: 80ms ease-out;
				}
			}

			&:disabled,
			&[aria-disabled='true']:not([data-loading='true']) {
				color: var(--button-invisible-fgColor-disabled);
				background-color: var(--button-invisible-bgColor-disabled);
				border-color: var(--button-invisible-borderColor-disabled);
				box-shadow: none;

				& :global([data-kbd-chord]) {
					background: var(--buttonKeybindingHint-invisible-bgColor-disabled);
					color: var(--buttonKeybindingHint-invisible-fgColor-disabled);
					border-color: var(--buttonKeybindingHint-invisible-borderColor-disabled);
				}
			}

			& .Visual {
				color: var(--button-invisible-iconColor-rest);
			}

			& :global([data-component='ButtonCounter']) {
				background-color: var(--buttonCounter-invisible-bgColor-rest) !important;
			}

			& :global([data-kbd-chord]) {
				background: var(--buttonKeybindingHint-invisible-bgColor-rest);
				color: var(--buttonKeybindingHint-invisible-fgColor-rest);
				border-color: var(--buttonKeybindingHint-invisible-borderColor-rest);
			}

			&:where(.IconButton) {
				color: var(--button-invisible-iconColor-rest);
			}
		}

		/* Link variant */

		&:where([data-variant='link']) {
			display: inline-flex;
			min-width: fit-content;
			height: unset;
			padding: 0;
			font-size: inherit;
			color: var(--fgColor-link);
			text-align: start;
			border: unset;
			border-radius: 0;

			&:where([data-no-visuals]:hover:not(:disabled, [aria-disabled='true'], [data-inactive])) {
				text-decoration: underline;
			}

			&:where(:not([data-no-visuals]):hover:not(:disabled, [aria-disabled='true'], [data-inactive]))
				.Label {
				text-decoration: underline;
			}

			&:focus-visible,
			&:focus {
				outline-offset: 2px;
			}

			&:disabled,
			&[aria-disabled='true']:not([data-loading='true']) {
				color: var(--control-fgColor-disabled);
				background-color: transparent;
				border-color: transparent;
			}

			& .Label {
				white-space: unset;
			}

			&:not([data-no-visuals]) .Label {
				text-underline-offset: 0.125rem;
			}

			&:where([data-inactive]) {
				color: var(--button-inactive-fgColor);
				background: transparent !important;
			}

			& .Visual {
				color: var(--fgColor-link);
			}
		}

		:global([data-a11y-link-underlines='true']) &:where([data-variant='link']) {
			&[data-no-visuals] {
				text-decoration: underline;

				&:where(:hover:not(:disabled, [aria-disabled='true'], [data-inactive])) {
					text-decoration: none;
				}
			}

			&:not([data-no-visuals]) {
				& .Label {
					text-decoration: underline;
				}

				&:where(:hover:not(:disabled, [aria-disabled='true'], [data-inactive])) .Label {
					text-decoration: none;
				}
			}
		}

		:global([data-a11y-link-underlines='false']) &:where([data-variant='link']) {
			&[data-no-visuals] {
				text-decoration: none;
				background-image: none;

				&:where(:hover:not(:disabled, [aria-disabled='true'], [data-inactive])) {
					text-decoration: underline;
				}
			}

			&:not([data-no-visuals]) {
				background-image: none;

				& .Label {
					text-decoration: none;
				}

				&:where(:hover:not(:disabled, [aria-disabled='true'], [data-inactive])) .Label {
					text-decoration: underline;
				}
			}
		}

		/* Inactive */

		&:where([data-inactive]),
		&:where([data-inactive]:not(:disabled)):hover,
		&:where([data-inactive]:not(:disabled)):active {
			color: var(--button-inactive-fgColor);
			cursor: auto;
			background-color: var(--button-inactive-bgColor);
			border-color: var(--button-inactive-bgColor);
			box-shadow: none;

			& .Visual,
			& :global([data-component='ButtonCounter']) {
				color: inherit !important;
			}

			& :global([data-kbd-chord]) {
				background: var(--buttonKeybindingHint-inactive-bgColor);
				color: var(--buttonKeybindingHint-inactive-fgColor);
				border-color: var(--buttonKeybindingHint-inactive-borderColor);
			}
		}

		/* Icon-only + Counter */

		&:where([data-icon-only-counter]) {
			padding-inline: var(--control-medium-paddingInline-condensed);

			&:where([data-size='small']) {
				padding-inline: var(--control-xsmall-paddingInline-condensed);
			}

			&:where([data-size='large']) {
				padding-inline: var(--control-large-paddingInline-normal);
			}
		}
	}

	.ConditionalWrapper {
		display: block;
	}

	.ConditionalWrapperLink {
		display: inline-flex;
	}
</style>
