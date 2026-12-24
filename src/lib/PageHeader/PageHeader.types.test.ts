// @primer/react 38.50.0's type tests (packages/react/src/PageHeader/PageHeader.types.test.tsx),
// case by case, as props for the port's components, which svelte-check checks, and as calls of
// the generic ParentLink, which it checks the way it checks a ParentLink drawn in markup.
import type { ComponentProps } from 'svelte';
import type { MouseEventHandler } from 'svelte/elements';
import { PageHeader } from './index.js';

type RootProps = ComponentProps<typeof PageHeader>;
type PartProps = ComponentProps<typeof PageHeader.ContextArea>;
type TitleProps = ComponentProps<typeof PageHeader.Title>;
type TitleAreaProps = ComponentProps<typeof PageHeader.TitleArea>;
type NavigationProps = ComponentProps<typeof PageHeader.Navigation>;

declare const internal: unknown;

export function titleAcceptsHeadingProps(): TitleProps {
	return {
		id: 'project-title',
		'aria-describedby': 'description',
		tabindex: -1,
		onclick: (event) => exactly<ClickOn<HTMLHeadingElement>>()(event, true)
	};
}

export function titleAcceptsHeadingRef(ref: HTMLHeadingElement): TitleProps {
	return { ref };
}

export function titleOnlyAcceptsHeadingElements(): TitleProps {
	// @ts-expect-error titles must render a heading
	return { as: 'div' };
}

// PageHeader
export function acceptsAsProp(): RootProps {
	return { role: 'banner', as: 'header' };
}

export function shouldOnlyAllowValidValuesForAsProp(): RootProps {
	// @ts-expect-error as prop should have one of the valid values
	return { role: 'banner', as: 'something' };
}

export function acceptsAriaLabelProp(): RootProps {
	return { role: 'banner', 'aria-label': 'Page Header' };
}

export function childrenShouldAcceptHiddenProp(): PartProps {
	return { hidden: { narrow: true } };
}

export function hiddenPropAcceptsBooleanValues(): PartProps {
	return { hidden: true };
}

export function hiddenPropShouldNotAcceptStringValues(): PartProps {
	// @ts-expect-error hidden prop shouldn't accept string
	return { hidden: 'true' };
}

export function hiddenPropShouldNotAcceptInvalidKeys(): PartProps {
	// @ts-expect-error hidden prop shouldn't accept invalid keys
	return { hidden: { somethinginValid: true } };
}

// Beyond Primer's tests.

export function parentLinkTypesAnAnchorsEventsWhenNoElementIsNamed() {
	return PageHeader.ParentLink(internal, {
		href: '/',
		hidden: { narrow: false, regular: true },
		onclick: (event) => exactly<ClickOn<HTMLAnchorElement>>()(event, true)
	});
}

export function parentLinkTakesALinksOwnProps() {
	return PageHeader.ParentLink(internal, { href: '/', muted: false, inline: true });
}

export function titleAreaTakesAResponsiveVariant(): TitleAreaProps {
	return { variant: { narrow: 'large', regular: 'medium' } };
}

export function titleAreaTakesOnlyItsVariants(): TitleAreaProps {
	// @ts-expect-error a TitleArea is large, medium or subtitle
	return { variant: 'small' };
}

export function navigationIsANavOrADiv(): NavigationProps {
	// @ts-expect-error a Navigation is a nav or a div
	return { as: 'section' };
}

// Takes a value, and `true` only if its type is exactly the type named.
function exactly<Expected>() {
	return <Actual>(value: Actual, same: Equal<Actual, Expected>) => {
		void [value, same];
	};
}

type ClickOn<Target extends EventTarget> = Parameters<MouseEventHandler<Target>>[0];

type Equal<X, Y> =
	(<T>() => T extends X ? 1 : 2) extends <T>() => T extends Y ? 1 : 2 ? true : false;
