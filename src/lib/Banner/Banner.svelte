<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): packages/react/src/Banner/Banner.tsx and
	Banner.module.css, in github.com/primer/react.

	It leaves out `icon`, which Primer has deprecated for `leadingVisual`, and the parts that Primer's newer,
	experimental Banner is put together from.

	It departs from Primer in that:
	- a Banner.Title with its own id names it, once the page hydrates. Primer's then has no name, and isn't
	  a region (known to Primer: pull request 9162).
	- `hideTitle` hides a Banner.Title too, as in Primer's experimental one.
	- a word that is longer than its line breaks, where in Primer's it runs out of the banner. Where there is
	  little room beside the actions, they no longer stick out either.
	- its actions are each one to an app, though there are two buttons for each, as in Primer's: see
	  BannerPrimaryAction.svelte.
	- it doesn't write its `layout` on the section, as an attribute that HTML doesn't have (known to Primer:
	  pull request 9109).
	- its ref is a bindable prop, where React forwards a ref.
	- its title, description, icon and actions are snippets, and the first two can be strings.
	- its classes are Banner, BannerContent and so on, where Primer's CSS modules give them hashed names, and
	  Svelte adds its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	A message about the page or about what the user did, with an icon and up to two actions.

	```svelte
	<Banner title="The report wasn't saved" description="Try again in a minute." variant="critical">
		{#snippet primaryAction()}
			<Banner.PrimaryAction onclick={save}>Try again</Banner.PrimaryAction>
		{/snippet}
	</Banner>
	```

	Screen readers don't say one that comes onto the page: give it the focus with its `ref` if it keeps the
	user from going on, or else have an AriaStatus say it.

	Unless its `actionsLayout` is given, it takes its width from what it is in and not from its words: in a
	flex row, or in a box that is as wide as what is in it, give it one, such as with `flex: 1`.
-->
<script lang="ts">
	import { DEV } from 'esm-env';
	import type { Snippet } from 'svelte';
	import IconButton from '../Button/IconButton.svelte';
	import { AlertIcon, CheckCircleIcon, InfoIcon, StopIcon, XIcon } from '../octicons/index.js';
	import BannerActionGroup from './BannerActionGroup.svelte';
	import {
		BannerActions,
		setBannerContext,
		type BannerActionGroup as GroupName
	} from './BannerContext.svelte.js';
	import BannerDescription from './BannerDescription.svelte';
	import BannerTitle from './BannerTitle.svelte';
	import type { BannerProps } from './types.js';

	let {
		'aria-label': label,
		'aria-labelledby': labelledBy,
		children,
		class: className,
		description,
		hideTitle = false,
		leadingVisual,
		onDismiss,
		primaryAction,
		secondaryAction,
		title,
		variant = 'info',
		layout = 'default',
		actionsLayout = 'default',
		flush = false,
		ref = $bindable(),
		...rest
	}: BannerProps = $props();

	const id = $props.id();
	let ownTitleId = $state<string>();
	const titleId = $derived(ownTitleId ?? id);

	setBannerContext({
		get titleId() {
			return titleId;
		},
		get hideTitle() {
			return hideTitle;
		},
		setOwnTitleId(own) {
			ownTitleId = own;
		}
	});

	const icons = {
		critical: StopIcon,
		info: InfoIcon,
		success: CheckCircleIcon,
		upsell: InfoIcon,
		warning: AlertIcon
	};
	const Icon = $derived(icons[variant]);
	const ownVisual = $derived(
		variant === 'info' || variant === 'upsell' ? leadingVisual : undefined
	);

	const hasActions = $derived(Boolean(primaryAction || secondaryAction));
	const actions = new BannerActions();

	let banner: HTMLElement | null | undefined;
	$effect(() => {
		if (DEV && !title && !banner?.querySelector('[data-banner-title]')) {
			throw new Error(
				'Expected a title to be provided to the <Banner> component with the `title` prop or through `<Banner.Title>` but no title was found'
			);
		}
	});
</script>

{#snippet words(said: string | Snippet)}
	{#if typeof said === 'string'}{said}{:else}{@render said()}{/if}
{/snippet}

{#snippet group(name: GroupName, first?: Snippet, second?: Snippet)}
	<div class="BannerActionsContainer" data-primary-action={name}>
		<BannerActionGroup {name} {actions}>
			{@render first?.()}
			{@render second?.()}
		</BannerActionGroup>
	</div>
{/snippet}

{#snippet icon()}<XIcon />{/snippet}

<section
	data-component="Banner"
	{...rest}
	aria-labelledby={labelledBy ?? (label ? undefined : titleId)}
	aria-label={labelledBy ? undefined : label}
	class={[className, 'Banner']}
	data-dismissible={onDismiss ? '' : undefined}
	data-has-actions={hasActions ? '' : undefined}
	data-title-hidden={hideTitle ? '' : undefined}
	data-variant={variant}
	data-actions-layout={actionsLayout}
	tabindex="-1"
	bind:this={
		() => banner,
		(drawn) => {
			banner = drawn;
			ref = drawn;
		}
	}
	data-layout={layout}
	data-flush={flush ? '' : undefined}
>
	<div data-component="Banner.Icon" class="BannerIcon">
		{#if ownVisual}{@render ownVisual()}{:else}<Icon />{/if}
	</div>
	<div class="BannerContainer">
		<div data-component="Banner.Content" class="BannerContent">
			{#if title}<BannerTitle>{@render words(title)}</BannerTitle>{/if}
			{#if description}<BannerDescription>{@render words(description)}</BannerDescription>{/if}
			{@render children?.()}
		</div>
		{#if hasActions}
			<div class="BannerActions" data-component="Banner.Actions">
				{@render group('trailing', secondaryAction, primaryAction)}
				{@render group('leading', primaryAction, secondaryAction)}
			</div>
		{/if}
	</div>
	{#if onDismiss}
		<IconButton
			aria-label="Dismiss banner"
			onclick={onDismiss}
			class="BannerDismiss"
			{icon}
			variant="invisible"
		/>
	{/if}
</section>

<style>
	.Banner {
		display: grid;
		padding: var(--base-size-8);
		background-color: var(--banner-bgColor);
		border: var(--borderWidth-thin) solid var(--banner-borderColor);
		border-radius: var(--borderRadius-medium);
		grid-template-columns: auto minmax(0, 1fr) auto;
		align-items: start;

		&[data-actions-layout='default'] {
			@supports (container-type: inline-size) {
				container: banner / inline-size;
			}
		}

		&[data-actions-layout='stacked'] {
			& .BannerContainer {
				flex-direction: column;
			}

			& .BannerActions :where([data-primary-action='trailing']) {
				display: none;
			}

			& .BannerActions :where([data-primary-action='leading']) {
				display: flex;
			}
		}

		&[data-actions-layout='inline'] {
			& .BannerContainer {
				flex-wrap: nowrap;
			}

			& .BannerActions {
				flex: 0 0 auto;
			}

			& .BannerActions :where([data-primary-action='trailing']) {
				display: flex;
			}

			& .BannerActions :where([data-primary-action='leading']) {
				display: none;
			}

			@media screen and (max-width: calc(48rem - 0.02px)) {
				& .BannerContainer {
					flex-direction: column;
				}

				& .BannerActions :where([data-primary-action='trailing']) {
					display: none;
				}

				& .BannerActions :where([data-primary-action='leading']) {
					display: flex;
				}
			}
		}

		&[data-layout='compact'] {
			padding: var(--base-size-4);
		}

		&[data-flush] {
			border-left: none;
			border-right: none;
			border-radius: 0;
		}

		&[data-variant='critical'] {
			--banner-bgColor: var(--bgColor-danger-muted);
			--banner-borderColor: var(--borderColor-danger-muted);
			--banner-icon-fgColor: var(--fgColor-danger);
		}

		&[data-variant='info'] {
			--banner-bgColor: var(--bgColor-accent-muted);
			--banner-borderColor: var(--borderColor-accent-muted);
			--banner-icon-fgColor: var(--fgColor-accent);
		}

		&[data-variant='success'] {
			--banner-bgColor: var(--bgColor-success-muted);
			--banner-borderColor: var(--borderColor-success-muted);
			--banner-icon-fgColor: var(--fgColor-success);
		}

		&[data-variant='upsell'] {
			--banner-bgColor: var(--bgColor-upsell-muted);
			--banner-borderColor: var(--borderColor-upsell-muted);
			--banner-icon-fgColor: var(--fgColor-upsell);
		}

		&[data-variant='warning'] {
			--banner-bgColor: var(--bgColor-attention-muted);
			--banner-borderColor: var(--borderColor-attention-muted);
			--banner-icon-fgColor: var(--fgColor-attention);
		}
	}

	/* BannerContainer */

	.BannerContainer {
		font-size: var(--text-body-size-medium);
		align-items: start;
		line-height: var(--text-body-lineHeight-medium);
		row-gap: var(--base-size-4);
		column-gap: var(--base-size-4);
	}

	.Banner :where(.BannerContainer) {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
	}

	.Banner[data-dismissible]:not([data-title-hidden], [data-actions-layout='inline'])
		.BannerContainer {
		display: grid;
		grid-template-columns: auto;
		grid-template-rows: auto;
	}

	/* BannerContent */

	.BannerContent {
		display: grid;
		row-gap: var(--base-size-4);
		grid-column-start: 1;
		margin-block: var(--base-size-8);
		overflow-wrap: anywhere;
	}

	.Banner[data-title-hidden]:not([data-has-actions]) .BannerContent {
		margin-block: var(--base-size-6);
	}

	@media screen and (min-width: 544px) {
		.BannerContent {
			flex: 1 1 0%;
		}
	}

	/* BannerIcon */

	.BannerIcon {
		display: grid;
		place-items: center;
		padding: var(--base-size-8);
	}

	.BannerIcon :global(svg) {
		/* 20px is the line box height of the trailing action buttons */
		height: var(--base-size-20);
		color: var(--banner-icon-fgColor);
		fill: var(--banner-icon-fgColor);
	}

	.Banner[data-title-hidden]:not([data-has-actions]) .BannerIcon :global(svg) {
		height: var(--base-size-16);
	}

	/* BannerDismiss */

	.Banner :global(.BannerDismiss) {
		display: grid;
		place-items: center;
		padding: var(--base-size-8);
		margin-inline-start: var(--base-size-4);
	}

	.Banner[data-has-actions] :global(.BannerDismiss) {
		margin-block: var(--base-size-2);
	}

	.Banner :global(.BannerDismiss svg) {
		color: var(--banner-icon-fgColor);
	}

	/* BannerActions */

	.BannerActionsContainer {
		display: flex;
		column-gap: var(--base-size-12);
		row-gap: var(--base-size-8);
		align-items: center;
		margin-block: var(--base-size-2);
	}

	/* Actions below the content wrap; trailing actions keep a single row */
	.BannerActionsContainer[data-primary-action='leading'] {
		flex-wrap: wrap;
	}

	.BannerActions :where([data-primary-action='trailing']) {
		display: none;
	}

	.Banner[data-dismissible]:not([data-title-hidden], [data-actions-layout='inline'])
		.BannerActions {
		margin-block-end: var(--base-size-6);
	}

	.Banner[data-dismissible]:not([data-title-hidden], [data-actions-layout='inline'])
		.BannerActionsContainer[data-primary-action='trailing'] {
		display: none;
	}

	.Banner[data-dismissible]:not([data-title-hidden], [data-actions-layout='inline'])
		.BannerActionsContainer[data-primary-action='leading'] {
		display: flex;
	}

	/* Layout */

	@container banner (max-width: 500px) {
		.BannerContainer {
			display: grid;
		}

		:where(.Banner)[data-has-actions] .BannerContainer {
			grid-template-rows: auto auto;
		}

		.BannerActions {
			margin-block-end: var(--base-size-6);
		}

		.BannerActions [data-primary-action='trailing'] {
			display: none;
		}

		.BannerActions [data-primary-action='leading'] {
			display: flex;
		}
	}

	@container banner (min-width: 500px) {
		.BannerContainer {
			display: grid;
			grid-template-columns: auto auto;
		}

		:where(.Banner):not([data-dismissible])
			:where(.BannerActionsContainer[data-primary-action='trailing'])
			:where(:global([data-variant='link']:only-child)) {
			padding-inline: 0 var(--base-size-12);
		}

		.BannerActions [data-primary-action='trailing'] {
			display: flex;
			min-height: var(--base-size-32, 2rem);
		}

		.BannerActions [data-primary-action='leading'] {
			display: none;
		}
	}
</style>
