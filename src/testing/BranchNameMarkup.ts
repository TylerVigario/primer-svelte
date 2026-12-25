// Test helpers, outside the package: what Primer draws for a BranchName, and how to compare it with
// what the port draws.
import type { BranchNameProps } from '../lib/BranchName/types.js';
import { withoutComments } from './RadioGroupMarkup.js';

export { withSortedAttributes } from './RadioGroupMarkup.js';

// The markup Primer React 38.50.0 draws, from react-dom/server's renderToStaticMarkup, for each
// case in `branchNames`, without the path of its icon, which octicons' own tests compare. It logged
// nothing.
export const primerMarkup = {
	empty: '<a class="prc-BranchName-BranchName-CMTaU" data-component="BranchName"></a>',
	noHref: '<a class="prc-BranchName-BranchName-CMTaU" data-component="BranchName">main</a>',
	link: '<a href="#" class="prc-BranchName-BranchName-CMTaU" data-component="BranchName">main</a>',
	span: '<span class="prc-BranchName-BranchName-CMTaU" data-component="BranchName">main</span>',
	paragraph: '<p class="prc-BranchName-BranchName-CMTaU" data-component="BranchName">main</p>',
	button:
		'<button type="button" class="prc-BranchName-BranchName-CMTaU" data-component="BranchName">main</button>',
	disabledButton:
		'<button type="button" disabled="" class="prc-BranchName-BranchName-CMTaU" data-component="BranchName">main</button>',
	custom:
		'<a href="#" id="me" title="Branch" target="_blank" data-component="BranchName" class="mine prc-BranchName-BranchName-CMTaU">main</a>',
	icon: '<a href="#" class="prc-BranchName-BranchName-CMTaU" data-component="BranchName"><div data-component="Stack" class="prc-Stack-Stack-UQ9k6" data-gap="condensed" data-direction="horizontal" data-align="center" data-wrap="nowrap" data-justify="start" data-padding="none"><svg data-component="Octicon" aria-hidden="true" focusable="false" class="octicon octicon-git-branch" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align:text-bottom"></svg>main</div></a>'
};

// A case: the BranchName's props, as an a's or a button's, `text`, its content, and `icon`, whether
// a branch's icon comes before it, as in Primer's story.
export type BranchNameCase = Omit<BranchNameProps<'a'>, 'as' | 'ref'> &
	Omit<BranchNameProps<'button'>, 'as' | 'ref'> & {
		as?: 'a' | 'button' | 'p' | 'span';
		text?: string;
		icon?: boolean;
	};

export const branchNames: Record<keyof typeof primerMarkup, BranchNameCase> = {
	empty: {},
	noHref: { text: 'main' },
	link: { href: '#', text: 'main' },
	span: { as: 'span', text: 'main' },
	paragraph: { as: 'p', text: 'main' },
	button: { as: 'button', type: 'button', text: 'main' },
	disabledButton: { as: 'button', type: 'button', disabled: true, text: 'main' },
	custom: {
		href: '#',
		class: 'mine',
		id: 'me',
		title: 'Branch',
		target: '_blank',
		'data-component': 'Mine',
		text: 'main'
	},
	icon: { href: '#', icon: true, text: 'main' }
};

// Primer's markup as this port draws it: its CSS modules' hashed class names without the hash, and
// an icon's alignment in an attribute rather than a style.
export function asPorted(markup: string) {
	return markup
		.replace(/prc-(BranchName|Stack)-(BranchName|Stack)-[\w-]{5}(?=[ "])/g, '$1')
		.replace('style="vertical-align:text-bottom"', 'data-vertical-align="text-bottom"');
}

// The port's markup without Svelte's comments and scoping classes, or the path of its icon.
export function asDrawn(markup: string) {
	return withoutComments(markup)
		.replace(/<path[^>]*>(<\/path>)?/g, '')
		.replace(/ svelte-[a-z0-9]+(?=[ "])/g, '');
}
