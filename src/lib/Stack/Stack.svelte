<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/Stack/Stack.tsx
	and Stack.module.css, in github.com/primer/react, with the viewport ranges from
	@primer/primitives' functional/size/viewport.css written out where they are used, as Primer's
	build writes them.

	It leaves out a component as `as`. Svelte draws an element by its name.

	It departs from Primer only in that its ref is a bindable prop, where React forwards a ref, and
	its class is Stack, where Primer's CSS modules give it a hashed name, and Svelte adds its scoping
	class, which makes each rule one class more specific.
-->
<!--
	@component
	Lays out what it holds in a row or a column, with Primer's gaps and padding, which can change
	with the width of the viewport.
-->
<script lang="ts" generics="As extends keyof HTMLElementTagNameMap = 'div'">
	import { getResponsiveAttributes } from '../internal/utils/getResponsiveAttributes.js';
	import type { StackProps } from './types.js';

	let {
		as,
		children,
		align = 'stretch',
		direction = 'vertical',
		gap,
		justify = 'start',
		padding = 'none',
		paddingBlock,
		paddingInline,
		wrap = 'nowrap',
		class: className,
		ref = $bindable(),
		...rest
	}: StackProps<As> = $props();

	// Typed as any element's name, so that the element takes the attributes of any.
	const tag: keyof HTMLElementTagNameMap = $derived(as ?? 'div');
</script>

<svelte:element
	this={tag}
	bind:this={() => ref, (drawn) => (ref = drawn as typeof ref)}
	{...rest}
	data-component="Stack"
	class={[className, 'Stack']}
	{...getResponsiveAttributes('gap', gap)}
	{...getResponsiveAttributes('direction', direction)}
	{...getResponsiveAttributes('align', align)}
	{...getResponsiveAttributes('wrap', wrap)}
	{...getResponsiveAttributes('justify', justify)}
	{...getResponsiveAttributes('padding', padding)}
	{...getResponsiveAttributes('padding-block', paddingBlock)}
	{...getResponsiveAttributes('padding-inline', paddingInline)}
>
	{@render children?.()}
</svelte:element>

<style>
	.Stack {
		display: flex;
		flex-flow: column;
		align-items: stretch;
		align-content: flex-start;
		gap: var(--stack-gap, var(--stack-gap-normal));

		&[data-padding='none'],
		&[data-padding-narrow='none'] {
			padding-block: 0;
			padding-inline: 0;
		}

		&[data-padding='tight'],
		&[data-padding-narrow='tight'] {
			padding-block: var(--base-size-4);
			padding-inline: var(--base-size-4);
		}

		&[data-padding='condensed'],
		&[data-padding-narrow='condensed'] {
			padding-block: var(--stack-padding-condensed);
			padding-inline: var(--stack-padding-condensed);
		}

		&[data-padding='cozy'],
		&[data-padding-narrow='cozy'] {
			padding-block: var(--base-size-12);
			padding-inline: var(--base-size-12);
		}

		&[data-padding='normal'],
		&[data-padding-narrow='normal'] {
			padding-block: var(--stack-padding-normal);
			padding-inline: var(--stack-padding-normal);
		}

		&[data-padding='spacious'],
		&[data-padding-narrow='spacious'] {
			padding-block: var(--stack-padding-spacious);
			padding-inline: var(--stack-padding-spacious);
		}

		&[data-direction='horizontal'],
		&[data-direction-narrow='horizontal'] {
			flex-flow: row;
		}

		&[data-direction='vertical'],
		&[data-direction-narrow='vertical'] {
			flex-flow: column;
		}

		&[data-gap='none'],
		&[data-gap-narrow='none'] {
			--stack-gap: 0;
		}

		&[data-gap='tight'],
		&[data-gap-narrow='tight'] {
			--stack-gap: var(--base-size-4);
		}

		&[data-gap='condensed'],
		&[data-gap-narrow='condensed'] {
			--stack-gap: var(--stack-gap-condensed);
		}

		&[data-gap='cozy'],
		&[data-gap-narrow='cozy'] {
			--stack-gap: var(--base-size-12);
		}

		&[data-gap='normal'],
		&[data-gap-narrow='normal'] {
			--stack-gap: var(--stack-gap-normal);
		}

		&[data-gap='spacious'],
		&[data-gap-narrow='spacious'] {
			--stack-gap: var(--stack-gap-spacious);
		}

		&[data-align='start'],
		&[data-align-narrow='start'] {
			align-items: flex-start;
		}

		&[data-align='center'],
		&[data-align-narrow='center'] {
			align-items: center;
		}

		&[data-align='end'],
		&[data-align-narrow='end'] {
			align-items: flex-end;
		}

		&[data-align='baseline'],
		&[data-align-narrow='baseline'] {
			align-items: baseline;
		}

		&[data-justify='start'],
		&[data-justify-narrow='start'] {
			justify-content: flex-start;
		}

		&[data-justify='center'],
		&[data-justify-narrow='center'] {
			justify-content: center;
		}

		&[data-justify='end'],
		&[data-justify-narrow='end'] {
			justify-content: flex-end;
		}

		&[data-justify='space-between'],
		&[data-justify-narrow='space-between'] {
			justify-content: space-between;
		}

		&[data-justify='space-evenly'],
		&[data-justify-narrow='space-evenly'] {
			justify-content: space-evenly;
		}

		&[data-wrap='wrap'],
		&[data-wrap-narrow='wrap'] {
			flex-wrap: wrap;
		}

		&[data-wrap='balance'],
		&[data-wrap-narrow='balance'] {
			flex-wrap: wrap;
			flex-wrap: balance;
		}

		&[data-wrap='nowrap'],
		&[data-wrap-narrow='nowrap'] {
			flex-wrap: nowrap;
		}

		&[data-padding-block='none'],
		&[data-padding-block-narrow='none'] {
			padding-block: 0;
		}

		&[data-padding-block='tight'],
		&[data-padding-block-narrow='tight'] {
			padding-block: var(--base-size-4);
		}

		&[data-padding-block='condensed'],
		&[data-padding-block-narrow='condensed'] {
			padding-block: var(--stack-padding-condensed);
		}

		&[data-padding-block='cozy'],
		&[data-padding-block-narrow='cozy'] {
			padding-block: var(--base-size-12);
		}

		&[data-padding-block='normal'],
		&[data-padding-block-narrow='normal'] {
			padding-block: var(--stack-padding-normal);
		}

		&[data-padding-block='spacious'],
		&[data-padding-block-narrow='spacious'] {
			padding-block: var(--stack-padding-spacious);
		}

		&[data-padding-inline='none'],
		&[data-padding-inline-narrow='none'] {
			padding-inline: 0;
		}

		&[data-padding-inline='tight'],
		&[data-padding-inline-narrow='tight'] {
			padding-inline: var(--base-size-4);
		}

		&[data-padding-inline='condensed'],
		&[data-padding-inline-narrow='condensed'] {
			padding-inline: var(--stack-padding-condensed);
		}

		&[data-padding-inline='cozy'],
		&[data-padding-inline-narrow='cozy'] {
			padding-inline: var(--base-size-12);
		}

		&[data-padding-inline='normal'],
		&[data-padding-inline-narrow='normal'] {
			padding-inline: var(--stack-padding-normal);
		}

		&[data-padding-inline='spacious'],
		&[data-padding-inline-narrow='spacious'] {
			padding-inline: var(--stack-padding-spacious);
		}

		@media (min-width: 48rem) {
			&[data-padding-regular='none'] {
				padding-block: 0;
				padding-inline: 0;
			}

			&[data-padding-regular='tight'] {
				padding-block: var(--base-size-4);
				padding-inline: var(--base-size-4);
			}

			&[data-padding-regular='condensed'] {
				padding-block: var(--stack-padding-condensed);
				padding-inline: var(--stack-padding-condensed);
			}

			&[data-padding-regular='cozy'] {
				padding-block: var(--base-size-12);
				padding-inline: var(--base-size-12);
			}

			&[data-padding-regular='normal'] {
				padding-block: var(--stack-padding-normal);
				padding-inline: var(--stack-padding-normal);
			}

			&[data-padding-regular='spacious'] {
				padding-block: var(--stack-padding-spacious);
				padding-inline: var(--stack-padding-spacious);
			}

			&[data-direction-regular='horizontal'] {
				flex-flow: row;
			}

			&[data-direction-regular='vertical'] {
				flex-flow: column;
			}

			&[data-gap-regular='none'] {
				--stack-gap: 0;
			}

			&[data-gap-regular='tight'] {
				--stack-gap: var(--base-size-4);
			}

			&[data-gap-regular='condensed'] {
				--stack-gap: var(--stack-gap-condensed);
			}

			&[data-gap-regular='cozy'] {
				--stack-gap: var(--base-size-12);
			}

			&[data-gap-regular='normal'] {
				--stack-gap: var(--stack-gap-normal);
			}

			&[data-gap-regular='spacious'] {
				--stack-gap: var(--stack-gap-spacious);
			}

			&[data-align-regular='start'] {
				align-items: flex-start;
			}

			&[data-align-regular='center'] {
				align-items: center;
			}

			&[data-align-regular='end'] {
				align-items: flex-end;
			}

			&[data-align-regular='baseline'] {
				align-items: baseline;
			}

			&[data-justify-regular='start'] {
				justify-content: flex-start;
			}

			&[data-justify-regular='center'] {
				justify-content: center;
			}

			&[data-justify-regular='end'] {
				justify-content: flex-end;
			}

			&[data-justify-regular='space-between'] {
				justify-content: space-between;
			}

			&[data-justify-regular='space-evenly'] {
				justify-content: space-evenly;
			}

			&[data-wrap-regular='wrap'] {
				flex-wrap: wrap;
			}

			&[data-wrap-regular='balance'] {
				flex-wrap: wrap;
				flex-wrap: balance;
			}

			&[data-wrap-regular='nowrap'] {
				flex-wrap: nowrap;
			}

			&[data-padding-block-regular='none'] {
				padding-block: 0;
			}

			&[data-padding-block-regular='tight'] {
				padding-block: var(--base-size-4);
			}

			&[data-padding-block-regular='condensed'] {
				padding-block: var(--stack-padding-condensed);
			}

			&[data-padding-block-regular='cozy'] {
				padding-block: var(--base-size-12);
			}

			&[data-padding-block-regular='normal'] {
				padding-block: var(--stack-padding-normal);
			}

			&[data-padding-block-regular='spacious'] {
				padding-block: var(--stack-padding-spacious);
			}

			&[data-padding-inline-regular='none'] {
				padding-inline: 0;
			}

			&[data-padding-inline-regular='tight'] {
				padding-inline: var(--base-size-4);
			}

			&[data-padding-inline-regular='condensed'] {
				padding-inline: var(--stack-padding-condensed);
			}

			&[data-padding-inline-regular='cozy'] {
				padding-inline: var(--base-size-12);
			}

			&[data-padding-inline-regular='normal'] {
				padding-inline: var(--stack-padding-normal);
			}

			&[data-padding-inline-regular='spacious'] {
				padding-inline: var(--stack-padding-spacious);
			}
		}

		@media (min-width: 87.5rem) {
			&[data-padding-wide='none'] {
				padding-block: 0;
				padding-inline: 0;
			}

			&[data-padding-wide='tight'] {
				padding-block: var(--base-size-4);
				padding-inline: var(--base-size-4);
			}

			&[data-padding-wide='condensed'] {
				padding-block: var(--stack-padding-condensed);
				padding-inline: var(--stack-padding-condensed);
			}

			&[data-padding-wide='cozy'] {
				padding-block: var(--base-size-12);
				padding-inline: var(--base-size-12);
			}

			&[data-padding-wide='normal'] {
				padding-block: var(--stack-padding-normal);
				padding-inline: var(--stack-padding-normal);
			}

			&[data-padding-wide='spacious'] {
				padding-block: var(--stack-padding-spacious);
				padding-inline: var(--stack-padding-spacious);
			}

			&[data-direction-wide='horizontal'] {
				flex-flow: row;
			}

			&[data-direction-wide='vertical'] {
				flex-flow: column;
			}

			&[data-gap-wide='none'] {
				--stack-gap: 0;
			}

			&[data-gap-wide='tight'] {
				--stack-gap: var(--base-size-4);
			}

			&[data-gap-wide='condensed'] {
				--stack-gap: var(--stack-gap-condensed);
			}

			&[data-gap-wide='cozy'] {
				--stack-gap: var(--base-size-12);
			}

			&[data-gap-wide='normal'] {
				--stack-gap: var(--stack-gap-normal);
			}

			&[data-gap-wide='spacious'] {
				--stack-gap: var(--stack-gap-spacious);
			}

			&[data-align-wide='start'] {
				align-items: flex-start;
			}

			&[data-align-wide='center'] {
				align-items: center;
			}

			&[data-align-wide='end'] {
				align-items: flex-end;
			}

			&[data-align-wide='baseline'] {
				align-items: baseline;
			}

			&[data-justify-wide='start'] {
				justify-content: flex-start;
			}

			&[data-justify-wide='center'] {
				justify-content: center;
			}

			&[data-justify-wide='end'] {
				justify-content: flex-end;
			}

			&[data-justify-wide='space-between'] {
				justify-content: space-between;
			}

			&[data-justify-wide='space-evenly'] {
				justify-content: space-evenly;
			}

			&[data-wrap-wide='wrap'] {
				flex-wrap: wrap;
			}

			&[data-wrap-wide='balance'] {
				flex-wrap: wrap;
				flex-wrap: balance;
			}

			&[data-wrap-wide='nowrap'] {
				flex-wrap: nowrap;
			}

			&[data-padding-block-wide='none'] {
				padding-block: 0;
			}

			&[data-padding-block-wide='tight'] {
				padding-block: var(--base-size-4);
			}

			&[data-padding-block-wide='condensed'] {
				padding-block: var(--stack-padding-condensed);
			}

			&[data-padding-block-wide='cozy'] {
				padding-block: var(--base-size-12);
			}

			&[data-padding-block-wide='normal'] {
				padding-block: var(--stack-padding-normal);
			}

			&[data-padding-block-wide='spacious'] {
				padding-block: var(--stack-padding-spacious);
			}

			&[data-padding-inline-wide='none'] {
				padding-inline: 0;
			}

			&[data-padding-inline-wide='tight'] {
				padding-inline: var(--base-size-4);
			}

			&[data-padding-inline-wide='condensed'] {
				padding-inline: var(--stack-padding-condensed);
			}

			&[data-padding-inline-wide='cozy'] {
				padding-inline: var(--base-size-12);
			}

			&[data-padding-inline-wide='normal'] {
				padding-inline: var(--stack-padding-normal);
			}

			&[data-padding-inline-wide='spacious'] {
				padding-inline: var(--stack-padding-spacious);
			}
		}
	}
</style>
