import { describe, expect, it } from 'vitest';
import { fitCrumbs } from './fitCrumbs.js';

const others = { plain: 15, collapsed: 16, button: 28 };

/** Which crumbs of a width are in the row, by their places, for a room. */
function shown(widths: number[], room: number, withRoot = false) {
	const { collapsed, isRootShown, inMenu } = fitCrumbs({ widths, others, room, withRoot });
	const places = widths.map((_, place) => place);
	const row = places.filter((place) => place >= collapsed || (place === 0 && isRootShown));
	expect(row.length + inMenu).toBe(widths.length);
	return `${row.join(' ')}${inMenu ? ` +${inMenu}` : ''}`;
}

const crumbs = (count: number) => Array<number>(count).fill(100);

describe('fitCrumbs', () => {
	it.each([
		[0, ''],
		[1, '0'],
		[4, '0 1 2 3'],
		[5, '1 2 3 4 +1'],
		[9, '5 6 7 8 +5']
	])('has the last four of %i crumbs in the row, however much room there is', (count, row) => {
		expect(shown(crumbs(count), 5000)).toBe(row);
		expect(shown(crumbs(count), 0), 'before it is measured').toBe(row);
	});

	it.each([
		[3, '0 1 2'],
		[4, '0 1 2 3'],
		[5, '0 2 3 4 +1'],
		[9, '0 6 7 8 +5']
	])('has the root and the last three of %i crumbs in the row', (count, row) => {
		expect(shown(crumbs(count), 5000, true)).toBe(row);
		expect(shown(crumbs(count), 0, true), 'before it is measured').toBe(row);
	});

	it('has only the last crumb of three or more in a narrow row', () => {
		expect(shown(crumbs(3), 544)).toBe('0 1 2');
		expect(shown(crumbs(3), 543)).toBe('2 +2');
		expect(shown(crumbs(2), 543)).toBe('0 1');
		expect(shown(crumbs(3), 543, true)).toBe('0 1 2');
	});

	it('has as many as there is room for, with their separators and the button', () => {
		// 3 times 200 and 2 separators.
		const wide = [200, 200, 200];
		expect(shown(wide, 630)).toBe('0 1 2');
		expect(shown(wide, 629)).toBe('1 2 +1');
		// 2 times 216 and the button.
		expect(shown([400, 200, 200], 460 + 100)).toBe('1 2 +1');
		expect(shown([400, 290, 290], 612 + 28)).toBe('1 2 +1');
		expect(shown([400, 290, 290], 612 + 27)).toBe('2 +2');
	});

	it('has the root in the menu once only the last crumb has room', () => {
		// 2 times 116 and the button.
		expect(shown(crumbs(3), 260, true)).toBe('0 2 +1');
		expect(shown(crumbs(3), 259, true)).toBe('2 +2');
		expect(shown(crumbs(2), 215, true)).toBe('0 1');
		expect(shown(crumbs(2), 214, true)).toBe('1 +1');
	});

	it('always has the last crumb in the row', () => {
		expect(shown(crumbs(1), 10)).toBe('0');
		expect(shown(crumbs(1), 10, true)).toBe('0');
		expect(shown(crumbs(6), 10)).toBe('5 +5');
		expect(shown(crumbs(6), 10, true)).toBe('5 +5');
	});

	it('has all of them in a row that is as wide as they are, however that is rounded', () => {
		const widths = [200 + 1 / 3, 200 + 2 / 3, 200 + 1 / 7];
		const width = widths.reduce((sum, crumb) => sum + Math.floor(crumb * 60) / 60, 2 * 15);
		expect(shown(widths, width)).toBe('0 1 2');
		expect(shown(widths, width - 0.1)).toBe('1 2 +1');
	});
});
