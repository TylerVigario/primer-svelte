import TimelineImpl from './Timeline.svelte';
import TimelineActions from './TimelineActions.svelte';
import TimelineAvatar from './TimelineAvatar.svelte';
import TimelineBadge from './TimelineBadge.svelte';
import TimelineBody from './TimelineBody.svelte';
import TimelineBreak from './TimelineBreak.svelte';
import TimelineItem from './TimelineItem.svelte';

/** Primer's Timeline, with its parts as `Timeline.Item` and so on, as Primer exports it. */
export const Timeline: typeof TimelineImpl & {
	Item: typeof TimelineItem;
	Avatar: typeof TimelineAvatar;
	Badge: typeof TimelineBadge;
	Body: typeof TimelineBody;
	Break: typeof TimelineBreak;
	Actions: typeof TimelineActions;
} = Object.assign(TimelineImpl, {
	Item: TimelineItem,
	Avatar: TimelineAvatar,
	Badge: TimelineBadge,
	Body: TimelineBody,
	Break: TimelineBreak,
	Actions: TimelineActions
});
