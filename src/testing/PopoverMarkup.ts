// Test helpers, outside the package: what Primer draws for a Popover, and how to compare it with what
// the port draws.
import type { PopoverContentProps, PopoverProps } from '../lib/Popover/types.js';
import { withoutComments } from './RadioGroupMarkup.js';
import { withStylesInOrder } from './SkeletonBoxMarkup.js';

export { withSortedAttributes } from './RadioGroupMarkup.js';

// The markup Primer React 38.50.0 draws, from react-dom/server's renderToStaticMarkup, for each
// case in `popovers`. It logged nothing.
export const primerMarkup = {
	plain: '<div data-component="Popover" data-caret="top" class="prc-Popover-Popover-7QIH8"></div>',
	closed:
		'<div data-component="Popover" data-caret="top" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="small" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	open: '<div data-component="Popover" data-open="" data-caret="top" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="small" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	relative:
		'<div data-component="Popover" data-open="" data-relative="" data-caret="top" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="small" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'caret-top':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="top" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="small" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'caret-bottom':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="bottom" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="small" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'caret-left':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="left" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="small" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'caret-right':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="right" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="small" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'caret-bottom-left':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="bottom-left" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="small" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'caret-bottom-right':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="bottom-right" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="small" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'caret-top-left':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="top-left" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="small" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'caret-top-right':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="top-right" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="small" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'caret-left-bottom':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="left-bottom" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="small" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'caret-left-top':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="left-top" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="small" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'caret-right-bottom':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="right-bottom" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="small" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'caret-right-top':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="right-top" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="small" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'width-xsmall':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="top" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="xsmall" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'width-small':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="top" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="small" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'width-medium':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="top" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="medium" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'width-large':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="top" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="large" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'width-xlarge':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="top" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="xlarge" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'width-auto':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="top" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="auto" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'height-small':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="top" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="small" data-height="small" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'height-medium':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="top" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="small" data-height="medium" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'height-large':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="top" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="small" data-height="large" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'height-xlarge':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="top" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="small" data-height="xlarge" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'height-auto':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="top" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="small" data-height="auto" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	'height-fit-content':
		'<div data-component="Popover" data-open="" data-relative="" data-caret="top" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="small" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>',
	custom:
		'<div id="one" style="color:red" data-component="Popover" data-open="" data-caret="top" class="mine prc-Popover-Popover-7QIH8"><div data-component="Its" data-width="its" data-height="fit-content" class="its prc-Popover-PopoverContent-2x-Aj" id="two" style="margin-top:8px">Hello!</div></div>',
	contentAlone:
		'<div data-component="Popover.Content" data-width="small" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">x</div>',
	openFalse:
		'<div data-component="Popover" data-caret="top" class="prc-Popover-Popover-7QIH8"><div data-component="Popover.Content" data-width="small" data-height="fit-content" class="prc-Popover-PopoverContent-2x-Aj">Hello!</div></div>'
};

// A case: the props of the Popover and of its Popover.Content, either of which `null` leaves out, and
// the text in it.
export interface PopoverCase {
	popover?: PopoverProps | null;
	content?: PopoverContentProps | null;
	text?: string;
}

export const popovers: Record<keyof typeof primerMarkup, PopoverCase> = {
	plain: { content: null },
	closed: {},
	open: { popover: { open: true } },
	relative: { popover: { open: true, relative: true } },
	'caret-top': { popover: { open: true, relative: true, caret: 'top' } },
	'caret-bottom': { popover: { open: true, relative: true, caret: 'bottom' } },
	'caret-left': { popover: { open: true, relative: true, caret: 'left' } },
	'caret-right': { popover: { open: true, relative: true, caret: 'right' } },
	'caret-bottom-left': { popover: { open: true, relative: true, caret: 'bottom-left' } },
	'caret-bottom-right': { popover: { open: true, relative: true, caret: 'bottom-right' } },
	'caret-top-left': { popover: { open: true, relative: true, caret: 'top-left' } },
	'caret-top-right': { popover: { open: true, relative: true, caret: 'top-right' } },
	'caret-left-bottom': { popover: { open: true, relative: true, caret: 'left-bottom' } },
	'caret-left-top': { popover: { open: true, relative: true, caret: 'left-top' } },
	'caret-right-bottom': { popover: { open: true, relative: true, caret: 'right-bottom' } },
	'caret-right-top': { popover: { open: true, relative: true, caret: 'right-top' } },
	'width-xsmall': { popover: { open: true, relative: true }, content: { width: 'xsmall' } },
	'width-small': { popover: { open: true, relative: true }, content: { width: 'small' } },
	'width-medium': { popover: { open: true, relative: true }, content: { width: 'medium' } },
	'width-large': { popover: { open: true, relative: true }, content: { width: 'large' } },
	'width-xlarge': { popover: { open: true, relative: true }, content: { width: 'xlarge' } },
	'width-auto': { popover: { open: true, relative: true }, content: { width: 'auto' } },
	'height-small': { popover: { open: true, relative: true }, content: { height: 'small' } },
	'height-medium': { popover: { open: true, relative: true }, content: { height: 'medium' } },
	'height-large': { popover: { open: true, relative: true }, content: { height: 'large' } },
	'height-xlarge': { popover: { open: true, relative: true }, content: { height: 'xlarge' } },
	'height-auto': { popover: { open: true, relative: true }, content: { height: 'auto' } },
	'height-fit-content': {
		popover: { open: true, relative: true },
		content: { height: 'fit-content' }
	},
	custom: {
		popover: {
			open: true,
			class: 'mine',
			id: 'one',
			style: 'color: red',
			'data-component': 'Mine',
			'data-open': 'mine',
			'data-caret': 'mine'
		},
		content: {
			class: 'its',
			id: 'two',
			style: 'margin-top: 8px',
			'data-component': 'Its',
			'data-width': 'its'
		}
	},
	contentAlone: { popover: null, text: 'x' },
	openFalse: { popover: { open: false, relative: false } }
};

// Primer's markup with its CSS modules' hashed class names as this port names them.
export function asPorted(markup: string) {
	return withStylesInOrder(markup.replace(/prc-Popover-([A-Za-z]+)-[\w-]{5}(?=")/g, '$1'));
}

// The port's markup without Svelte's comments and scoping class, and the class that names a caret.
export function asDrawn(markup: string) {
	return withStylesInOrder(
		withoutComments(markup)
			.replace(/ svelte-[a-z0-9]+(?=")/g, '')
			.replace(/ caret-[a-z-]+(?=")/g, '')
	);
}
