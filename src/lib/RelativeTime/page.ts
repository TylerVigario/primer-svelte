import { createSubscriber } from 'svelte/reactivity';

/**
 * Has what calls it run again when the page changes what a RelativeTime reads of it. However many
 * there are, one observer serves them all.
 */
export const followPage = createSubscriber((update) => {
	const observer = new MutationObserver(update);
	for (const element of [document.documentElement, document.body]) {
		observer.observe(element, {
			attributeFilter: ['data-prefers-absolute-time', 'hour-cycle', 'lang', 'time-zone']
		});
	}
	return () => observer.disconnect();
});

/** Whether the page asks for dates in place of relative times, as on GitHub. */
export const prefersAbsolute = () =>
	[document.documentElement, document.body].some(
		(element) => element.getAttribute('data-prefers-absolute-time') === 'true'
	);
