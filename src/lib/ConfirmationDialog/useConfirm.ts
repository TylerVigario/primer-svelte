// Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
// packages/react/src/ConfirmationDialog/useConfirm.ts, in github.com/primer/react.
//
// It leaves out the BaseStyles around the dialog, which the app has around its own.
//
// It departs from Primer in that:
// - a question goes with the component that asks it, and the answer is then no. Primer's stays on the page
//   (known to Primer: issue 7934), and can still be confirmed.
// - it is drawn where the overlays of that component are, with that component's contexts, so that it has the
//   colors and the direction of the text there. Primer's is at the end of the body, with no contexts.
import { getAllContexts, mount, onDestroy, unmount } from 'svelte';
import { findPortalRoot } from '../Portal/findPortalRoot.js';
import { getPortalContext } from '../Portal/PortalContext.js';
import Question from './Question.svelte';
import type { ConfirmOptions } from './types.js';

/**
 * Returns a function that asks the user to confirm something in a ConfirmationDialog, and resolves with
 * whether they did. Call `useConfirm` in the component's script, and what it returns wherever the component
 * asks:
 *
 * ```ts
 * const confirm = useConfirm();
 *
 * async function remove() {
 * 	const isSure = await confirm({ title: 'Delete the branch?', content: "It can't be restored." });
 * 	if (isSure) await deleteBranch();
 * }
 * ```
 *
 * A question that is still open as the component goes is taken off the page with it, and resolves with `false`.
 */
export function useConfirm(): (options: ConfirmOptions) => Promise<boolean> {
	const context = getAllContexts();
	const portalContext = getPortalContext();
	const dismissals = new Set<() => void>();
	let isGone = false;

	onDestroy(() => {
		isGone = true;
		for (const dismiss of dismissals) dismiss();
	});

	return ({ content, ...options }) =>
		new Promise((resolve) => {
			if (isGone) return resolve(false);

			const answer = (isConfirmed: boolean) => {
				dismissals.delete(dismiss);
				void unmount(question);
				resolve(isConfirmed);
			};
			const dismiss = () => answer(false);
			const question = mount(Question, {
				target: findPortalRoot(portalContext.portalContainerName),
				context,
				props: { ...options, content, onClose: (gesture) => answer(gesture === 'confirm') }
			});
			dismissals.add(dismiss);
		});
}
