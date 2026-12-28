<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): Group in
	packages/react/src/ActionList/Group.tsx, and its styles in Group.module.css, in
	github.com/primer/react.

	It leaves out `title`, which Primer has deprecated for ActionList.GroupHeading, and `variant` and
	`auxiliaryText`, which do nothing without it.

	It departs from Primer in that:
	- in a menu or a listbox, its heading names it by its id. Primer's is named by the heading's children,
	  and so is "[object Object]" where they are anything but text.
	- a `selectionVariant` of false has its items not selected in a menu too. Primer's items are then
	  checkboxes there, that don't say whether they are checked.
	- an `aria-label` of its own names it in a plain list too, where Primer's heading still does, and an
	  `aria-labelledby` names its list, where Primer has it on the li (primer/react issue 9155).
	- in a list whose role is "list", it is as in one without a role. Primer's is as in a menu there.
	- its heading is a snippet, where Primer's group finds it among its children.
	- its classes are Group and GroupList, where Primer's CSS modules give them hashed names, and Svelte
	  adds its scoping class, which makes each rule one class more specific.
-->
<!--
	@component
	Items of an ActionList that belong together, with a heading that names them.
-->
<script lang="ts">
	import {
		createPartId,
		getListContext,
		isPlainList,
		setGroupContext
	} from './ActionListContext.svelte.js';
	import type { ActionListGroupProps } from './types.js';

	let {
		groupHeading,
		selectionVariant,
		role,
		class: className,
		'aria-label': ariaLabel,
		'aria-labelledby': ariaLabelledBy,
		children,
		...rest
	}: ActionListGroupProps = $props();

	const uid = $props.id();
	const headingId = createPartId(() => `${uid}-heading`);
	const list = getListContext();
	const isPlain = $derived(isPlainList(list.role));

	const labelledBy = $derived(
		ariaLabelledBy ?? (groupHeading && !ariaLabel ? headingId.current : undefined)
	);

	setGroupContext({
		get selectionVariant() {
			return selectionVariant;
		},
		get headingId() {
			return headingId.current;
		},
		setOwnHeadingId: headingId.setOwn
	});
</script>

<li
	class={[className, 'Group']}
	data-component="ActionList.Group"
	role={isPlain ? undefined : 'none'}
	{...rest}
>
	{@render groupHeading?.()}
	<ul
		aria-label={ariaLabel}
		aria-labelledby={labelledBy}
		role={role || (isPlain ? undefined : 'group')}
		class="GroupList"
	>
		{@render children?.()}
	</ul>
</li>

<style>
	.Group {
		list-style: none;

		&:not(:first-child) {
			margin-block-start: var(--base-size-8);
		}
	}

	.GroupList {
		padding-inline-start: 0;
	}
</style>
