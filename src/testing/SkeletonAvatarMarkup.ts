// Test helpers, outside the package: what Primer draws for a SkeletonAvatar, and how to compare it with
// what the port draws.
import type { SkeletonAvatarProps } from '../lib/SkeletonAvatar/types.js';
import { withoutComments } from './RadioGroupMarkup.js';
import { withStylesInOrder } from './SkeletonBoxMarkup.js';

export { withSortedAttributes } from './RadioGroupMarkup.js';

// The markup Primer React 38.50.0 draws, from react-dom/server's renderToStaticMarkup, for each
// case in `skeletonAvatars`. It logged nothing.
export const primerMarkup = {
	plain:
		'<div class="prc-SkeletonAvatar-SkeletonAvatar-IS5NT prc-Skeleton-skeleton-Hkezl" data-component="SkeletonAvatar" style="--avatarSize-regular:20px"></div>',
	size: '<div class="prc-SkeletonAvatar-SkeletonAvatar-IS5NT prc-Skeleton-skeleton-Hkezl" data-component="SkeletonAvatar" style="--avatarSize-regular:48px"></div>',
	zero: '<div class="prc-SkeletonAvatar-SkeletonAvatar-IS5NT prc-Skeleton-skeleton-Hkezl" data-component="SkeletonAvatar" style="--avatarSize-regular:0px"></div>',
	square:
		'<div class="prc-SkeletonAvatar-SkeletonAvatar-IS5NT prc-Skeleton-skeleton-Hkezl" data-component="SkeletonAvatar" data-square="" style="--avatarSize-regular:20px"></div>',
	bigSquare:
		'<div class="prc-SkeletonAvatar-SkeletonAvatar-IS5NT prc-Skeleton-skeleton-Hkezl" data-component="SkeletonAvatar" data-square="" style="--avatarSize-regular:40px"></div>',
	notSquare:
		'<div class="prc-SkeletonAvatar-SkeletonAvatar-IS5NT prc-Skeleton-skeleton-Hkezl" data-component="SkeletonAvatar" style="--avatarSize-regular:20px"></div>',
	responsive:
		'<div class="prc-SkeletonAvatar-SkeletonAvatar-IS5NT prc-Skeleton-skeleton-Hkezl" data-component="SkeletonAvatar" data-responsive="" style="--avatarSize-narrow:16px;--avatarSize-regular:32px;--avatarSize-wide:56px"></div>',
	narrowOnly:
		'<div class="prc-SkeletonAvatar-SkeletonAvatar-IS5NT prc-Skeleton-skeleton-Hkezl" data-component="SkeletonAvatar" data-responsive="" style="--avatarSize-narrow:16px"></div>',
	regularOnly:
		'<div class="prc-SkeletonAvatar-SkeletonAvatar-IS5NT prc-Skeleton-skeleton-Hkezl" data-component="SkeletonAvatar" data-responsive="" style="--avatarSize-regular:32px"></div>',
	wideOnly:
		'<div class="prc-SkeletonAvatar-SkeletonAvatar-IS5NT prc-Skeleton-skeleton-Hkezl" data-component="SkeletonAvatar" data-responsive="" style="--avatarSize-wide:56px"></div>',
	responsiveSquare:
		'<div class="prc-SkeletonAvatar-SkeletonAvatar-IS5NT prc-Skeleton-skeleton-Hkezl" data-component="SkeletonAvatar" data-responsive="" data-square="" style="--avatarSize-narrow:16px;--avatarSize-regular:32px;--avatarSize-wide:56px"></div>',
	sized:
		'<div class="prc-SkeletonAvatar-SkeletonAvatar-IS5NT prc-Skeleton-skeleton-Hkezl" data-component="SkeletonAvatar" style="height:24px;width:32px;--avatarSize-regular:40px"></div>',
	styled:
		'<div class="prc-SkeletonAvatar-SkeletonAvatar-IS5NT prc-Skeleton-skeleton-Hkezl" data-component="SkeletonAvatar" style="color:red;--avatarSize-regular:20px"></div>',
	custom:
		'<div class="mine prc-SkeletonAvatar-SkeletonAvatar-IS5NT prc-Skeleton-skeleton-Hkezl" id="one" title="Loading" data-component="SkeletonAvatar" style="--avatarSize-regular:20px"></div>',
	children:
		'<div class="prc-SkeletonAvatar-SkeletonAvatar-IS5NT prc-Skeleton-skeleton-Hkezl" data-component="SkeletonAvatar" style="--avatarSize-regular:20px"><b>x</b></div>'
};

// Each case: the SkeletonAvatar's props, and `text`, which it holds in a b.
export const skeletonAvatars: Record<
	keyof typeof primerMarkup,
	SkeletonAvatarProps & { text?: string }
> = {
	plain: {},
	size: { size: 48 },
	zero: { size: 0 },
	square: { square: true },
	bigSquare: { square: true, size: 40 },
	notSquare: { square: false },
	responsive: { size: { narrow: 16, regular: 32, wide: 56 } },
	narrowOnly: { size: { narrow: 16 } },
	regularOnly: { size: { regular: 32 } },
	wideOnly: { size: { wide: 56 } },
	responsiveSquare: { square: true, size: { narrow: 16, regular: 32, wide: 56 } },
	sized: { size: 40, height: 32, width: 32, style: 'height: 24px' },
	styled: { style: 'color: red; --avatarSize-regular: 90px' },
	custom: {
		class: 'mine',
		id: 'one',
		title: 'Loading',
		'data-component': 'Mine',
		'data-square': 'mine'
	},
	children: { text: 'x' }
};

// Primer's markup with its CSS modules' hashed class names as this port names them.
export function asPorted(markup: string) {
	return withStylesInOrder(
		markup.replace(
			'prc-SkeletonAvatar-SkeletonAvatar-IS5NT prc-Skeleton-skeleton-Hkezl',
			'SkeletonAvatar'
		)
	);
}

// The port's markup without Svelte's comments and scoping class.
export function asDrawn(markup: string) {
	return withStylesInOrder(withoutComments(markup).replace(/ svelte-[a-z0-9]+(?=")/g, ''));
}
