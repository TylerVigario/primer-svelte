// Test helpers, outside the package: what Primer draws for a Tooltip, and how to compare it with what
// the port draws.
import type { ClassValue } from 'svelte/elements';
import type { TooltipPopupProps, TooltipProps, TooltipRootProps } from '../lib/Tooltip/types.js';
import { asDrawn as asHintDrawn, asPorted as asHintPorted } from './KeybindingHintMarkup.js';
import markup from './TooltipMarkup.json';

/** A Tooltip and the attributes it has, or its parts, around a button that says Go and what it shows. */
export type TooltipCase =
	| { tooltip: Omit<TooltipProps, 'children'> }
	| {
			root: TooltipRootProps;
			trigger: { as?: 'a'; class?: ClassValue; [attribute: string]: unknown };
			popup: Omit<TooltipPopupProps, 'children'>;
			text?: string;
	  };

/**
 * The markup Primer React 38.50.0 has drawn in Chromium, on Linux, for each case in `tooltips`, before
 * it opens. It logged nothing.
 */
export const primerMarkup: Record<string, string> = markup;

export const tooltips: Record<string, TooltipCase> = {
	plain: { tooltip: { text: 'More' } },
	label: { tooltip: { text: 'More', type: 'label' } },
	'direction-n': { tooltip: { text: 'More', direction: 'n' } },
	'direction-ne': { tooltip: { text: 'More', direction: 'ne' } },
	'direction-e': { tooltip: { text: 'More', direction: 'e' } },
	'direction-se': { tooltip: { text: 'More', direction: 'se' } },
	'direction-s': { tooltip: { text: 'More', direction: 's' } },
	'direction-sw': { tooltip: { text: 'More', direction: 'sw' } },
	'direction-w': { tooltip: { text: 'More', direction: 'w' } },
	'direction-nw': { tooltip: { text: 'More', direction: 'nw' } },
	id: { tooltip: { text: 'More', id: 'mine' } },
	attributes: {
		tooltip: {
			text: 'More',
			class: 'mine',
			title: 'Mine',
			role: 'note',
			'aria-hidden': false,
			'data-component': 'Mine',
			'data-direction': 'mine'
		}
	},
	empty: { tooltip: { text: '' } },
	emptyLabel: { tooltip: { text: '', type: 'label' } },
	shortcut: { tooltip: { text: 'More', keybindingHint: 'Control+K' } },
	shortcutLabel: { tooltip: { text: 'More', type: 'label', keybindingHint: 'Control+K' } },
	shortcuts: { tooltip: { text: 'More', keybindingHint: ['Control+K', 'Control+Shift+K x'] } },
	shortcutAlone: { tooltip: { text: '', keybindingHint: 'Control+K' } },
	shortcutsAlone: { tooltip: { text: '', keybindingHint: ['K', 'X'] } },
	shortcutNamed: {
		tooltip: {
			text: 'More',
			id: 'mine',
			type: 'label',
			keybindingHint: 'Control+K',
			'aria-label': 'Named'
		}
	},
	noShortcut: { tooltip: { text: 'More', keybindingHint: [] } },
	emptyShortcuts: { tooltip: { text: 'More', keybindingHint: ['', ' '] } },
	disabled: { tooltip: { text: 'More', _privateDisableTooltip: true } },
	parts: { root: {}, trigger: {}, popup: {} },
	partsLabel: { root: { type: 'label' }, trigger: {}, popup: {} },
	partsRootId: { root: { id: 'root' }, trigger: {}, popup: { id: 'popup' } },
	partsPopupId: { root: {}, trigger: {}, popup: { id: 'popup' } },
	partsShortcut: { root: {}, trigger: {}, popup: { id: 'popup', keybindingHint: 'Control+K' } },
	partsShortcutNamed: {
		root: { type: 'label' },
		trigger: {},
		popup: { id: 'popup', keybindingHint: 'Control+K', 'aria-label': 'Named' }
	},
	partsDirection: { root: {}, trigger: {}, popup: { direction: 'ne' } },
	partsAttributes: {
		root: {},
		trigger: {
			class: 'mine',
			type: 'submit',
			id: 'one',
			'data-component': 'Mine',
			'aria-describedby': 'note'
		},
		popup: {
			class: 'its',
			title: 'Its',
			role: 'note',
			'aria-hidden': false,
			'data-component': 'Its'
		}
	},
	partsAs: { root: {}, trigger: { as: 'a', href: '#one' }, popup: { as: 'div' } },
	partsEmpty: { root: {}, trigger: {}, popup: {}, text: '' },
	partsBlank: { root: {}, trigger: {}, popup: {}, text: ' ' },
	partsDisabled: { root: { disabled: true }, trigger: {}, popup: {} }
};

/** The cases Primer's doesn't open. */
export const staysClosed = [
	'empty',
	'emptyLabel',
	'disabled',
	'partsEmpty',
	'partsBlank',
	'partsDisabled'
];

/** Primer's markup with its CSS modules' hashed class names, and its generated ids, as the port has them. */
export function asPorted(html: string) {
	return asHintPorted(html)
		.replace(/prc-TooltipV2-Trigger-[\w-]{5}(?=[ "])/g, 'TooltipTrigger')
		.replace(/prc-TooltipV2-(\w+)-[\w-]{5}(?=[ "])/g, '$1')
		.replace(/"_r_\w+_"/g, '"generated"');
}

/** The port's markup without Svelte's comments and scoping class, and its generated ids. */
export function asDrawn(html: string) {
	return asHintDrawn(html).replace(/"[cs]\d+"/g, '"generated"');
}
