<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	packages/react/src/StateLabel/StateLabel.tsx and StateLabel.module.css, in github.com/primer/react.

	It leaves out nothing.

	It departs from Primer only in that:
	- the icon of archived is hidden from screen readers, as the icon of unavailable is. Primer names it
	  "Archived", so with the word beside it they read "Archived" twice. The other icons say what the
	  status is of, such as "Issue".
	- the space between its icon and its text follows the text's direction, where Primer's is always on
	  the icon's right.
	- its ref is a bindable prop, where React forwards a ref.
	- its classes are StateLabel and Icon, where Primer's CSS modules give them hashed names, and Svelte
	  adds its scoping class, which makes the rules of the first one class more specific.
-->
<!--
	@component
	The state something is in, such as an open issue or a merged pull request, in a word, a colour and
	an icon.
-->
<script module lang="ts">
	import AlertIcon from '../octicons/__generated__/AlertIcon.svelte';
	import ArchiveIcon from '../octicons/__generated__/ArchiveIcon.svelte';
	import GitMergeIcon from '../octicons/__generated__/GitMergeIcon.svelte';
	import GitMergeQueueIcon from '../octicons/__generated__/GitMergeQueueIcon.svelte';
	import GitPullRequestClosedIcon from '../octicons/__generated__/GitPullRequestClosedIcon.svelte';
	import GitPullRequestDraftIcon from '../octicons/__generated__/GitPullRequestDraftIcon.svelte';
	import GitPullRequestIcon from '../octicons/__generated__/GitPullRequestIcon.svelte';
	import IssueClosedIcon from '../octicons/__generated__/IssueClosedIcon.svelte';
	import IssueDraftIcon from '../octicons/__generated__/IssueDraftIcon.svelte';
	import IssueOpenedIcon from '../octicons/__generated__/IssueOpenedIcon.svelte';
	import ShieldCheckIcon from '../octicons/__generated__/ShieldCheckIcon.svelte';
	import ShieldIcon from '../octicons/__generated__/ShieldIcon.svelte';
	import ShieldSlashIcon from '../octicons/__generated__/ShieldSlashIcon.svelte';
	import ShieldXIcon from '../octicons/__generated__/ShieldXIcon.svelte';
	import SkipIcon from '../octicons/__generated__/SkipIcon.svelte';
	import type { Icon as IconComponent } from '../octicons/types.js';
	import type { StateLabelProps } from './types.js';

	const octiconMap: Record<StateLabelProps['status'], IconComponent | null> = {
		issueOpened: IssueOpenedIcon,
		pullOpened: GitPullRequestIcon,
		issueClosed: IssueClosedIcon,
		issueClosedNotPlanned: SkipIcon,
		pullClosed: GitPullRequestClosedIcon,
		pullMerged: GitMergeIcon,
		draft: GitPullRequestDraftIcon,
		issueDraft: IssueDraftIcon,
		pullQueued: GitMergeQueueIcon,
		unavailable: AlertIcon,
		alertOpened: ShieldIcon,
		alertFixed: ShieldCheckIcon,
		alertDismissed: ShieldSlashIcon,
		alertClosed: ShieldXIcon,
		open: null,
		closed: null,
		archived: ArchiveIcon
	};

	const labelMap: Record<StateLabelProps['status'], string> = {
		issueOpened: 'Issue',
		pullOpened: 'Pull request',
		issueClosed: 'Issue',
		issueClosedNotPlanned: 'Issue, not planned',
		pullClosed: 'Pull request',
		pullMerged: 'Pull request',
		draft: 'Pull request',
		issueDraft: 'Issue',
		pullQueued: 'Pull request',
		unavailable: '',
		alertOpened: 'Alert',
		alertFixed: 'Alert',
		alertDismissed: 'Alert',
		alertClosed: 'Alert',
		// Primer's is 'Archived', the word the label already holds.
		archived: '',
		open: '',
		closed: ''
	};
</script>

<script lang="ts">
	let {
		children,
		status,
		size,
		variant,
		class: className,
		ref = $bindable(),
		...rest
	}: StateLabelProps = $props();

	const Icon = $derived(octiconMap[status]);

	// Prefer size, but maintain backwards compatibility for variant
	const inferredSize = $derived(size || (variant === 'small' ? 'small' : 'medium'));
</script>

<!-- No whitespace between the icon and the text, which Svelte would keep as a space. -->
<!-- prettier-ignore -->
<span
	{...rest}
	bind:this={ref}
	class={['StateLabel', className]}
	data-component="StateLabel"
	data-size={inferredSize}
	data-status={status}
>
	{#if Icon}<Icon data-size-small={inferredSize === 'small' ? '' : undefined} aria-label={labelMap[status]} class="Icon" />{/if}{@render children?.()}
</span>

<style>
	.StateLabel {
		display: inline-flex;
		align-items: center;
		font-weight: var(--base-text-weight-semibold);
		line-height: 16px;
		color: var(--fgColor-onEmphasis);
		text-align: center;
		border-radius: var(--borderRadius-full);
	}

	/* Size variants */
	.StateLabel:where([data-size='small']) {
		padding: var(--base-size-4) var(--base-size-8);
		font-size: var(--text-body-size-small);
	}

	.StateLabel:where([data-size='medium']) {
		padding: var(--base-size-8) var(--base-size-12);
		font-size: var(--text-body-size-medium);
	}

	/* Status color variants */
	.StateLabel:where([data-status='issueClosed']) {
		background-color: var(--bgColor-done-emphasis);
		color: var(--fgColor-onEmphasis);
		box-shadow: var(--boxShadow-thin, inset 0 0 0 1px) var(--borderColor-done-emphasis, transparent);
	}

	.StateLabel:where([data-status='issueClosedNotPlanned']) {
		background-color: var(--bgColor-neutral-emphasis);
		color: var(--fgColor-onEmphasis);
		box-shadow: var(--boxShadow-thin, inset 0 0 0 1px)
			var(--borderColor-neutral-emphasis, transparent);
	}

	.StateLabel:where([data-status='pullClosed']) {
		background-color: var(--bgColor-closed-emphasis);
		color: var(--fgColor-onEmphasis);
		box-shadow: var(--boxShadow-thin, inset 0 0 0 1px)
			var(--borderColor-closed-emphasis, transparent);
	}

	.StateLabel:where([data-status='pullMerged']) {
		background-color: var(--bgColor-done-emphasis);
		color: var(--fgColor-onEmphasis);
		box-shadow: var(--boxShadow-thin, inset 0 0 0 1px) var(--borderColor-done-emphasis, transparent);
	}

	.StateLabel:where([data-status='pullQueued']) {
		background-color: var(--bgColor-attention-emphasis);
		color: var(--fgColor-onEmphasis);
		box-shadow: var(--boxShadow-thin, inset 0 0 0 1px)
			var(--borderColor-attention-emphasis, transparent);
	}

	.StateLabel:where([data-status='issueOpened']) {
		background-color: var(--bgColor-open-emphasis);
		color: var(--fgColor-onEmphasis);
		box-shadow: var(--boxShadow-thin, inset 0 0 0 1px) var(--borderColor-open-emphasis, transparent);
	}

	.StateLabel:where([data-status='pullOpened']) {
		background-color: var(--bgColor-open-emphasis);
		color: var(--fgColor-onEmphasis);
		box-shadow: var(--boxShadow-thin, inset 0 0 0 1px) var(--borderColor-open-emphasis, transparent);
	}

	.StateLabel:where([data-status='draft']) {
		background-color: var(--bgColor-draft-emphasis, var(--bgColor-neutral-emphasis));
		color: var(--fgColor-onEmphasis);
		box-shadow: var(--boxShadow-thin, inset 0 0 0 1px)
			var(--borderColor-draft-emphasis, var(--borderColor-neutral-emphasis, transparent));
	}

	.StateLabel:where([data-status='issueDraft']) {
		background-color: var(--bgColor-draft-emphasis, var(--bgColor-neutral-emphasis));
		color: var(--fgColor-onEmphasis);
		box-shadow: var(--boxShadow-thin, inset 0 0 0 1px)
			var(--borderColor-draft-emphasis, var(--borderColor-neutral-emphasis, transparent));
	}

	.StateLabel:where([data-status='unavailable']) {
		background-color: var(--bgColor-neutral-emphasis);
		color: var(--fgColor-onEmphasis);
		box-shadow: var(--boxShadow-thin, inset 0 0 0 1px)
			var(--borderColor-neutral-emphasis, transparent);
	}

	.StateLabel:where([data-status='open']) {
		background-color: var(--bgColor-open-emphasis);
		color: var(--fgColor-onEmphasis);
		box-shadow: var(--boxShadow-thin, inset 0 0 0 1px) var(--borderColor-open-emphasis, transparent);
	}

	.StateLabel:where([data-status='closed']) {
		background-color: var(--bgColor-done-emphasis);
		color: var(--fgColor-onEmphasis);
		box-shadow: var(--boxShadow-thin, inset 0 0 0 1px) var(--borderColor-done-emphasis, transparent);
	}

	.StateLabel:where([data-status='alertOpened']) {
		background-color: var(--bgColor-open-emphasis);
		color: var(--fgColor-onEmphasis);
		box-shadow: var(--boxShadow-thin, inset 0 0 0 1px) var(--borderColor-open-emphasis, transparent);
	}

	.StateLabel:where([data-status='alertFixed']) {
		background-color: var(--bgColor-done-emphasis);
		color: var(--fgColor-onEmphasis);
		box-shadow: var(--boxShadow-thin, inset 0 0 0 1px) var(--borderColor-done-emphasis, transparent);
	}

	.StateLabel:where([data-status='alertDismissed']) {
		background-color: var(--bgColor-draft-emphasis, var(--bgColor-neutral-emphasis));
		color: var(--fgColor-onEmphasis);
		box-shadow: var(--boxShadow-thin, inset 0 0 0 1px)
			var(--borderColor-draft-emphasis, var(--borderColor-neutral-emphasis, transparent));
	}

	.StateLabel:where([data-status='alertClosed']) {
		background-color: var(--bgColor-closed-emphasis);
		color: var(--fgColor-onEmphasis);
		box-shadow: var(--boxShadow-thin, inset 0 0 0 1px)
			var(--borderColor-closed-emphasis, transparent);
	}

	.StateLabel:where([data-status='archived']) {
		background-color: var(--bgColor-neutral-emphasis);
		color: var(--fgColor-onEmphasis);
		box-shadow: var(--boxShadow-thin, inset 0 0 0 1px)
			var(--borderColor-neutral-emphasis, transparent);
	}

	/* Another component draws the icon, and Svelte drops a rule for its class unless it is global. */
	:where(.StateLabel) > :global(.Icon) {
		/* Primer's is margin-right, which touches the text when that is on the icon's left. */
		margin-inline-end: var(--base-size-4);
	}

	:where(.StateLabel) > :global(.Icon:where([data-size-small])) {
		width: 1em;
	}
</style>
