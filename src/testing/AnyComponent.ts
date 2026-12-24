import type { Component } from 'svelte';

export type Ref = Element | null | undefined;

/** A component that takes a ref, whatever else it takes. */
export type AnyComponent = Component<Record<string, unknown> & { ref?: Ref }, object, 'ref'>;
