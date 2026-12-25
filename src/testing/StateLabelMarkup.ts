// Test helpers, outside the package: what Primer draws for a StateLabel, and how to compare it with
// what the port draws.
import type { StateLabelProps } from '../lib/StateLabel/types.js';
import { withoutComments } from './RadioGroupMarkup.js';

export { withSortedAttributes } from './RadioGroupMarkup.js';

// The markup Primer React 38.50.0 draws, from react-dom/server's renderToStaticMarkup, for each
// case in `stateLabels`, without the paths of its icons, which octicons' own tests compare. It
// logged nothing.
export const primerMarkup = {
	issueOpened:
		'<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="medium" data-status="issueOpened"><svg data-component="Octicon" focusable="false" aria-label="Issue" class="octicon octicon-issue-opened prc-StateLabel-Icon-YICrR" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg>Open</span>',
	pullOpened:
		'<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="medium" data-status="pullOpened"><svg data-component="Octicon" focusable="false" aria-label="Pull request" class="octicon octicon-git-pull-request prc-StateLabel-Icon-YICrR" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg>Open</span>',
	issueClosed:
		'<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="medium" data-status="issueClosed"><svg data-component="Octicon" focusable="false" aria-label="Issue" class="octicon octicon-issue-closed prc-StateLabel-Icon-YICrR" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg>Closed</span>',
	issueClosedNotPlanned:
		'<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="medium" data-status="issueClosedNotPlanned"><svg data-component="Octicon" focusable="false" aria-label="Issue, not planned" class="octicon octicon-skip prc-StateLabel-Icon-YICrR" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg>Closed</span>',
	pullClosed:
		'<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="medium" data-status="pullClosed"><svg data-component="Octicon" focusable="false" aria-label="Pull request" class="octicon octicon-git-pull-request-closed prc-StateLabel-Icon-YICrR" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg>Closed</span>',
	pullMerged:
		'<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="medium" data-status="pullMerged"><svg data-component="Octicon" focusable="false" aria-label="Pull request" class="octicon octicon-git-merge prc-StateLabel-Icon-YICrR" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg>Merged</span>',
	draft:
		'<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="medium" data-status="draft"><svg data-component="Octicon" focusable="false" aria-label="Pull request" class="octicon octicon-git-pull-request-draft prc-StateLabel-Icon-YICrR" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg>Draft</span>',
	issueDraft:
		'<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="medium" data-status="issueDraft"><svg data-component="Octicon" focusable="false" aria-label="Issue" class="octicon octicon-issue-draft prc-StateLabel-Icon-YICrR" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg>Draft</span>',
	pullQueued:
		'<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="medium" data-status="pullQueued"><svg data-component="Octicon" focusable="false" aria-label="Pull request" class="octicon octicon-git-merge-queue prc-StateLabel-Icon-YICrR" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg>Queued</span>',
	unavailable:
		'<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="medium" data-status="unavailable"><svg data-component="Octicon" aria-hidden="true" focusable="false" aria-label="" class="octicon octicon-alert prc-StateLabel-Icon-YICrR" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg>Unavailable</span>',
	alertOpened:
		'<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="medium" data-status="alertOpened"><svg data-component="Octicon" focusable="false" aria-label="Alert" class="octicon octicon-shield prc-StateLabel-Icon-YICrR" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg>Open</span>',
	alertFixed:
		'<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="medium" data-status="alertFixed"><svg data-component="Octicon" focusable="false" aria-label="Alert" class="octicon octicon-shield-check prc-StateLabel-Icon-YICrR" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg>Fixed</span>',
	alertDismissed:
		'<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="medium" data-status="alertDismissed"><svg data-component="Octicon" focusable="false" aria-label="Alert" class="octicon octicon-shield-slash prc-StateLabel-Icon-YICrR" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg>Dismissed</span>',
	alertClosed:
		'<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="medium" data-status="alertClosed"><svg data-component="Octicon" focusable="false" aria-label="Alert" class="octicon octicon-shield-x prc-StateLabel-Icon-YICrR" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg>Closed</span>',
	open: '<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="medium" data-status="open">Open</span>',
	closed:
		'<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="medium" data-status="closed">Closed</span>',
	archived:
		'<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="medium" data-status="archived"><svg data-component="Octicon" focusable="false" aria-label="Archived" class="octicon octicon-archive prc-StateLabel-Icon-YICrR" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg>Archived</span>',
	small:
		'<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="small" data-status="issueOpened"><svg data-component="Octicon" data-size-small="" focusable="false" aria-label="Issue" class="octicon octicon-issue-opened prc-StateLabel-Icon-YICrR" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg>Open</span>',
	smallNoIcon:
		'<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="small" data-status="open">Open</span>',
	noText:
		'<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="medium" data-status="issueOpened"><svg data-component="Octicon" focusable="false" aria-label="Issue" class="octicon octicon-issue-opened prc-StateLabel-Icon-YICrR" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg></span>',
	variantSmall:
		'<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="small" data-status="issueOpened"><svg data-component="Octicon" data-size-small="" focusable="false" aria-label="Issue" class="octicon octicon-issue-opened prc-StateLabel-Icon-YICrR" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg>Open</span>',
	variantNormal:
		'<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="medium" data-status="issueOpened"><svg data-component="Octicon" focusable="false" aria-label="Issue" class="octicon octicon-issue-opened prc-StateLabel-Icon-YICrR" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg>Open</span>',
	sizeOverVariant:
		'<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="medium" data-status="issueOpened"><svg data-component="Octicon" focusable="false" aria-label="Issue" class="octicon octicon-issue-opened prc-StateLabel-Icon-YICrR" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg>Open</span>',
	smallOverNormal:
		'<span class="prc-StateLabel-StateLabel-Iawzp" data-component="StateLabel" data-size="small" data-status="issueOpened"><svg data-component="Octicon" data-size-small="" focusable="false" aria-label="Issue" class="octicon octicon-issue-opened prc-StateLabel-Icon-YICrR" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg>Open</span>',
	custom:
		'<span id="me" title="State" data-component="StateLabel" data-size="medium" data-status="open" class="prc-StateLabel-StateLabel-Iawzp mine">Open</span>'
};

// Each case: the StateLabel's props, and `text`, its content.
export const stateLabels: Record<keyof typeof primerMarkup, StateLabelProps & { text?: string }> = {
	issueOpened: { status: 'issueOpened', text: 'Open' },
	pullOpened: { status: 'pullOpened', text: 'Open' },
	issueClosed: { status: 'issueClosed', text: 'Closed' },
	issueClosedNotPlanned: { status: 'issueClosedNotPlanned', text: 'Closed' },
	pullClosed: { status: 'pullClosed', text: 'Closed' },
	pullMerged: { status: 'pullMerged', text: 'Merged' },
	draft: { status: 'draft', text: 'Draft' },
	issueDraft: { status: 'issueDraft', text: 'Draft' },
	pullQueued: { status: 'pullQueued', text: 'Queued' },
	unavailable: { status: 'unavailable', text: 'Unavailable' },
	alertOpened: { status: 'alertOpened', text: 'Open' },
	alertFixed: { status: 'alertFixed', text: 'Fixed' },
	alertDismissed: { status: 'alertDismissed', text: 'Dismissed' },
	alertClosed: { status: 'alertClosed', text: 'Closed' },
	open: { status: 'open', text: 'Open' },
	closed: { status: 'closed', text: 'Closed' },
	archived: { status: 'archived', text: 'Archived' },
	small: { status: 'issueOpened', size: 'small', text: 'Open' },
	smallNoIcon: { status: 'open', size: 'small', text: 'Open' },
	noText: { status: 'issueOpened' },
	variantSmall: { status: 'issueOpened', variant: 'small', text: 'Open' },
	variantNormal: { status: 'issueOpened', variant: 'normal', text: 'Open' },
	sizeOverVariant: { status: 'issueOpened', size: 'medium', variant: 'small', text: 'Open' },
	smallOverNormal: { status: 'issueOpened', size: 'small', variant: 'normal', text: 'Open' },
	custom: {
		status: 'open',
		class: 'mine',
		id: 'me',
		title: 'State',
		'data-component': 'Mine',
		'data-size': 'huge',
		'data-status': 'mine',
		text: 'Open'
	}
};

// Primer's markup as this port draws it: its CSS modules' hashed class names without the hash, an
// icon's alignment in an attribute rather than a style, and the icon of archived hidden, as Primer
// hides the icon of unavailable.
export function asPorted(markup: string) {
	return markup
		.replace(/prc-StateLabel-(StateLabel|Icon)-[\w-]{5}(?=[ "])/g, '$1')
		.replace('style="vertical-align:text-bottom"', 'data-vertical-align="text-bottom"')
		.replace(/ aria-label="Archived"(.*?) role="img"/, ' aria-hidden="true" aria-label=""$1');
}

// The port's markup without Svelte's comments and scoping classes, or the paths of its icons.
export function asDrawn(markup: string) {
	return withoutComments(markup)
		.replace(/<path[^>]*>(<\/path>)?/g, '')
		.replace(/ svelte-[a-z0-9]+(?=[ "])/g, '');
}
