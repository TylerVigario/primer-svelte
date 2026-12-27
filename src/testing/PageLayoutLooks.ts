// Test helpers, outside the package: how a PageLayout is drawn, to compare Primer's markup under
// Primer's stylesheet with the port.
import primerStyles from './PageLayoutPrimer.css?raw';

/**
 * Primer's stylesheet, to put in the page for its markup, but for the height of the sidebar's wrapper,
 * which PageLayoutSidebar.svelte departs from: several of Primer's stories set it to auto, too.
 */
export const primerSheet = Object.assign(document.createElement('style'), {
	textContent: primerStyles.replace(/(SidebarWrapper-[\w-]+\s*\{[^{}]*?)height:\s*100%;?/, '$1')
});

// Every property Primer's stylesheet sets, but the custom ones.
function propertiesIn(rules: CSSRuleList, names = new Set<string>()) {
	for (const rule of rules) {
		if (rule instanceof CSSStyleRule)
			for (const name of rule.style) if (!name.startsWith('--')) names.add(name);
		if (rule instanceof CSSGroupingRule || rule instanceof CSSStyleRule)
			propertiesIn(rule.cssRules, names);
	}
	return names;
}

/** How an element and all in it are drawn, by those properties, and where, from the element's corner. */
export function looks(root: Element) {
	const sheet = new CSSStyleSheet();
	sheet.replaceSync(primerStyles);
	const names = [...propertiesIn(sheet.cssRules)];
	const from = root.getBoundingClientRect();
	return [root, ...root.querySelectorAll('*')].map((element) => {
		const [style, box] = [getComputedStyle(element), element.getBoundingClientRect()];
		return {
			of: element.className.replace(/prc-PageLayout-|-[\w-]{5}(?= |$)| ?svelte-\w+/g, ''),
			box: [box.x - from.x, box.y - from.y, box.width, box.height].map((n) => n.toFixed(1)),
			...Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name)]))
		};
	});
}
