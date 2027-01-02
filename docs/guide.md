# Guide

How Primer's components are used from Svelte. What each one is for, and how it should look and behave, is in
[Primer's documentation](https://primer.style/product/components/): the names and the props here are Primer React's.
This guide shows how they are written in Svelte, and where that differs.

- [Base styles](#base-styles)
- [Parts given as snippets](#parts-given-as-snippets)
- [Reaching an element](#reaching-an-element)
- [Experimental components](#experimental-components)
- [Octicons](#octicons)
- [Buttons](#buttons)
- [Action lists](#action-lists)
- [Menus](#menus)
- [Action bars](#action-bars)
- [Navigation lists](#navigation-lists)
- [Trees](#trees)
- [Underlined navigation](#underlined-navigation)
- [Breadcrumbs](#breadcrumbs)
- [Segmented controls](#segmented-controls)
- [Switches](#switches)
- [Text fields](#text-fields)
- [Fields that suggest](#fields-that-suggest)
- [Labels](#labels)
- [Timelines](#timelines)
- [Relative times](#relative-times)
- [Opening and closing](#opening-and-closing)
- [Dialogs](#dialogs)
- [Overlays](#overlays)
- [Drawing elsewhere on the page](#drawing-elsewhere-on-the-page)
- [Tooltips](#tooltips)
- [Banners](#banners)
- [Announcements](#announcements)

## Base styles

Primer's components are drawn in the colours, sizes and type of
[`@primer/primitives`](https://primer.style/foundations/primitives/getting-started),
which this package depends on. The [quick start](../README.md#quick-start) shows the
stylesheets an app imports, the attributes that name its themes, and `BaseStyles` at
its root.

`BaseStyles` sets Primer's text, link and focus styles inside it, and Primer's
page-wide rules (`box-sizing`, the body's margin, inputs' colour scheme) once it
is on the page. `--BaseStyles-fontFamily` and `--BaseStyles-lineHeight` change
the type. `color` sets `--BaseStyles-fgColor` in a `style` attribute, as
Primer's does; under a Content Security Policy that refuses inline styles, set
that property from a stylesheet instead.

## Parts given as snippets

Some of Primer React's components pick their parts out of their children:
`RadioGroup` finds its `RadioGroup.Label`, `RadioGroup.Caption` and
`RadioGroup.Validation` there, and `CheckboxGroup` its own. A Svelte component
can't read its children, so here each part is given as a snippet of that name,
holding Primer's part. The component draws each part where Primer's would, and
its other children in the group.

```svelte
<script>
	import { Radio, RadioGroup } from '@tylervigario/primer-svelte';
</script>

<RadioGroup name="size" onchange={(size) => console.log(size)}>
	{#snippet label()}<RadioGroup.Label>Size</RadioGroup.Label>{/snippet}
	{#snippet caption()}<RadioGroup.Caption>Pick one</RadioGroup.Caption>{/snippet}
	<label><Radio value="small" /> Small</label>
	<label><Radio value="large" /> Large</label>
</RadioGroup>
```

## Reaching an element

Where a Primer React component takes a `ref`, the component here has a `ref` to bind, which holds
the element it draws:

```svelte
<script>
	import { Checkbox } from '@tylervigario/primer-svelte';

	let agree = $state();
</script>

<Checkbox bind:ref={agree} />
<button onclick={() => agree.focus()}>Go to the checkbox</button>
```

As with Svelte's `bind:this`, it is set once the component is on the page, so read it in an effect
or an event handler.

## Experimental components

Some of Primer React's components are only in its
[`experimental` entry](https://github.com/primer/react/blob/main/packages/react/src/experimental/index.ts),
as Primer may still change them. They are in an entry of that name here too:

```svelte
<script>
	import { SkeletonText } from '@tylervigario/primer-svelte/experimental';
</script>

<SkeletonText lines={3} />
```

## Octicons

GitHub's icons, one component each, named and drawn as
[`@primer/octicons-react`](https://primer.style/octicons/) does it:

```svelte
<script>
	import { AlertIcon } from '@tylervigario/primer-svelte/octicons';
</script>

<AlertIcon size={24} aria-label="Warning" />
```

An icon is hidden from screen readers unless it is given `aria-label` or
`aria-labelledby`. `size` takes a number of pixels, or `small` (16), `medium`
(32) or `large` (64), and each size is drawn from Octicons' nearest drawing.
`bind:ref` gives the `<svg>`.

An icon sets no `style` attribute: `verticalAlign` is applied by the
component's stylesheet. So icons keep their alignment under a Content Security
Policy that refuses inline styles.

## Buttons

A `Button` does something on the page, and a `LinkButton` goes to another. An `IconButton` has an icon
in place of text. Icons, and all else beside the text, are given as snippets:

```svelte
<script>
	import { Button, IconButton, LinkButton } from '@tylervigario/primer-svelte';
	import { DownloadIcon, SearchIcon } from '@tylervigario/primer-svelte/octicons';

	let saving = $state(false);

	async function save() {
		saving = true;
		await fetch('/save', { method: 'POST' });
		saving = false;
	}
</script>

<Button variant="primary" loading={saving} loadingAnnouncement="Saving" onclick={save}>Save</Button>
<LinkButton href="/report.pdf">
	{#snippet leadingVisual()}<DownloadIcon />{/snippet}
	Report
</LinkButton>
<IconButton aria-label="Search" keybindingHint="/">
	{#snippet icon()}<SearchIcon />{/snippet}
</IconButton>
```

An `IconButton` is named by its `aria-label`, which it shows in a tooltip along with its
`keybindingHint`. With a `description`, it shows that instead.

While it is `loading`, a button shows a spinner, keeps the focus, and does nothing when clicked, so
that it doesn't submit its form twice. Screen readers say its `loadingAnnouncement`.

A `ButtonGroup` joins buttons in one row. As a `toolbar`, with a name, it is one tab stop, and the
arrow keys go from one button to the next:

```svelte
<ButtonGroup role="toolbar" aria-label="Size">
	<Button>Small</Button>
	<Button>Medium</Button>
	<Button>Large</Button>
</ButtonGroup>
```

## Action lists

`ActionList` is a list of things to do or to choose, and what menus are made of. An item is a button, or a
link as an `ActionList.LinkItem`, and what is in it is given as snippets:

```svelte
<script>
	import { ActionList } from '@tylervigario/primer-svelte';
	import { PencilIcon } from '@tylervigario/primer-svelte/octicons';
</script>

<ActionList>
	{#snippet heading()}<ActionList.Heading as="h2">This file</ActionList.Heading>{/snippet}
	<ActionList.Item onSelect={rename}>
		{#snippet leadingVisual()}
			<ActionList.LeadingVisual><PencilIcon /></ActionList.LeadingVisual>
		{/snippet}
		Rename
	</ActionList.Item>
	<ActionList.LinkItem href="/history">History</ActionList.LinkItem>
	<ActionList.Divider />
	<ActionList.Item variant="danger" onSelect={remove}>Delete</ActionList.Item>
</ActionList>
```

With a `role` of `listbox` and a `selectionVariant`, its items are there to be chosen: an item shows and
says that it is while it is `selected`, which the app changes in the item's `onSelect`. The up and down arrows
go from one to the next.

## Menus

`ActionMenu` is a menu that opens from its button, and closes as an item of its `ActionList` is chosen:

```svelte
<script>
	import { ActionList, ActionMenu } from '@tylervigario/primer-svelte';
</script>

<ActionMenu>
	<ActionMenu.Button>Edit</ActionMenu.Button>
	<ActionMenu.Overlay>
		<ActionList>
			<ActionList.Item onSelect={copy}>Copy</ActionList.Item>
			<ActionList.Item onSelect={paste}>Paste</ActionList.Item>
		</ActionList>
	</ActionMenu.Overlay>
</ActionMenu>
```

A button of another kind goes in an `ActionMenu.Anchor`, which hands it the attributes that open the menu. So
does an item that opens a submenu, in an `ActionMenu` among the items of another:

```svelte
<ActionMenu>
	<ActionMenu.Anchor>
		{#snippet children(anchor)}<ActionList.Item {...anchor}>
				Paste special
			</ActionList.Item>{/snippet}
	</ActionMenu.Anchor>
	<ActionMenu.Overlay>
		<ActionList>
			<ActionList.Item onSelect={pasteText}>Text only</ActionList.Item>
		</ActionList>
	</ActionMenu.Overlay>
</ActionMenu>
```

`bind:open` opens it from elsewhere, and an item whose `onSelect` prevents the default of its event leaves it
open.

## Action bars

`ActionBar` is a row of buttons for what is beside it, such as a text field. The ones that its width has no room
for are in a menu at its end, and come back as it gets wider. Its `aria-label` names it:

```svelte
<script>
	import { ActionBar, ActionList } from '@tylervigario/primer-svelte';
	import { BoldIcon, HeadingIcon, ItalicIcon } from '@tylervigario/primer-svelte/octicons';
</script>

<ActionBar aria-label="Formatting">
	<ActionBar.Group>
		<ActionBar.IconButton aria-label="Bold" onclick={bold}>
			{#snippet icon()}<BoldIcon />{/snippet}
		</ActionBar.IconButton>
		<ActionBar.IconButton aria-label="Italic" onclick={italic}>
			{#snippet icon()}<ItalicIcon />{/snippet}
		</ActionBar.IconButton>
	</ActionBar.Group>
	<ActionBar.Divider />
	<ActionBar.Menu aria-label="Headings">
		{#snippet icon()}<HeadingIcon />{/snippet}
		<ActionList.Item onSelect={() => heading(1)}>Heading 1</ActionList.Item>
		<ActionList.Item onSelect={() => heading(2)}>Heading 2</ActionList.Item>
	</ActionBar.Menu>
	<ActionBar.Button onclick={preview}>Preview</ActionBar.Button>
</ActionBar>
```

An `ActionBar.Menu` takes its items as an `ActionMenu` does, where React's takes a list in `items`. While there is
no room for its button, they are in a submenu. They can be drawn there while the button's own menu is not, so
what an item has to remember is best kept outside it.

In the menu, a button has its icon and its name. A click on it there is one on the button, whose `onclick` has the
same event and can prevent its default to leave the menu open. The text of an `ActionBar.Button` is drawn in both
places, so it is best kept without an `id` in it. A group goes into the menu all at once.

`size` and `gap` are for the whole bar. A `disabled` button keeps the focus, and does nothing.

## Navigation lists

`NavList` is a site's menu down the side of a page. The item with `aria-current="page"` is marked as the page
one is on, which the app says. An item with a `NavList.SubNav`, given as a snippet, is a button that shows and
hides the items inside it:

```svelte
<script>
	import { page } from '$app/state';
	import { NavList } from '@tylervigario/primer-svelte';
	import { HomeIcon } from '@tylervigario/primer-svelte/octicons';

	const current = (path) => (page.url.pathname === path ? 'page' : undefined);
</script>

<NavList aria-label="Main">
	<NavList.Item href="/" aria-current={current('/')}>
		{#snippet leadingVisual()}
			<NavList.LeadingVisual><HomeIcon /></NavList.LeadingVisual>
		{/snippet}
		Home
	</NavList.Item>
	<NavList.Item>
		Reports
		{#snippet subNav()}
			<NavList.SubNav>
				<NavList.Item href="/sales" aria-current={current('/sales')}>Sales</NavList.Item>
				<NavList.Item href="/stock" aria-current={current('/stock')}>Stock</NavList.Item>
			</NavList.SubNav>
		{/snippet}
	</NavList.Item>
</NavList>
```

The items inside open by themselves as one of them comes to be the current one, on the server too, and with
`defaultOpen` they start open. With `bind:open`, the app follows whether they are open and changes it, such as to
remember it for the next visit.

A `NavList.Heading`, given as the `heading` snippet, names the list in place of an `aria-label`. A
`NavList.Group` has items under a `title`, and a `NavList.GroupExpand` in it holds back more of them for a "Show
more" button, all at once or in so many `pages`:

```svelte
<script>
	import { NavList } from '@tylervigario/primer-svelte';

	let { projects } = $props();
</script>

<NavList>
	{#snippet heading()}<NavList.Heading>Projects</NavList.Heading>{/snippet}
	<NavList.Group title="Recent">
		<NavList.Item href="/projects/1">Website</NavList.Item>
		<NavList.GroupExpand
			pages={2}
			items={projects.map(({ id, name }) => ({ text: name, href: `/projects/${id}` }))}
		/>
	</NavList.Group>
</NavList>
```

## Trees

`TreeView` is a list of items with items inside them, such as the files in folders. What is inside an item is its
`subTree`, which is off the page while the item is collapsed. With data, a snippet draws the items of one level,
and itself for the next:

```svelte
<script>
	import { TreeView } from '@tylervigario/primer-svelte';
	import { FileIcon } from '@tylervigario/primer-svelte/octicons';

	// Such as [{ path: 'src', name: 'src', files: [{ path: 'src/app.js', name: 'app.js' }] }]
	let { files, current = $bindable() } = $props();
</script>

{#snippet folder()}
	<TreeView.LeadingVisual label="Folder">
		{#snippet children()}<TreeView.DirectoryIcon />{/snippet}
	</TreeView.LeadingVisual>
{/snippet}

{#snippet file()}
	<TreeView.LeadingVisual>
		{#snippet children()}<FileIcon />{/snippet}
	</TreeView.LeadingVisual>
{/snippet}

{#snippet items(files)}
	{#each files as { path, name, files: inside } (path)}
		{#snippet subTree()}
			<TreeView.SubTree>{@render items(inside)}</TreeView.SubTree>
		{/snippet}
		<TreeView.Item
			id={path}
			current={path === current}
			defaultExpanded={current?.startsWith(`${path}/`)}
			onSelect={inside ? undefined : () => (current = path)}
			leadingVisual={inside ? folder : file}
			subTree={inside && subTree}
		>
			{name}
		</TreeView.Item>
	{/each}
{/snippet}

<TreeView aria-label="Files">{@render items(files)}</TreeView>
```

An item expands and collapses as it is pressed, unless it has an `onSelect`, which is called in place of that. Its
chevron still expands it. The items that the current one is inside of don't expand by themselves: `defaultExpanded`
has them start that way. With `bind:expanded`, the app follows whether an item is expanded and changes it.

Each `id` is used once on the page, as it is the item's `id` there. The tree remembers by it which items were
expanded, for when the one around them is expanded again.

With `as="a"` and an `href`, an item is a link, which its chevron doesn't follow.

The `state` of a `TreeView.SubTree` says how far items are that load as they are asked for. Screen readers say when
they are loading and when they are loaded:

```svelte
<script>
	import { TreeView } from '@tylervigario/primer-svelte';

	let { id, load } = $props();

	let names = $state([]);
	let state = $state('initial');

	async function open() {
		if (state === 'loading' || state === 'done') return;
		state = 'loading';
		try {
			names = await load(id);
			state = 'done';
		} catch {
			state = 'error';
		}
	}
</script>

<TreeView.Item {id} onExpandedChange={(isExpanded) => isExpanded && open()}>
	{id}
	{#snippet subTree()}
		<TreeView.SubTree {state}>
			{#if state === 'error'}
				<TreeView.ErrorDialog onRetry={open} onDismiss={() => (state = 'initial')}>
					The files couldn't be loaded.
				</TreeView.ErrorDialog>
			{/if}
			{#each names as name (name)}
				<TreeView.Item id={`${id}/${name}`}>{name}</TreeView.Item>
			{/each}
		</TreeView.SubTree>
	{/snippet}
</TreeView.Item>
```

An item's `secondaryActions` are buttons at its end, for the mouse. The keyboard has them with Ctrl+Shift+U, or
Command+Shift+U on a Mac, which screen readers read out with the item. Other controls in an item are out of the tab
order, so what they do is best given another way as well.

## Underlined navigation

`UnderlineNav` is a row of links to the views of one thing. The items that its width has no room for are in a
menu at its end, and come back as it gets wider. Its `aria-label` names it, and an item's icon is a snippet:

```svelte
<script>
	import { page } from '$app/state';
	import { UnderlineNav } from '@tylervigario/primer-svelte';
	import { CodeIcon } from '@tylervigario/primer-svelte/octicons';

	let { issues } = $props();

	const current = (path) => (page.url.pathname === path ? 'page' : undefined);
</script>

<UnderlineNav aria-label="Repository">
	<UnderlineNav.Item href="/code" aria-current={current('/code')}>
		{#snippet leadingVisual()}<CodeIcon />{/snippet}
		Code
	</UnderlineNav.Item>
	<UnderlineNav.Item href="/issues" aria-current={current('/issues')} counter={issues}>
		Issues
	</UnderlineNav.Item>
</UnderlineNav>
```

An item's label is drawn more than once: a hidden copy keeps room for it in bold, and the menu draws it again. It is
best kept to text, without an `id` in it.

`loadingCounters` keeps the place of the counters until they are known. Icons are hidden where the row is
narrower than `hideIconsBreakpoint`, which is `medium`, or 768 pixels, unless it is given.

## Breadcrumbs

`Breadcrumbs` has the links to the pages above this one, and then this one, which is `selected`:

```svelte
<script>
	import { Breadcrumbs } from '@tylervigario/primer-svelte';

	// Such as [{ name: 'Home', href: '/' }, { name: 'Teams', href: '/teams' }]
	let { pages } = $props();
</script>

<Breadcrumbs overflow="menu">
	{#each pages as { name, href }, index (href)}
		<Breadcrumbs.Item {href} selected={index === pages.length - 1}>{name}</Breadcrumbs.Item>
	{/each}
</Breadcrumbs>
```

Without `overflow` they go on as many lines as they need. With `menu`, the first ones are in a menu, where there are
more than four or there is no room for them. With `menu-with-root`, the first one stays before the menu.

A `Breadcrumbs.Item` is one link. Primer React's takes something beside the link too, such as a button in the same
crumb, which this one doesn't.

It takes the width that what it is in has. In a box that is only as wide as its content, the crumbs that went in the
menu stay there as there comes to be more room.

## Segmented controls

`SegmentedControl` picks one from a few choices, which takes effect at once. `bind:value` holds the `value` of the one
that is selected:

```svelte
<script>
	import { SegmentedControl } from '@tylervigario/primer-svelte';
	import { CodeIcon, EyeIcon, PlusIcon } from '@tylervigario/primer-svelte/octicons';

	let { onadd } = $props();

	let view = $state('preview');
</script>

<SegmentedControl aria-label="File view" bind:value={view} variant={{ narrow: 'dropdown' }}>
	<SegmentedControl.Button value="preview">
		{#snippet leadingVisual()}<EyeIcon />{/snippet}
		Preview
	</SegmentedControl.Button>
	<SegmentedControl.Button value="code">
		{#snippet leadingVisual()}<CodeIcon />{/snippet}
		Code
	</SegmentedControl.Button>
	{#snippet action()}
		<SegmentedControl.Action label="Add a view" onclick={onadd}>
			{#snippet icon()}<PlusIcon />{/snippet}
		</SegmentedControl.Action>
	{/snippet}
</SegmentedControl>
```

Primer React's own way works too: `defaultSelected` on the segment that is selected at first, or `selected` on the one
that is now, which the app changes in `onchange`. That is given the place of the segment, from 0.

`variant` and `fullWidth` can differ by the width of the page. What they say for `regular` holds for a `wide` page too,
unless they say something else for it. With `dropdown` the segments are in a menu, and with `hideLabels` only their
icons are seen.

A segment's label is drawn more than once, as a link's in an `UnderlineNav` is, and is best kept to text in the same
way.

## Switches

`ToggleSwitch` turns a setting on or off, which takes effect at once. `bind:checked` holds whether it is on:

```svelte
<script>
	import { ToggleSwitch } from '@tylervigario/primer-svelte';

	let hasImages = $state(true);
</script>

<span id="images">Images</span>
<ToggleSwitch aria-labelledby="images" bind:checked={hasImages} />
```

`onchange` is given whether it is on now, and `defaultChecked` turns one on at first that keeps that itself.

A Svelte component can't tell whether its prop is bound, so a click turns the switch on or off even if the app leaves
`checked` as it is. Where the change has to be saved first, bind it with functions. The switch then stays as it is until
the app changes what the first one returns:

```svelte
<script>
	import { ToggleSwitch } from '@tylervigario/primer-svelte';

	let { save } = $props();

	let hasImages = $state(true);
	let isSaving = $state(false);

	async function change(next) {
		isSaving = true;
		try {
			await save(next);
			hasImages = next;
		} finally {
			isSaving = false;
		}
	}
</script>

<span id="images">Images</span>
<ToggleSwitch
	aria-labelledby="images"
	bind:checked={() => hasImages, change}
	loading={isSaving}
	loadingLabel="Saving"
/>
```

While it is `loading` it can't be turned on or off. Screen readers say the `loadingLabel` if that takes more than two
seconds, or the `loadingLabelDelay`.

## Text fields

A `TextInput` is a field for a line of text. Its value can be bound, as with Svelte's own input, and a
`FormControl` labels it:

```svelte
<script>
	import { FormControl, TextInput } from '@tylervigario/primer-svelte';
	import { XIcon } from '@tylervigario/primer-svelte/octicons';

	let name = $state('');
</script>

<FormControl>
	{#snippet label()}<FormControl.Label>Name</FormControl.Label>{/snippet}
	<TextInput bind:value={name} characterLimit={40}>
		{#snippet trailingAction()}
			<TextInput.Action aria-label="Clear the name" onclick={() => (name = '')}>
				{#snippet icon()}<XIcon />{/snippet}
			</TextInput.Action>
		{/snippet}
	</TextInput>
</FormControl>
```

`leadingVisual` and `trailingVisual` are drawn in it before and after its text, and are a snippet or a
string, such as `$`. With a `characterLimit`, it says how many characters are left, and looks invalid once
there are too many: the app decides whether to take them.

A `Textarea` is a field for several lines, whose value is bound in the same way. It has room for as many
lines and characters as its `rows` and `cols` say, and `block` makes it as wide as what it is in. With
`autoSize` it is as high as its text instead, between a `minHeight` and a `maxHeight`:

```svelte
<script>
	import { FormControl, Textarea } from '@tylervigario/primer-svelte';

	let notes = $state('');
</script>

<FormControl>
	{#snippet label()}<FormControl.Label>Notes</FormControl.Label>{/snippet}
	<Textarea bind:value={notes} autoSize minHeight={80} maxHeight={320} characterLimit={500} />
</FormControl>
```

`required` tells screen readers only, as in Primer React. The browser still sends the form, so that the
app can show what is missing in a `FormControl.Validation`.

## Fields that suggest

An `Autocomplete` completes what is typed in its field, and lists what there is to choose from below it. What was
typed is bound to the field, and the ids of what was chosen to the menu:

```svelte
<script>
	import { Autocomplete, FormControl } from '@tylervigario/primer-svelte';

	const labels = [
		{ id: 'bug', text: 'bug', color: 'crimson' },
		{ id: 'docs', text: 'documentation', color: 'royalblue' }
	];
	let typed = $state('');
	let chosen = $state([]);
</script>

<FormControl>
	{#snippet label()}<FormControl.Label id="labels">Labels</FormControl.Label>{/snippet}
	<Autocomplete>
		<Autocomplete.Input bind:value={typed} />
		<Autocomplete.Overlay>
			<Autocomplete.Menu
				items={labels}
				bind:selectedItemIds={chosen}
				selectionVariant="multiple"
				aria-labelledby="labels"
			>
				{#snippet leadingVisual(label)}
					<span class="dot" style:background-color={label.color}></span>
				{/snippet}
			</Autocomplete.Menu>
		</Autocomplete.Overlay>
	</Autocomplete>
</FormControl>

<style>
	.dot {
		width: 14px;
		height: 14px;
		border-radius: 50%;
	}
</style>
```

An item has an `id`, a `text`, and whatever else the app has of it. The menu's snippets draw a part of an item and
are given the item: `leadingVisual`, `trailingVisual`, `description`, and `children` in place of its text. In React,
what draws an item is in the item itself. `onSelectedChange` is called with the chosen items, after
`selectedItemIds` has changed.

With a single choice, which is the default, the chosen item's text goes in the field and the menu closes. Choosing
it again takes it back. With several, the field is emptied for the next one.

The menu lists the items whose text starts with what was typed. A `filterFn` decides otherwise, and an app that
finds the items elsewhere passes what it found, with `filterFn={() => true}` and `loading` while it waits.
`addNewItem` is a last item that makes one of what was typed:

```svelte
<script>
	import { Autocomplete } from '@tylervigario/primer-svelte';

	let items = $state([]);
	let typed = $state('');

	const newItem = $derived({
		id: 'new',
		text: `Add “${typed}”`,
		handleAddItem: () => items.push({ id: typed, text: typed })
	});
</script>

<label for="tag" id="tag-label">Tag</label>
<Autocomplete id="tag">
	<Autocomplete.Input bind:value={typed} />
	<Autocomplete.Overlay>
		<Autocomplete.Menu
			{items}
			aria-labelledby="tag-label"
			addNewItem={typed ? newItem : undefined}
		/>
	</Autocomplete.Overlay>
</Autocomplete>
```

## Labels

A `LabelGroup` puts labels in a row, each in a `LabelGroup.Item`. With a `visibleChildCount` of `auto` it
shows as many as there is room for, and with a number that many at most. A button with how many are left
shows them all:

```svelte
<script>
	import { Label, LabelGroup } from '@tylervigario/primer-svelte';

	let { topics } = $props();
</script>

<LabelGroup visibleChildCount="auto">
	{#each topics as topic (topic)}
		<LabelGroup.Item><Label>{topic}</Label></LabelGroup.Item>
	{/each}
</LabelGroup>
```

They are shown in an overlay, where each label is drawn a second time, so an `id` in it would be there
twice. With an `overflowStyle` of `inline`, the rest are shown after the others.

## Timelines

`Timeline` is a list of events in their order, joined by a line. Give it a name:

```svelte
<script>
	import { Button, Timeline } from '@tylervigario/primer-svelte';
	import { CheckIcon, GitCommitIcon } from '@tylervigario/primer-svelte/octicons';

	let { onrevert } = $props();
</script>

<Timeline aria-label="Activity" clipSidebar>
	<Timeline.Item>
		<Timeline.Badge><GitCommitIcon /></Timeline.Badge>
		<Timeline.Body>Changed the title</Timeline.Body>
		<Timeline.Actions><Button size="small" onclick={onrevert}>Revert</Button></Timeline.Actions>
	</Timeline.Item>
	<Timeline.Break />
	<Timeline.Item>
		<Timeline.Badge variant="done"><CheckIcon /></Timeline.Badge>
		<Timeline.Body>Closed the request</Timeline.Body>
	</Timeline.Item>
</Timeline>
```

`clipSidebar` has the line start at the first badge and end at the last. An icon that says something the words beside it
don't needs an `aria-label`.

A timeline is as wide as what it is in, and its `Timeline.Actions` go below the words where that is less than 480 pixels.
In a flex row, or something else that is as wide as its contents, a timeline without actions is as wide as it has to be.
One with actions needs a width there, such as `flex: 1`, which its `style` or `class` can give it.

`Timeline.Avatar` is in the space before the line, 72 pixels for an `Avatar` of 40, which what the timeline is in has to
leave.

## Relative times

`RelativeTime` says how long ago a time was, or how long it is until then, and keeps up with the clock. It takes a `Date`
as its `date`, or an ISO 8601 string as its `datetime`:

```svelte
<script>
	import { RelativeTime } from '@tylervigario/primer-svelte';

	let { changedAt } = $props();
</script>

<p>Changed <RelativeTime date={changedAt} />.</p>
```

That is "Changed 3 hours ago.", and after 30 days "Changed on Mar 7.". It speaks the language of the closest `lang`
attribute, and has the time zone of the closest `time-zone` attribute, or the browser's.

A server knows neither, so it sends English words, and dates in UTC, which change once the page's scripts run. Tell it
where it can know:

```svelte
<script>
	import { RelativeTime } from '@tylervigario/primer-svelte';

	let { changedAt } = $props();
</script>

<RelativeTime date={changedAt} lang="de" timeZone="Europe/Berlin" />
```

"5 minutes ago" is soon wrong in a page that is made once and kept, such as a prerendered one, until its scripts run.
What a `RelativeTime` has inside it is sent in place of the words:

```svelte
<script>
	import { RelativeTime } from '@tylervigario/primer-svelte';
</script>

<RelativeTime datetime="2026-03-07T12:22:00Z">March 7, 2026</RelativeTime>
```

A day without a time, such as `2026-03-07`, is midnight in UTC, which is still the day before in America. Say it as a
date, with `format="datetime"` and `timeZone="UTC"`.

The whole date and time are in the `title`, which shows when the mouse is over the words. A keyboard and a screen reader
don't reach it, so give them another way to it, such as the page with the details. With
`data-prefers-absolute-time="true"` on `<html>` or `<body>`, each `RelativeTime` says its date and time in place of how
long ago it was, which can be a setting for those who want it.

## Opening and closing

`Details` tells the app whether it is open with `bind:open`, and closes on a click outside of it with
`closeOnOutsideClick`. They do what Primer React's `useDetails` does:

```svelte
<script>
	import { Details } from '@tylervigario/primer-svelte';

	let open = $state(false);
</script>

<Details bind:open closeOnOutsideClick>
	<Details.Summary>{open ? 'Hide' : 'Show'} the details</Details.Summary>
	The details
</Details>
```

`onClickOutside` is called with each such click. Calling the event's `preventDefault()` there keeps it
open.

## Dialogs

A `Dialog` is open for as long as it is drawn, so an `{#if}` opens it, and `onClose` is for the app to take it
off the page. It is called with `'close-button'`, or with `'escape'` for that key or a press outside of it:

```svelte
<script>
	import { Button, Dialog, TextInput } from '@tylervigario/primer-svelte';

	let { rename } = $props();

	let open = $state(false);
	let name = $state('');
	let input = $state();

	const close = () => (open = false);

	function save(event) {
		event.preventDefault();
		rename(name);
		close();
	}
</script>

<Button onclick={() => (open = true)}>Rename</Button>

{#if open}
	<Dialog
		title="Rename the branch"
		subtitle="Links to the old name go to the new one."
		width="large"
		initialFocusRef={input}
		onClose={close}
		footerButtons={[
			{ content: 'Cancel', onclick: close },
			{ content: 'Rename', buttonType: 'primary', type: 'submit', form: 'rename' }
		]}
	>
		<form id="rename" onsubmit={save}>
			<TextInput aria-label="New name" block bind:value={name} bind:ref={input} />
		</form>
	</Dialog>
{/if}
```

It is the browser's own modal [`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog),
where Primer React draws a `div` in a Portal, and the look and the options are Primer React's. What follows from
that:

- Write it beside the button that opens it, and not inside of a paragraph or a button.
- Everything outside of it is out of reach while it is open, for screen readers too. Put a message about what is
  in it, such as a `Banner` or an [`AriaStatus`](#announcements), inside of it.
- Menus, tooltips and other overlays in it are drawn inside of it, above what is in it. An overlay of another
  library that draws at the end of the page is under it.

The focus goes to its close button as it opens, unless `initialFocusRef` has an element, or a button of the footer
has `autofocus`. It goes back to where it was as the dialog closes, or to `returnFocusRef`.

With a `<form>` in it, a press outside of it doesn't close it, so that nobody loses what they have filled in. A
button of the footer submits that form with its `id` as `form`, as above, and so does Enter in a field.

The parts go in snippets of their own, for more than the words of a title:

```svelte
<Dialog onClose={close}>
	{#snippet header()}
		<Dialog.Header>
			<Stack direction="horizontal" justify="space-between">
				<Dialog.Title>Rename the branch</Dialog.Title>
				<Dialog.CloseButton />
			</Stack>
		</Dialog.Header>
	{/snippet}
	What is in it
	{#snippet footer()}
		<Dialog.Footer>
			<Dialog.Buttons buttons={[{ content: 'Rename', onclick: save }]} />
		</Dialog.Footer>
	{/snippet}
</Dialog>
```

### Asking before an action

A `ConfirmationDialog` is a small `Dialog` with a cancel button and a confirm button. `useConfirm` asks with one
from the script. Call it as the component starts, and call what it returns wherever the component asks:

```svelte
<script>
	import { Button, useConfirm } from '@tylervigario/primer-svelte';

	let { deleteBranch } = $props();

	const confirm = useConfirm();

	async function remove() {
		const isSure = await confirm({
			title: 'Delete the branch?',
			content: "The commits that are only in it can't be restored.",
			confirmButtonContent: 'Delete',
			confirmButtonType: 'danger'
		});
		if (isSure) await deleteBranch();
	}
</script>

<Button variant="danger" onclick={remove}>Delete</Button>
```

Anything but the confirm button is a no. So is the component leaving the page, such as when the user goes back to
the page before it: the question goes with it.

`content` is the message, which describes the dialog for screen readers. A snippet from the component's markup
works too, for more than words, and stays up to date with the component's state. `title` and what is on the
buttons take one as well.

Draw a `ConfirmationDialog` yourself to keep it open while the action runs:

```svelte
{#if isAsking}
	<ConfirmationDialog
		title="Delete the branch?"
		confirmButtonContent="Delete"
		confirmButtonType="danger"
		confirmButtonLoading={isDeleting}
		onClose={(gesture) => {
			if (gesture === 'confirm') remove();
			else isAsking = false;
		}}
	>
		The commits that are only in it can't be restored.
	</ConfirmationDialog>
{/if}
```

## Overlays

`Overlay` is a surface over the page, for a menu or a small window of your own. It is open for as long as it is
drawn. Focus moves into it as it opens, and back to `returnFocusRef` as it closes. Where Primer React takes
refs, it takes the elements themselves:

```svelte
<script>
	import { Overlay } from '@tylervigario/primer-svelte';

	let open = $state(false);
	let button = $state();

	const close = () => (open = false);
</script>

<button bind:this={button} onclick={() => (open = !open)}>Rename</button>

{#if open}
	<Overlay
		role="dialog"
		aria-label="Rename"
		top={40}
		left={8}
		width="small"
		returnFocusRef={button}
		ignoreClickRefs={[button]}
		onEscape={close}
		onClickOutside={close}
	>
		<input aria-label="Name" />
		<button onclick={close}>Save</button>
	</Overlay>
{/if}
```

`top`, `right`, `bottom` and `left` are its place on the page. Without them it is at the top left.

`AnchoredOverlay` is one beside the button that opens it, which stays beside it as the page changes. Its
`renderAnchor` draws the button, with the attributes it is given:

```svelte
<script>
	import { AnchoredOverlay, Button } from '@tylervigario/primer-svelte';

	let open = $state(false);
</script>

<AnchoredOverlay bind:open overlayProps={{ role: 'dialog', 'aria-label': 'Filters' }}>
	{#snippet renderAnchor(anchor)}
		<Button {...anchor}>Filter</Button>
	{/snippet}
	<button onclick={() => (open = false)}>Apply</button>
</AnchoredOverlay>
```

The focus stays in it while it is open, where the up and down arrows go from one element to the next. `side`
and `align` say where it is. With `variant={{ regular: 'anchored', narrow: 'fullscreen' }}` it covers
narrow screens. An app that opens it from an element of its own gives that as `anchorRef`, in place of
`renderAnchor`.

## Drawing elsewhere on the page

`Portal` draws its children at the end of the page, so nothing around it clips or covers them.
`registerPortalRoot(element, 'side')` names a container, and a Portal with `containerName="side"`
goes there instead.

Where Primer React has `PortalContext.Provider`, a component here calls `setPortalContext`, which
sends every Portal inside that component to the container it names:

```svelte
<script>
	import { setPortalContext } from '@tylervigario/primer-svelte';

	let { children } = $props();

	setPortalContext({ portalContainerName: 'side' });
</script>

{@render children()}
```

## Tooltips

`Tooltip` shows text beside a button while the pointer or the keyboard's focus is on it, and gives
screen readers the same text as the button's description, or as its name with `type="label"`. Primer
React adds what that takes to the button inside it. A Svelte component can't, so here the app draws the
button, and spreads on it what the tooltip hands over:

```svelte
<script>
	import { Tooltip } from '@tylervigario/primer-svelte';
</script>

<Tooltip text="Copies the link">
	{#snippet children(trigger)}
		<button {...trigger}>Copy</button>
	{/snippet}
</Tooltip>
```

A button with a description of its own, such as an element whose id is `note`, names both:

```svelte
<button {...trigger} aria-describedby="note {trigger['aria-describedby']}">Copy</button>
```

`Tooltip.Root`, `Tooltip.Trigger` and `Tooltip.Popup` are for a tooltip that shows more than text, or
that the app opens and closes, with `bind:open`.

## Banners

A `Banner` takes its title and its description as text or as snippets, and its actions as snippets:

```svelte
<script>
	import { Banner } from '@tylervigario/primer-svelte';

	let { failed, retry, close } = $props();

	const focus = (banner) => banner.focus();
</script>

{#if failed}
	<Banner
		title="The report wasn't saved"
		description="Try again in a minute."
		variant="critical"
		onDismiss={close}
		{@attach focus}
	>
		{#snippet primaryAction()}
			<Banner.PrimaryAction onclick={retry}>Try again</Banner.PrimaryAction>
		{/snippet}
	</Banner>
{/if}
```

Screen readers don't say a banner that comes onto the page. Give it the focus, as above, if the user can't
go on without knowing what it says. If they can, leave the focus where it is, and have an
[`AriaStatus`](#announcements) that is on the page already say the same words:

```svelte
<script>
	import { AriaStatus, Banner, VisuallyHidden } from '@tylervigario/primer-svelte';

	let message = $state('');
</script>

<VisuallyHidden><AriaStatus as="span">{message}</AriaStatus></VisuallyHidden>
{#if message}
	<Banner title={message} variant="success" onDismiss={() => (message = '')} />
{/if}
```

`onDismiss` is for the app to take the banner off the page. Move the focus to a useful place as you do,
such as the heading of the page, as the button that had it goes too.

A `Banner.Title` among its children, in place of `title`, is for a heading that isn't an `h2`.

An action is drawn twice, and one of the two is shown: beside the text the main action is last, and below
it first. Its `ref` and its `id` are the shown button's, so give the elements in it no `id`.

By default a banner takes its width from what it is in, and not from its words. In a flex row, give it
`flex: 1`.

## Announcements

`AriaStatus` has screen readers say what it holds each time that changes, after what they are saying.
Keep it on the page, and change what is in it:

```svelte
<script>
	import { AriaStatus } from '@tylervigario/primer-svelte';

	let message = $state('');
</script>

<button onclick={() => (message = 'Saved')}>Save</button>
<AriaStatus>{message}</AriaStatus>
```

`AriaAlert` is for what can't wait. It is said at once, and when it is first shown too, which
`AriaStatus` does with `announceOnShow`. Either one inside `VisuallyHidden` is heard but not seen.

They speak through a `<live-region>`,
[Primer's own](https://github.com/primer/live-region-element), which they add to the page where it has
none. It stays hidden under a Content Security Policy that refuses inline styles.
