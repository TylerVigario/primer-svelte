# primer-svelte

Svelte 5 components ported from [Primer](https://primer.style), GitHub's design
system. One port, shared by several SvelteKit apps, so each Primer release is read
and ported once, and a fix or a test serves every app that uses it.

There is no maintained Svelte port of Primer; this is one. It follows Primer
React's components, their behaviour and their accessibility, and takes its
styling from [`@primer/primitives`](https://github.com/primer/primitives).

**Status:** in development. Until 1.0, a minor release may break what an app
uses (see [Releases](#releases)).

## Installing

From npm:

```bash
npm install @tylervigario/primer-svelte
```

It needs Svelte 5.57.0 or later, and Node 24 or later.

## Base styles

Primer's components are drawn in the colours, sizes and type of
[`@primer/primitives`](https://primer.style/foundations/primitives/getting-started),
which this package depends on. As Primer React asks, an app imports the themes it
uses and puts `BaseStyles` at its root:

```svelte
<!-- src/routes/+layout.svelte -->
<script>
	import '@primer/primitives/dist/css/functional/themes/light.css';
	import '@primer/primitives/dist/css/functional/themes/dark.css';
	import '@primer/primitives/dist/css/primitives.css';
	import { BaseStyles } from '@tylervigario/primer-svelte';

	let { children } = $props();
</script>

<BaseStyles>{@render children()}</BaseStyles>
```

and names the colour mode and its themes on the `<html>` element:

```html
<!-- src/app.html -->
<html lang="en" data-color-mode="auto" data-light-theme="light" data-dark-theme="dark"></html>
```

`BaseStyles` sets Primer's text, link and focus styles inside it, and Primer's
page-wide rules (`box-sizing`, the body's margin, inputs' colour scheme) once it
is on the page. `--BaseStyles-fontFamily` and `--BaseStyles-lineHeight` change
the type. `color` sets `--BaseStyles-fgColor` in a `style` attribute, as
Primer's does; under a Content Security Policy that refuses inline styles, set
that property from a stylesheet instead.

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

## Overlays

`Overlay` is a surface over the page, for a menu or a dialog of your own. It is open for as long as it is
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

`required` tells screen readers only, as in Primer React. The browser still sends the form, so that the
app can show what is missing in a `FormControl.Validation`.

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

## Releases

A release is a version on npm, published by the Release workflow from a tarball
it builds and packs once. The same tarball and its attestation are the assets of
the GitHub release `v<version>`, and the tag names the commit that records that
version in `package.json` and its entry in `CHANGELOG.md`. The version comes from
the commits since the last tag: `feat` bumps the minor version, `fix` the patch,
and before 1.0 a breaking change bumps the minor as well. Tags are create-once,
so the commit a version names today is the one it names for ever.

## Licence

[AGPL-3.0-or-later](LICENSE). If you change it and serve it over a network, the
licence asks you to share your changed source with the people you serve.

The parts ported from Primer React are derived from GitHub's MIT-licensed work,
and keep its notice: [`LICENSE-PRIMER`](LICENSE-PRIMER), which ships in the
package beside this licence. The icons are drawn from GitHub's MIT-licensed
[Octicons](https://github.com/primer/octicons), and keep its notice:
[`LICENSE-OCTICONS`](LICENSE-OCTICONS).

## Developing

```bash
npm ci
npm run dev           # the showcase, src/routes
npm run ci            # lint, types, unit tests and the package build
npm run test:browser  # component tests in Chromium and WebKit (see CONTRIBUTING.md)
```

The library is `src/lib`; `src/lib/index.ts` is what the package exports.
`npm run build` builds the showcase, then `svelte-package` writes `dist` with its
type definitions and `publint` checks the package. [CONTRIBUTING.md](CONTRIBUTING.md)
says how a change is shaped.

The Octicon components are written from `@primer/octicons` by
`scripts/octicons.ts`, which `npm ci` runs, into `src/lib/octicons/__generated__`,
which is not committed. After changing `@primer/octicons` by hand, run
`npm run octicons`.
