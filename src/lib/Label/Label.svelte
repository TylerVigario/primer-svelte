<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/Label/Label.tsx
	and Label.module.css, in github.com/primer/react, with the focusOutline mixin from
	packages/postcss-preset-primer/src/mixins/focusOutline.css written out where it is used.

	It leaves out:
	- a component as `as`. Svelte draws an element by its name.
	- a ref to the element drawn.

	It departs from Primer only in that its class is Label, where Primer's CSS modules give it a
	hashed name, and Svelte adds its scoping class.
-->
<!--
	@component
	A word or two saying what state something is in, in one of Primer's colours. Drawn as a button,
	it can be pressed.
-->
<script lang="ts">
	import type { LabelProps } from './types.js';

	let {
		as = 'span',
		size = 'small',
		variant = 'default',
		class: className,
		type,
		children,
		...rest
	}: LabelProps = $props();
</script>

<svelte:element
	this={as}
	class={[className, 'Label']}
	data-size={size}
	data-variant={variant}
	type={as === 'button' ? (type ?? 'button') : type}
	{...rest}
	data-component="Label"
>
	{@render children?.()}
</svelte:element>

<style>
	:where(.Label) {
		display: inline-flex;
		font-size: var(--text-body-size-small);
		font-weight: var(--base-text-weight-medium);
		line-height: 1;
		color: var(--fgColor-default);
		white-space: nowrap;
		background-color: transparent;
		border-style: solid;
		border-width: var(--borderWidth-thin);
		border-radius: var(--borderRadius-full);
		align-items: center;

		&:where(button) {
			appearance: none;
			font-family: inherit;
			cursor: pointer;

			&:hover {
				background-color: var(--button-invisible-bgColor-hover);
			}

			&:active {
				background-color: var(--button-invisible-bgColor-active);
			}

			&:focus-visible {
				outline: 2px solid var(--focus-outline-color, var(--focus-outlineColor));
				outline-offset: -2px;
				box-shadow: none;
			}

			&:where(:disabled, [aria-disabled='true']) {
				color: var(--button-invisible-fgColor-disabled);
				cursor: not-allowed;

				&:hover,
				&:active {
					background-color: transparent;
				}
			}
		}

		&:where([data-size='small']) {
			height: var(--base-size-20);
			padding: 0 var(--base-size-6);
		}

		&:where([data-size='large']) {
			height: var(--base-size-24);
			padding: 0 var(--base-size-8);
		}

		&:where([data-variant='default']) {
			border-color: var(--borderColor-default);
		}

		&:where([data-variant='primary']) {
			border-color: var(--fgColor-default);
		}

		&:where([data-variant='secondary']) {
			color: var(--fgColor-muted);
			border-color: var(--borderColor-muted);
		}

		&:where([data-variant='accent']) {
			color: var(--fgColor-accent);
			border-color: var(--bgColor-accent-emphasis);
		}

		&:where([data-variant='success']) {
			color: var(--fgColor-success);
			border-color: var(--bgColor-success-emphasis);
		}

		&:where([data-variant='attention']) {
			color: var(--fgColor-attention);
			border-color: var(--bgColor-attention-emphasis);
		}

		&:where([data-variant='severe']) {
			color: var(--fgColor-severe);
			border-color: var(--bgColor-severe-emphasis);
		}

		&:where([data-variant='danger']) {
			color: var(--fgColor-danger);
			border-color: var(--borderColor-danger-emphasis);
		}

		&:where([data-variant='done']) {
			color: var(--fgColor-done);
			border-color: var(--bgColor-done-emphasis);
		}

		&:where([data-variant='sponsors']) {
			color: var(--fgColor-sponsors);
			border-color: var(--bgColor-sponsors-emphasis);
		}
	}
</style>
