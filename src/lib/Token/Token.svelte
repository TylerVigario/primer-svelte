<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Token.tsx, TokenBase.tsx,
	_RemoveTokenButton.tsx, _TokenTextContainer.tsx, constants.ts, utils.ts and their CSS modules, in
	packages/react/src/Token, in github.com/primer/react. The four components are one here, as only
	IssueLabelToken shares them.

	It leaves out IssueLabelToken, which Primer has deprecated.

	It departs from Primer only in that:
	- the remove button of a link or a button can be reached with the keyboard, and is named for the
	  token. Primer's is so after 38.50.0, in its pull request 9148.
	- a link or a button that has a remove button is given its own attributes, such as target, type
	  and aria-label. Primer's gives them to the span around it, so target="_blank" opens in the same
	  tab, and type="button" submits a form.
	- a disabled token can't be removed, and has no remove button, as Primer's TextInputWithTokens
	  has it. Primer's disabled button has its remove button inside it, which HTML doesn't allow, and
	  which does nothing when clicked.
	- a token that can be clicked is drawn as such while hovered. Primer's stylesheet asks for an
	  attribute that its component doesn't set.
	- its spaces, and the place of its remove button, follow the text's direction. In right-to-left
	  text, Primer's remove button touches the text.
	- in forced colors, such as a Windows contrast theme, a selected token has the system's colors for
	  what is selected. Primer's looks like the other tokens there.
	- its leading visual is a snippet, where Primer's is a component.
	- its leading visual is in a span. Primer's is in a div, which ends the paragraph a token is in.
	- its text isn't in a text attribute too, which HTML doesn't have.
	- the width of its border, and the offset of its remove button, are set by the stylesheet below,
	  not by style attributes, which a Content Security Policy may refuse.
	- its ref is a bindable prop, where React forwards a ref.
	- its classes are TokenBase, Token and so on, where Primer's CSS modules give them hashed names,
	  and Svelte adds its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	A small tag for something chosen or filtered by, as text, a link or a button, which the user can
	remove when it has an `onRemove`.
-->
<script module lang="ts">
	import type { HTMLAttributes, SvelteHTMLElements } from 'svelte/elements';

	// The attributes that do nothing on the span around a link or a button, for being theirs alone or
	// about what has the focus.
	const forTarget =
		/^(aria-(?!hidden$).+|command(for)?|download|form.*|hreflang|media|name|onblur|onfocus|ping|popovertarget.*|referrerpolicy|rel|role|tabindex|target|type|value)$/;

	// Kept out of the markup, where Svelte would trim the space it starts with.
	const removeHint = ' (press backspace or delete to remove)';

	const isTokenInteractive = (
		as: string,
		{
			onclick,
			onfocus,
			tabindex
		}: Pick<HTMLAttributes<HTMLElement>, 'onclick' | 'onfocus' | 'tabindex'>
	) => Boolean(onfocus || onclick || (tabindex ?? -1) > -1 || as !== 'span');
</script>

<script lang="ts" generics="As extends keyof SvelteHTMLElements = 'span'">
	import VisuallyHidden from '../_VisuallyHidden.svelte';
	import XIcon from '../octicons/__generated__/XIcon.svelte';
	import type { TokenProps } from './types.js';

	let {
		as,
		onRemove,
		id,
		leadingVisual,
		text,
		size = 'medium',
		hideRemoveButton,
		isSelected,
		disabled,
		class: className,
		ref = $bindable(),
		...others
	}: TokenProps<As> = $props();

	// Inside Token, the attributes of the element it draws are any element's, whose are of any type.
	const { href, onclick, onkeydown, ...rest } = $derived(
		others as HTMLAttributes<HTMLElement> & { href?: string | null }
	);

	// Typed as any element's name, so that the element takes the attributes of any.
	const tag = $derived((as ?? 'span') as keyof HTMLElementTagNameMap);
	const interactive = $derived(!disabled && isTokenInteractive(tag, { ...rest, onclick }));

	const removable = $derived(Boolean(onRemove) && !disabled);
	const hasRemoveButton = $derived(removable && !hideRemoveButton);
	const hasMultipleActionTargets = $derived(interactive && hasRemoveButton);

	// A button can't hold another, nor a link a button, so one with a remove button is beside it, in a
	// span.
	const inSpan = $derived(hasMultipleActionTargets && tag !== 'span');
	const root = $derived(inSpan ? 'span' : tag);

	const attributes = $derived.by(() => {
		// Svelte would write disabled="true" on what isn't a button.
		const outer: Record<string, unknown> = {
			disabled: disabled && tag !== 'button' ? '' : disabled,
			...rest
		};
		const inner: Record<string, unknown> = {};
		for (const name of inSpan ? Object.keys(outer) : []) {
			if (!forTarget.test(name)) continue;
			inner[name] = outer[name];
			delete outer[name];
		}
		Object.assign(hasMultipleActionTargets ? inner : outer, { href, onclick });
		return { outer, inner };
	});

	const removeLabel = $derived(
		inSpan && typeof text === 'string' ? `Remove ${text}` : 'Remove token'
	);
	const removeIconSize = $derived(size === 'small' || size === 'medium' ? 12 : 16);

	function handleKeydown(event: KeyboardEvent & { currentTarget: EventTarget & HTMLElement }) {
		onkeydown?.(event);
		if ((event.key === 'Backspace' || event.key === 'Delete') && removable) onRemove?.();
	}

	function handleRemoveClick(event: MouseEvent) {
		event.stopPropagation();
		onRemove?.();
	}
</script>

<!-- No whitespace between the text and what follows it, which Svelte would keep as a space. -->
<!-- prettier-ignore -->
<svelte:element
	this={root}
	bind:this={() => ref, (drawn) => (ref = drawn as typeof ref)}
	onkeydown={handleKeydown}
	data-interactive={interactive}
	data-cursor-is-interactive={!disabled && isTokenInteractive(root, attributes.outer)}
	data-size={size}
	id={id?.toString()}
	data-is-selected={isSelected}
	data-is-remove-btn={hasRemoveButton}
	{...attributes.outer}
	class={['TokenBase', className, 'Token']}
>
	{#if leadingVisual && size !== 'small'}
		<span class={['LeadingVisualContainer', { LargeLeadingVisual: size !== 'medium' }]}>{@render leadingVisual()}</span>
	{/if}
	<svelte:element this={hasMultipleActionTargets ? tag : 'span'} {...attributes.inner} class="TokenTextContainer">{#if typeof text === 'string'}{text}{:else}{@render text()}{/if}{#if removable}<VisuallyHidden>{removeHint}</VisuallyHidden>{/if}</svelte:element>
	{#if hasMultipleActionTargets && !inSpan}
		<!-- Hidden from the keyboard and screen readers, which remove the token with Backspace. -->
		<span onclick={handleRemoveClick} aria-hidden="true" tabindex="-1" data-size={size} class="TokenButton"><XIcon size={removeIconSize} /></span>
	{:else if hasRemoveButton}
		<button onclick={handleRemoveClick} aria-hidden="false" aria-label={removeLabel} data-size={size} class="TokenButton" type="button"><XIcon size={removeIconSize} /></button>
	{/if}
</svelte:element>

<style>
	.TokenBase {
		position: relative;
		display: inline-flex;
		font-family: inherit;
		font-weight: var(--base-text-weight-semibold);
		text-decoration: none;
		white-space: nowrap;
		border-radius: var(--borderRadius-full);
		align-items: center;
		line-height: 1;
	}

	.TokenBase:where([data-cursor-is-interactive='true']) {
		cursor: pointer;
	}

	.TokenBase:where([data-cursor-is-interactive='false']) {
		cursor: auto;
	}

	.TokenBase:where([data-size='small']) {
		width: auto;
		height: var(--base-size-16);
		padding-right: var(--base-size-4);
		padding-left: var(--base-size-4);
		font-size: var(--text-body-size-small);
	}

	.TokenBase:where([data-size='medium']) {
		width: auto;
		height: var(--base-size-20);
		padding-right: var(--base-size-6);
		padding-left: var(--base-size-6);
		font-size: var(--text-body-size-small);
	}

	.TokenBase[data-size='large'] {
		width: auto;
		height: var(--base-size-24);
		padding-right: var(--base-size-8);
		padding-left: var(--base-size-8);
		font-size: var(--text-body-size-medium);
	}

	.TokenBase[data-size='xlarge'] {
		width: auto;
		height: var(--base-size-32);
		padding-top: 0;
		padding-right: var(--base-size-12);
		padding-bottom: 0;
		padding-left: var(--base-size-12);
		font-size: var(--text-body-size-medium);
	}

	.TokenTextContainer {
		width: auto;
		min-width: 0;
		padding: 0;
		margin: 0;
		overflow: hidden;
		font: inherit;
		line-height: var(--base-text-lineHeight-normal);

		/* reset anchor styles */
		color: currentColor;
		text-decoration: none;
		text-overflow: ellipsis;
		white-space: nowrap;

		/* reset button styles, make the cursor a pointer, and add line-height */
		background: transparent;
		border: none;
		flex-grow: 1;
		-webkit-font-smoothing: inherit;
		-moz-osx-font-smoothing: inherit;
		appearance: none;
	}

	/*
	 * Position pseudo-element above text content, but below the remove button. This ensures the <a> or
	 * <button> receives the click no matter where on the token the user clicks.
	 */
	.TokenTextContainer:is(a, button) {
		cursor: pointer;
	}

	.TokenTextContainer:is(a, button)::after {
		position: absolute;
		top: 0;
		right: 0;
		bottom: 0;
		left: 0;
		content: '';
	}

	.TokenButton {
		/* Over the token's border, which Primer's is moved to by a transform, always to the right. */
		position: relative;
		top: -1px;
		inset-inline-start: 1px;
		display: inline-flex;
		padding: 0;
		margin-inline-start: var(--base-size-4);
		font-family: inherit;
		color: currentColor;
		text-decoration: none;
		cursor: pointer;
		-webkit-user-select: none;
		user-select: none;
		background-color: transparent;
		border: 0;
		border-radius: var(--borderRadius-full);
		justify-content: center;
		align-items: center;
		appearance: none;
		align-self: baseline;
	}

	.TokenButton[data-size='small'] {
		width: var(--base-size-16);
		height: var(--base-size-16);
	}

	.TokenButton[data-size='medium'] {
		width: var(--base-size-20);
		height: var(--base-size-20);
	}

	.TokenButton[data-size='large'] {
		width: var(--base-size-24);
		height: var(--base-size-24);
		margin-inline-start: var(--base-size-6);
	}

	.TokenButton[data-size='xlarge'] {
		width: var(--base-size-32);
		height: var(--base-size-32);
		margin-inline-start: var(--base-size-6);
	}

	.TokenButton:hover,
	.TokenButton:focus {
		background-color: var(--control-transparent-bgColor-hover);
	}

	.TokenButton:active {
		background-color: var(--control-transparent-bgColor-active);
	}

	.Token {
		max-width: 100%;
		color: var(--fgColor-muted);
		background-color: var(--bgColor-neutral-muted);
		border-color: var(--borderColor-muted);
		border-style: solid;
		border-width: 1px;
	}

	.Token:where([data-interactive='true']):hover {
		color: var(--fgColor-default);
		background-color: var(--bgColor-neutral-muted);
		box-shadow: var(--shadow-resting-medium);
	}

	.Token:where([data-is-selected='true']) {
		color: var(--fgColor-default);
		border-style: solid;
		border-color: var(--borderColor-emphasis);
	}

	.Token[data-is-remove-btn='true'] {
		padding-inline-end: 0;
	}

	.LeadingVisualContainer {
		margin-inline-end: var(--base-size-4);
		line-height: 0;
		flex-shrink: 0;
	}

	.LargeLeadingVisual {
		margin-inline-end: var(--base-size-6);
	}

	/*
	 * Primer's has no such rule. Forced colors replace the colors above. Left to adjust, the browser
	 * would also paint a backplate behind the text, over the background.
	 */
	@media (forced-colors: active) {
		.Token[data-is-selected='true'] {
			color: HighlightText;
			background-color: Highlight;
			border-color: Highlight;
			forced-color-adjust: none;
		}
	}
</style>
