// Test helpers, outside the package: what Primer draws for an Avatar, and how to compare it with what
// the port draws.
import type { AvatarProps } from '../lib/Avatar/types.js';
import { withoutComments } from './RadioGroupMarkup.js';

export { withSortedAttributes } from './RadioGroupMarkup.js';

// The markup Primer React 38.50.0 draws, from react-dom/server's renderToStaticMarkup, for each
// case in `avatars`, which logged nothing.
export const primerMarkup = {
	plain:
		'<img data-component="Avatar" class="prc-Avatar-Avatar-0xaUi" alt="" width="20" height="20" style="--avatarSize-regular:20px" src="primer.png"/>',
	alt: '<img data-component="Avatar" class="prc-Avatar-Avatar-0xaUi" alt="mona" width="20" height="20" style="--avatarSize-regular:20px" src="primer.png"/>',
	size: '<img data-component="Avatar" class="prc-Avatar-Avatar-0xaUi" alt="" width="40" height="40" style="--avatarSize-regular:40px" src="primer.png"/>',
	square:
		'<img data-component="Avatar" class="prc-Avatar-Avatar-0xaUi" alt="" data-square="" width="48" height="48" style="--avatarSize-regular:48px" src="primer.png"/>',
	round:
		'<img data-component="Avatar" class="prc-Avatar-Avatar-0xaUi" alt="" width="20" height="20" style="--avatarSize-regular:20px" src="primer.png"/>',
	responsive:
		'<img data-component="Avatar" class="prc-Avatar-Avatar-0xaUi" alt="" data-responsive="" style="--avatarSize-narrow:16px;--avatarSize-regular:32px;--avatarSize-wide:48px" src="primer.png"/>',
	responsiveInPart:
		'<img data-component="Avatar" class="prc-Avatar-Avatar-0xaUi" alt="" data-responsive="" style="--avatarSize-narrow:16px;--avatarSize-regular:32px" src="primer.png"/>',
	custom:
		'<img data-component="Mine" class="mine prc-Avatar-Avatar-0xaUi" alt="" width="99" height="20" style="--avatarSize-regular:20px;color:red" src="primer.png" id="me" title="Mona"/>'
};

// Each case: the Avatar's props.
export const avatars: Record<keyof typeof primerMarkup, AvatarProps> = {
	plain: { src: 'primer.png' },
	alt: { src: 'primer.png', alt: 'mona' },
	size: { src: 'primer.png', size: 40 },
	square: { src: 'primer.png', square: true, size: 48 },
	round: { src: 'primer.png', square: false },
	responsive: { src: 'primer.png', size: { narrow: 16, regular: 32, wide: 48 } },
	responsiveInPart: { src: 'primer.png', size: { narrow: 16, regular: 32 } },
	custom: {
		src: 'primer.png',
		class: 'mine',
		id: 'me',
		style: 'color:red',
		title: 'Mona',
		'data-component': 'Mine',
		width: 99
	}
};

// Primer's markup with its CSS module's hashed class name as this port names it, and with its img
// closed as a browser closes it.
export function asPorted(markup: string) {
	return markup.replace(/prc-Avatar-Avatar-[\w-]{5}(?=[ "])/g, 'Avatar').replace(/\/>$/, '>');
}

// The port's markup without Svelte's comments, scoping classes and the handlers its server adds, and
// with its styles spaced as React's server spaces them, and its img closed as a browser closes it.
export function asDrawn(markup: string) {
	return withoutComments(markup)
		.replace(/ on(?:load|error)="this\.__e=event"/g, '')
		.replace(/ class="svelte-[a-z0-9]+"/g, '')
		.replace(/ svelte-[a-z0-9]+(?=")/g, '')
		.replace(
			/ style="([^"]*)"/g,
			(_, style: string) => ` style="${style.replace(/\s*([:;])\s*/g, '$1').replace(/;$/, '')}"`
		)
		.replace(/\/>$/, '>');
}
