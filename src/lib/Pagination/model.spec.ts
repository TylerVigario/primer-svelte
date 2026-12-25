// @primer/react 38.50.0's own tests of its model
// (packages/react/src/Pagination/PaginationModel.test.tsx), case by case, and one of every list the
// model makes for up to 15 pages.
import { describe, expect, it } from 'vitest';
import { buildPaginationModel } from './model.js';

const first = <T>(array: T[]) => array[0];

const last = <T>(array: T[]) => array[array.length - 1];

describe('Pagination model', () => {
	it.each([true, false])('correctly handles negative pages with showPages=%s', (showPages) => {
		const model = buildPaginationModel(-10, 1, showPages, 1, 2);
		expect(first(model).type).toEqual('PREV');
		expect(first(model).disabled).toBe(true);
		expect(last(model).type).toEqual('NEXT');
		expect(last(model).disabled).toBe(true);
		expect(model.length).toBe(2);
	});

	it.each([true, false])('correctly handles zero pages with showPages=%s', (showPages) => {
		const model = buildPaginationModel(0, 1, showPages, 1, 2);
		expect(first(model).type).toEqual('PREV');
		expect(first(model).disabled).toBe(true);
		expect(last(model).type).toEqual('NEXT');
		expect(last(model).disabled).toBe(true);
		expect(model.length).toBe(2);
	});

	it('correctly handles 1 page', () => {
		const model = buildPaginationModel(1, 1, true, 1, 2);
		expect(first(model).type).toEqual('PREV');
		expect(first(model).disabled).toBe(true);
		expect(last(model).type).toEqual('NEXT');
		expect(last(model).disabled).toBe(true);
		expect(model.length).toBe(3);
	});

	it('correctly handles zero margin pages', () => {
		const model = buildPaginationModel(6, 2, true, 0, 2);

		const expected = [
			{
				type: 'PREV',
				num: 1,
				disabled: false
			},
			{
				type: 'NUM',
				num: 1,
				selected: false,
				precedesBreak: false
			},
			{
				type: 'NUM',
				num: 2,
				selected: true,
				precedesBreak: false
			},
			{
				type: 'NUM',
				num: 3,
				selected: false,
				precedesBreak: false
			},
			{
				type: 'NUM',
				num: 4,
				selected: false,
				precedesBreak: false
			},
			{
				type: 'NUM',
				num: 5,
				selected: false,
				precedesBreak: false
			},
			{
				type: 'NUM',
				num: 6,
				selected: false,
				precedesBreak: false
			},
			{
				type: 'NEXT',
				num: 3,
				disabled: false
			}
		];

		expect(model).toMatchObject(expected);
	});

	it('correctly handles zero surrounding pages', () => {
		const model = buildPaginationModel(7, 4, true, 1, 0);

		const expected = [
			{
				type: 'PREV',
				num: 3,
				disabled: false
			},
			{
				type: 'NUM',
				num: 1,
				selected: false,
				precedesBreak: true
			},
			{
				type: 'BREAK',
				num: 2
			},
			{
				type: 'NUM',
				num: 4,
				selected: true,
				precedesBreak: true
			},
			{
				type: 'BREAK',
				num: 5
			},
			{
				type: 'NUM',
				num: 7,
				selected: false,
				precedesBreak: false
			},
			{
				type: 'NEXT',
				num: 5,
				disabled: false
			}
		];

		expect(model).toMatchObject(expected);
	});

	it('correctly handles zero margin and surrounding pages', () => {
		const model = buildPaginationModel(50, 3, true, 0, 0);

		const expected = [
			{
				type: 'PREV',
				num: 2,
				disabled: false
			},
			{
				type: 'BREAK',
				num: 1
			},
			{
				type: 'NUM',
				num: 3,
				selected: true,
				precedesBreak: true
			},
			{
				type: 'BREAK',
				num: 4
			},
			{
				type: 'NEXT',
				num: 4,
				disabled: false
			}
		];

		expect(model).toMatchObject(expected);
	});

	it('sets disabled on prev links', () => {
		const model1 = buildPaginationModel(10, 1, true, 1, 2);
		expect(first(model1).type).toEqual('PREV');
		expect(first(model1).disabled).toBe(true);

		const model2 = buildPaginationModel(10, 2, true, 1, 2);
		expect(first(model2).type).toEqual('PREV');
		expect(first(model2).disabled).toBe(false);
	});

	it('sets disabled on next links', () => {
		const model1 = buildPaginationModel(10, 10, true, 1, 2);
		expect(last(model1).type).toEqual('NEXT');
		expect(last(model1).disabled).toBe(true);

		const model2 = buildPaginationModel(10, 9, true, 1, 2);
		expect(last(model2).type).toEqual('NEXT');
		expect(last(model2).disabled).toBe(false);
	});

	it('sets the page number for prev and next links', () => {
		const model = buildPaginationModel(10, 5, true, 1, 2);
		expect(first(model).num).toEqual(4);
		expect(last(model).num).toEqual(6);
	});

	it('ensures margin pages on the left', () => {
		const model = buildPaginationModel(10, 10, true, 2, 0);
		const slice = model.slice(0, 5);

		const expected = [
			{ type: 'PREV', num: 9 },
			{ type: 'NUM', num: 1 },
			{ type: 'NUM', num: 2 },
			{ type: 'BREAK' },
			{ type: 'NUM' }
		];

		expect(slice).toMatchObject(expected);
	});

	it('ensures margin pages on the right', () => {
		const model = buildPaginationModel(10, 1, true, 2, 0);
		const slice = model.slice(-5);

		const expected = [
			{ type: 'NUM', precedesBreak: true },
			{ type: 'BREAK' },
			{ type: 'NUM', num: 9 },
			{ type: 'NUM', num: 10 },
			{ type: 'NEXT', num: 2 }
		];

		expect(slice).toMatchObject(expected);
	});

	it('ensures that the current page is surrounded by the right number of pages', () => {
		const model = buildPaginationModel(10, 5, true, 1, 1);
		const expected = [
			{ type: 'PREV', num: 4 },
			{ type: 'NUM', num: 1, precedesBreak: true },
			{ type: 'BREAK' },
			{ type: 'NUM', num: 4 },
			{ type: 'NUM', num: 5, selected: true },
			{ type: 'NUM', num: 6, precedesBreak: true },
			{ type: 'BREAK' },
			{ type: 'NUM', num: 10 },
			{ type: 'NEXT', num: 6 }
		];
		expect(model).toMatchObject(expected);
	});

	it('adds items to the right if it hits bounds to the left', () => {
		const model = buildPaginationModel(15, 2, true, 1, 1);
		const expected = [
			{ type: 'PREV', num: 1 },
			{ type: 'NUM', num: 1 },
			{ type: 'NUM', num: 2, selected: true },
			{ type: 'NUM', num: 3 },
			// normally with a surround of 1, only 1 and 3 would be shown
			// however, since we don't overlap, the window is extended to 5
			{ type: 'NUM', num: 4 },
			{ type: 'NUM', num: 5, precedesBreak: true },
			{ type: 'BREAK' }
		];
		expect(model.slice(0, 7)).toMatchObject(expected);
	});

	it('adds items to the left if it hits bounds to the right', () => {
		const model = buildPaginationModel(15, 14, true, 1, 1);
		const expected = [
			// normally with a surround of 1, only 13 and 15 would be shown
			// however, since we don't overlap, the window is extended to 11
			{ type: 'BREAK' },
			{ type: 'NUM', num: 11 },
			{ type: 'NUM', num: 12 },
			{ type: 'NUM', num: 13 },
			{ type: 'NUM', num: 14, selected: true },
			{ type: 'NUM', num: 15 },
			{ type: 'NEXT', num: 15 }
		];
		expect(model.slice(-7)).toMatchObject(expected);
	});

	it('adds a page when there would be only one page hidden by the left ellipsis', () => {
		const model = buildPaginationModel(15, 5, true, 1, 2);
		const expected = [
			{ type: 'PREV', num: 4 },
			{ type: 'NUM', num: 1 },
			{ type: 'NUM', num: 2 },
			{ type: 'NUM', num: 3 },
			{ type: 'NUM', num: 4 },
			{ type: 'NUM', num: 5, selected: true },
			{ type: 'NUM', num: 6 },
			{ type: 'NUM', num: 7, precedesBreak: true },
			{ type: 'BREAK' }
		];
		expect(model.slice(0, 9)).toMatchObject(expected);
	});

	it('adds a page when there would be only one page hidden by the right ellipsis', () => {
		const model = buildPaginationModel(15, 11, true, 1, 2);
		const expected = [
			{ type: 'BREAK' },
			{ type: 'NUM', num: 9 },
			{ type: 'NUM', num: 10 },
			{ type: 'NUM', num: 11, selected: true },
			{ type: 'NUM', num: 12 },
			{ type: 'NUM', num: 13 },
			{ type: 'NUM', num: 14 },
			{ type: 'NUM', num: 15 },
			{ type: 'NEXT', num: 12 }
		];
		expect(model.slice(-9)).toMatchObject(expected);
	});

	it('correctly creates breaks next to the next/prev links when margin is 0', () => {
		const model = buildPaginationModel(10, 5, true, 0, 1);
		const expected = [
			{ type: 'PREV' },
			{ type: 'BREAK', num: 1 },
			{ type: 'NUM', num: 4 },
			{ type: 'NUM', num: 5, selected: true },
			{ type: 'NUM', num: 6, precedesBreak: true },
			{ type: 'BREAK', num: 7 },
			{ type: 'NEXT' }
		];
		expect(model).toMatchObject(expected);
	});
});

describe("Pagination model, beyond Primer's tests", () => {
	it('lists the margins, the current page and those around it, once and in order, and hides no single page', () => {
		for (let pageCount = 1; pageCount <= 15; pageCount++)
			for (let currentPage = 1; currentPage <= pageCount; currentPage++)
				for (let margin = 0; margin <= 3; margin++)
					for (let around = 0; around <= 3; around++) {
						const model = buildPaginationModel(pageCount, currentPage, true, margin, around);
						const pages = model.filter(({ type }) => type === 'NUM').map(({ num }) => num);
						const wanted = Array.from({ length: pageCount }, (_, index) => index + 1).filter(
							(n) => n <= margin || n > pageCount - margin || Math.abs(n - currentPage) <= around
						);
						const list = `${pageCount} pages on ${currentPage}, ${margin} and ${around}: ${pages.join()}`;
						expect(pages, list).toEqual([...new Set(pages)].sort((a, b) => a - b));
						expect(pages, list).toEqual(expect.arrayContaining(wanted));
						const edges = [...(pages[0] > 1 ? [0] : []), ...pages, pageCount + 1];
						const gaps = edges.slice(1).map((page, index) => page - edges[index] - 1);
						expect(gaps, list).not.toContain(1);
						const breaks = model.filter(({ type }) => type === 'BREAK');
						expect(breaks, list).toHaveLength(gaps.filter((gap) => gap > 0).length);
					}
	});
});
