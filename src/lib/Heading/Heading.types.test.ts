// @primer/react 38.50.0's type tests (packages/react/src/Heading/__tests__/Heading.types.test.tsx),
// case by case, as props for the port's Heading, which svelte-check checks.
import type { ComponentProps } from 'svelte';
import type Heading from './Heading.svelte';

type Props = ComponentProps<typeof Heading>;

export function shouldAcceptCallWithNoProps(): Props {
	return {};
}

export function shouldNotAcceptSystemProps(): Props {
	// @ts-expect-error system props should not be accepted
	return { backgroundColor: 'thistle' };
}

export function shouldNotAcceptInvalidAsProp(): Props {
	// @ts-expect-error as prop should not be accepted
	return { as: 'p' };
}
