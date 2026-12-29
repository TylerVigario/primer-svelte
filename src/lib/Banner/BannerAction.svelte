<!--
	What Banner.PrimaryAction and Banner.SecondaryAction both are: see BannerPrimaryAction.svelte.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import { createAttachmentKey } from 'svelte/attachments';
	import { on } from 'svelte/events';
	import Button from '../Button/Button.svelte';
	import type { ButtonProps } from '../Button/types.js';
	import {
		BannerActions,
		getBannerActionGroupContext,
		type BannerActionPart
	} from './BannerContext.svelte.js';

	interface Props extends Omit<ButtonProps, 'as' | 'ref'> {
		part: BannerActionPart;
		as?: string;
		ref?: HTMLElement | null;
	}

	let { part, as, id, class: className, ref = $bindable(), ...rest }: Props = $props();

	const { name, actions } = getBannerActionGroupContext() ?? {
		name: 'trailing',
		actions: new BannerActions()
	};
	const isShown = $derived(actions.shown === name);

	/** Has the ref, the id and the focus go to the button that is shown, of the two that there are. */
	function follow(drawn: HTMLElement) {
		const own = untrack(() => part);

		function settle() {
			const isVisible = drawn.checkVisibility();
			const current = actions.refs[own];
			if (current !== drawn && (isVisible || !current)) {
				actions.refs[own] = drawn;
				ref = drawn;
			}
			if (isVisible) {
				actions.shown = name;
				if (actions.focused === own && hasLostFocus(drawn)) drawn.focus();
			} else if (!drawn.closest('.BannerActions')?.checkVisibility()) {
				// The Banner is out of sight, and shouldn't take the focus when it is back.
				actions.focused = undefined;
			}
		}

		untrack(settle);
		// Its size changes as it comes into sight, and as it goes.
		const sizes = new ResizeObserver(settle);
		sizes.observe(drawn);
		const offFocusIn = on(drawn, 'focusin', () => (actions.focused = own));
		const offFocusOut = on(drawn, 'focusout', ({ relatedTarget }) => {
			// The browser takes it from what has gone out of sight, and gives it to nothing.
			if (relatedTarget || drawn.checkVisibility()) actions.focused = undefined;
		});

		return () => {
			sizes.disconnect();
			offFocusIn();
			offFocusOut();
			if (actions.refs[own] !== drawn) return;
			actions.refs[own] = undefined;
			if (actions.focused === own) actions.focused = undefined;
			ref = null;
		};
	}

	/** Some browsers leave the focus on what has gone out of sight, and some give it to the page. */
	function hasLostFocus({ ownerDocument: { activeElement, body } }: HTMLElement) {
		return !activeElement || activeElement === body || !activeElement.checkVisibility();
	}

	const attached = { [createAttachmentKey()]: follow };
</script>

<Button
	data-component="Banner.{part}"
	class={['BannerPrimaryAction', className]}
	{...rest as ButtonProps}
	as={as as 'button' | undefined}
	id={isShown ? id : undefined}
	{...attached}
/>
