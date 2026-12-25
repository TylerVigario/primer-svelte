// Test helpers, outside the package: what Primer draws for a ProgressBar, and how to compare it with
// what the port draws.
import type { ComponentProps } from 'svelte';
import type Bar from '../lib/ProgressBar/Bar.test.svelte';
import { asDrawn as avatarAsDrawn } from './AvatarMarkup.js';

export { withSortedAttributes } from './RadioGroupMarkup.js';

// The markup Primer React 38.50.0 draws, from react-dom/server's renderToStaticMarkup, for each
// case in `bars`.
export const primerMarkup = {
	empty:
		'<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="default"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" role="progressbar" style="--progress-width:0%;--progress-bg:var(--bgColor-success-emphasis)" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100"></span></span>',
	zero: '<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="default"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" role="progressbar" style="--progress-width:0%;--progress-bg:var(--bgColor-success-emphasis)" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100"></span></span>',
	number:
		'<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="default"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" role="progressbar" style="--progress-width:50%;--progress-bg:var(--bgColor-success-emphasis)" aria-valuenow="50" aria-valuemin="0" aria-valuemax="100"></span></span>',
	string:
		'<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="default"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" role="progressbar" style="--progress-width:66%;--progress-bg:var(--bgColor-success-emphasis)" aria-valuenow="66" aria-valuemin="0" aria-valuemax="100"></span></span>',
	decimal:
		'<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="default"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" role="progressbar" style="--progress-width:66.7%;--progress-bg:var(--bgColor-success-emphasis)" aria-valuenow="67" aria-valuemin="0" aria-valuemax="100"></span></span>',
	decimalString:
		'<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="default"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" role="progressbar" style="--progress-width:66.7%;--progress-bg:var(--bgColor-success-emphasis)" aria-valuenow="66" aria-valuemin="0" aria-valuemax="100"></span></span>',
	negative:
		'<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="default"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" role="progressbar" style="--progress-width:-5%;--progress-bg:var(--bgColor-success-emphasis)" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100"></span></span>',
	over: '<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="default"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" role="progressbar" style="--progress-width:120%;--progress-bg:var(--bgColor-success-emphasis)" aria-valuenow="120" aria-valuemin="0" aria-valuemax="100"></span></span>',
	words:
		'<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="default"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" role="progressbar" style="--progress-width:half%;--progress-bg:var(--bgColor-success-emphasis)" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100"></span></span>',
	small:
		'<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="small"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" role="progressbar" style="--progress-width:50%;--progress-bg:var(--bgColor-success-emphasis)" aria-valuenow="50" aria-valuemin="0" aria-valuemax="100"></span></span>',
	large:
		'<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="large"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" role="progressbar" style="--progress-width:50%;--progress-bg:var(--bgColor-success-emphasis)" aria-valuenow="50" aria-valuemin="0" aria-valuemax="100"></span></span>',
	inline:
		'<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="inline" data-progress-bar-size="default" style="width:100px"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" role="progressbar" style="--progress-width:50%;--progress-bg:var(--bgColor-success-emphasis)" aria-valuenow="50" aria-valuemin="0" aria-valuemax="100"></span></span>',
	color:
		'<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="default"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" role="progressbar" style="--progress-width:50%;--progress-bg:var(--bgColor-danger-emphasis)" aria-valuenow="50" aria-valuemin="0" aria-valuemax="100"></span></span>',
	shortColor:
		'<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="default"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" role="progressbar" style="--progress-width:50%;--progress-bg:var(--bgColor-accent-emphasis)" aria-valuenow="50" aria-valuemin="0" aria-valuemax="100"></span></span>',
	noColor:
		'<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="default"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" role="progressbar" style="--progress-width:50%;--progress-bg:var(--bgColor-success-emphasis)" aria-valuenow="50" aria-valuemin="0" aria-valuemax="100"></span></span>',
	animated:
		'<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="default"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" data-animated="true" role="progressbar" style="--progress-width:50%;--progress-bg:var(--bgColor-success-emphasis)" aria-valuenow="50" aria-valuemin="0" aria-valuemax="100"></span></span>',
	notAnimated:
		'<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="default"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" data-animated="false" role="progressbar" style="--progress-width:50%;--progress-bg:var(--bgColor-success-emphasis)" aria-valuenow="50" aria-valuemin="0" aria-valuemax="100"></span></span>',
	labelled:
		'<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="default"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" role="progressbar" aria-label="Upload" style="--progress-width:50%;--progress-bg:var(--bgColor-success-emphasis)" aria-valuenow="7" aria-valuemin="0" aria-valuemax="100" aria-valuetext="seven"></span></span>',
	labelledby:
		'<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="default" aria-labelledby="name"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" role="progressbar" style="--progress-width:50%;--progress-bg:var(--bgColor-success-emphasis)" aria-valuenow="50" aria-valuemin="0" aria-valuemax="100"></span></span>',
	describedby:
		'<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="default" aria-describedby="name"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" role="progressbar" aria-label="Upload" style="--progress-width:50%;--progress-bg:var(--bgColor-success-emphasis)" aria-valuenow="50" aria-valuemin="0" aria-valuemax="100"></span></span>',
	custom:
		'<span data-component="Mine" class="mine prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="default" id="me" title="Upload" style="color:red"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" role="progressbar" style="--progress-width:50%;--progress-bg:var(--bgColor-success-emphasis)" aria-valuenow="50" aria-valuemin="0" aria-valuemax="100"></span></span>',
	items:
		'<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="default"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" role="progressbar" aria-label="Done" style="--progress-width:30%;--progress-bg:var(--bgColor-success-emphasis)" aria-valuenow="30" aria-valuemin="0" aria-valuemax="100"></span><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" aria-labelledby="name" role="progressbar" style="--progress-width:20%;--progress-bg:var(--bgColor-danger-emphasis)" aria-valuenow="20" aria-valuemin="0" aria-valuemax="100"></span></span>',
	itemText:
		'<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="default"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" role="progressbar" style="--progress-width:30%;--progress-bg:var(--bgColor-success-emphasis)" aria-valuenow="30" aria-valuemin="0" aria-valuemax="100">30%</span></span>',
	itemsAnimated:
		'<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="default"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" role="progressbar" aria-label="Done" style="--progress-width:30%;--progress-bg:var(--bgColor-success-emphasis)" aria-valuenow="30" aria-valuemin="0" aria-valuemax="100"></span></span>',
	itemCustom:
		'<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="default"><span data-component="ProgressBar.Item" class="mine prc-ProgressBar-ProgressBarItem-mDIlB" id="it" role="progressbar" aria-valuemax="100" data-animated="true" style="--progress-width:30%;--progress-bg:var(--bgColor-success-emphasis);background-color:teal" aria-valuenow="30" aria-valuemin="0"></span></span>',
	itemBare:
		'<span data-component="ProgressBar" class="prc-ProgressBar-ProgressBarContainer-tCYE2" data-progress-display="block" data-progress-bar-size="default"><span data-component="ProgressBar.Item" class="prc-ProgressBar-ProgressBarItem-mDIlB" role="progressbar" style="--progress-width:0%;--progress-bg:var(--bgColor-success-emphasis)" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100"></span></span>'
};

export type BarProps = ComponentProps<typeof Bar>;

// Each case: the ProgressBar's props, and its items'.
export const bars: Record<keyof typeof primerMarkup, BarProps> = {
	empty: {},
	zero: { progress: 0 },
	number: { progress: 50 },
	string: { progress: '66' },
	decimal: { progress: 66.7 },
	decimalString: { progress: '66.7' },
	negative: { progress: -5 },
	over: { progress: 120 },
	words: { progress: 'half' },
	small: { progress: 50, barSize: 'small' },
	large: { progress: 50, barSize: 'large' },
	inline: { progress: 50, inline: true, style: 'width:100px' },
	color: { progress: 50, bg: 'danger.emphasis' },
	shortColor: { progress: 50, bg: 'accent' },
	noColor: { progress: 50, bg: '' },
	animated: { progress: 50, animated: true },
	notAnimated: { progress: 50, animated: false },
	labelled: { progress: 50, 'aria-label': 'Upload', 'aria-valuenow': 7, 'aria-valuetext': 'seven' },
	labelledby: { progress: 50, 'aria-labelledby': 'name' },
	describedby: { progress: 50, 'aria-label': 'Upload', 'aria-describedby': 'name' },
	custom: {
		progress: 50,
		class: 'mine',
		id: 'me',
		title: 'Upload',
		'data-component': 'Mine',
		style: 'color:red'
	},
	items: {
		'aria-label': 'All',
		items: [
			{ progress: 30, 'aria-label': 'Done', bg: 'success.emphasis' },
			{ progress: 20, 'aria-labelledby': 'name', bg: 'danger.emphasis' }
		]
	},
	itemText: { items: [{ progress: 30, text: '30%' }] },
	itemsAnimated: { animated: true, items: [{ progress: 30, 'aria-label': 'Done' }] },
	itemCustom: {
		items: [
			{
				progress: 30,
				class: 'mine',
				style: 'background-color:teal',
				id: 'it',
				role: 'none',
				'aria-valuemax': 60,
				'data-animated': true
			}
		]
	},
	itemBare: { items: [{}] }
};

// Primer's markup with its CSS modules' hashed class names as this port names them, and, where the
// port departs from it, with what the port draws instead.
export function asPorted(markup: string, shape?: string) {
	const ported = markup.replace(/prc-ProgressBar-([A-Za-z]+)-[\w-]{5}(?=[ "])/g, '$1');
	if (shape === 'labelledby' || shape === 'describedby') {
		return ported
			.replace(` aria-${shape}="name"`, '')
			.replace(' role="progressbar"', ` role="progressbar" aria-${shape}="name"`);
	}
	if (shape === 'itemsAnimated') {
		return ported.replace(' role="progressbar"', ' role="progressbar" data-animated="true"');
	}
	return ported;
}

// The port's markup, as Avatar's is compared.
export const asDrawn = avatarAsDrawn;
