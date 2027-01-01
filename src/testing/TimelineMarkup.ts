// Test helpers, outside the package: what Primer draws for a Timeline, and how to compare it with what the
// port draws.
import type {
	TimelineActionsProps,
	TimelineAvatarProps,
	TimelineBadgeProps,
	TimelineBodyProps,
	TimelineBreakProps,
	TimelineItemProps,
	TimelineProps
} from '../lib/Timeline/types.js';
import { withoutComments } from './RadioGroupMarkup.js';
import markup from './TimelineMarkup.json';

/** The markup Primer React 38.50.0 draws, from react-dom/server, for each case in `timelines`. */
export const primerMarkup: Record<string, string> = markup;

type Own<Props> = Omit<Props, 'children' | 'ref'>;

/** An item of a case: its parts, each its props, and the words of its body. Or a break's props. */
export type TimelinePart =
	| { break: Own<TimelineBreakProps> }
	| {
			own?: Own<TimelineItemProps>;
			avatar?: Own<TimelineAvatarProps>;
			badge?: Own<TimelineBadgeProps>;
			words?: string;
			body?: Own<TimelineBodyProps>;
			/** The words of its buttons. */
			buttons?: string[];
			actions?: Own<TimelineActionsProps>;
	  };

export type TimelineCase = { own?: Own<TimelineProps>; parts?: TimelinePart[] };

const long =
	'Said in more words than fit on one line, wherever there is little room for all of them';
const badge = {};
const condensed = { condensed: true };
const variants = [
	...(['accent', 'success', 'attention', 'severe', 'danger'] as const),
	...(['done', 'open', 'closed', 'sponsors'] as const)
];
const three: TimelinePart[] = [
	{ badge, words: 'First' },
	{ badge, words: long },
	{ badge, words: 'Third' }
];
const threeCondensed = three.map((part) => ({ ...part, own: condensed }));

export const timelines: Record<string, TimelineCase> = {
	empty: {},
	plain: { own: { 'aria-label': 'Activity' }, parts: three },
	condensed: { parts: threeCondensed },
	clipped: { own: { clipSidebar: true }, parts: three },
	'clipped at the start': { own: { clipSidebar: 'start' }, parts: three },
	'clipped at the end': { own: { clipSidebar: 'end' }, parts: three },
	'not clipped': { own: { clipSidebar: false }, parts: three },
	'condensed and clipped': { own: { clipSidebar: 'both' }, parts: threeCondensed },
	'one condensed and clipped': { own: { clipSidebar: 'both' }, parts: [threeCondensed[0]] },
	variants: { parts: variants.map((variant) => ({ badge: { variant }, words: variant })) },
	'condensed variant': { parts: [{ own: condensed, badge: { variant: 'done' }, words: 'Done' }] },
	avatars: {
		own: { clipSidebar: true },
		parts: [
			{ avatar: {}, badge, words: 'First' },
			{ avatar: {}, badge, words: 'Second' },
			{ own: condensed, avatar: {}, badge, words: 'Third' }
		]
	},
	'condensed avatar first': {
		own: { clipSidebar: true },
		parts: [{ own: condensed, avatar: {}, badge, words: 'First' }]
	},
	actions: {
		parts: [
			{ badge, words: 'First', buttons: ['View details', 'Revert'] },
			{ own: condensed, badge, words: long, buttons: ['Compare'] },
			{ words: 'Third', buttons: ['Compare'] }
		]
	},
	'without badges': { parts: [{ words: 'First' }, { own: condensed, words: 'Second' }, three[2]] },
	broken: {
		parts: [three[0], { break: {} }, three[1], { break: {} }, threeCondensed[2], { break: {} }]
	},
	'own attributes': {
		own: { class: 'mine', id: 'list', start: 3, reversed: true },
		parts: [
			{
				own: { class: 'item', id: 'item', value: 4 },
				avatar: { class: 'avatar', id: 'avatar' },
				badge: { class: 'badge', id: 'badge', variant: 'open' },
				words: 'First',
				body: { class: 'body', id: 'body' },
				buttons: ['Revert'],
				actions: { class: 'actions', id: 'actions' }
			},
			{ break: { class: 'break', id: 'break' } }
		]
	}
};

/** The cases drawn on the server. */
export const served = ['clipped', 'actions', 'broken', 'own attributes'];

/** Primer's markup as the port draws it: its CSS modules' hashed class names without the hash. */
export function asPorted(html: string) {
	return html.replace(/prc-Timeline-(\w+?)-[\w-]{5}(?=[ "])/g, '$1');
}

/** The port's markup without Svelte's comments and scoping classes, and without the space between its parts. */
export function asDrawn(html: string) {
	return withoutComments(html)
		.replace(/ class="svelte-[a-z0-9]+"/g, '')
		.replace(/ svelte-[a-z0-9]+(?=")/g, '')
		.replace(/(?<=>)\s+|\s+(?=<)/g, '');
}
