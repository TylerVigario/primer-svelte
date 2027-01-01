// Test helpers, outside the package: what Primer draws for a ToggleSwitch, and how to compare it with what the
// port draws.
import { withoutComments } from './RadioGroupMarkup.js';
import markup from './ToggleSwitchMarkup.json';

/** The markup Primer React 38.50.0 draws in Chromium for each case in `switches`. */
export const primerMarkup: Record<string, string> = markup;

const words = { buttonLabelOn: 'Shown to everyone', buttonLabelOff: 'Hidden' };

/** The props of each ToggleSwitch, apart from the id of its name. */
export const switches = {
	off: {},
	on: { defaultChecked: true },
	'on, as the app has it': { checked: true },
	disabled: { disabled: true },
	'on and disabled': { disabled: true, defaultChecked: true },
	small: { size: 'small' },
	'small and on': { size: 'small', defaultChecked: true },
	'small and disabled': { size: 'small', disabled: true },
	loading: { loading: true },
	'loading and on': { loading: true, defaultChecked: true },
	'text after it': { statusLabelPosition: 'end' },
	'text after it, on': { statusLabelPosition: 'end', defaultChecked: true },
	'text after it, loading': { statusLabelPosition: 'end', loading: true },
	words,
	'words, on': { ...words, defaultChecked: true },
	'words after it': { ...words, statusLabelPosition: 'end' },
	described: { 'aria-describedby': 'caption' },
	'described and loading': { 'aria-describedby': 'caption', loading: true },
	'announced at once': { loading: true, loadingLabelDelay: 0, loadingLabel: 'Saving' },
	submits: { buttonType: 'submit' },
	resets: { buttonType: 'reset' },
	'own attributes': { id: 'mine', class: 'mine', title: 'Theirs', 'data-testid': 'switch' }
} as const;

/** The switches drawn on the server. */
export const served = [
	switches.off,
	switches.on,
	switches['small and disabled'],
	switches['described and loading'],
	switches['words after it']
];

/** Primer's markup as the port draws it, with an id of its own for what is announced. */
export function asPorted(html: string) {
	return inOrder(
		html
			.replace(/prc-(?:src|Spinner|ToggleSwitch)-(\w+?)-[\w-]{5}(?=[ "])/g, '$1')
			.replace(/\bloadingLabel\b/g, 'generated')
	);
}

/** The port's markup without Svelte's comments and scoping classes, and what keeps its spinners in step. */
export function asDrawn(html: string) {
	return inOrder(
		withoutComments(html)
			.replace(/ class="svelte-[a-z0-9]+"/g, '')
			.replace(/ svelte-[a-z0-9]+(?=")/g, '')
			.replace(/(?<=[" ])[cs]\d+(?=[" ])/g, 'generated')
			.replace(/ style="animation-delay: [^"]*"/g, '')
	);
}

/** The markup with the attributes of each element in the order of their names, and no space around text. */
function inOrder(html: string) {
	const box = document.createElement('div');
	box.innerHTML = html;
	for (const element of box.querySelectorAll('*')) {
		const attributes = [...element.attributes].sort((a, b) => (a.name < b.name ? -1 : 1));
		for (const { name } of attributes) element.removeAttribute(name);
		for (const { name, value } of attributes) element.setAttribute(name, value);
	}
	const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
	const texts: Text[] = [];
	while (walker.nextNode()) texts.push(walker.currentNode as Text);
	for (const text of texts) text.data = text.data.trim();
	return box.innerHTML;
}
