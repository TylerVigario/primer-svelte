# Changelog

## [0.2.0](https://github.com/TylerVigario/primer-svelte/compare/v0.1.0...v0.2.0) (2026-12-28)

### Features

* BaseStyles draws Primer's base styles from @primer/primitives ([#18](https://github.com/TylerVigario/primer-svelte/pull/18))
* VisuallyHidden keeps text for screen readers out of sight ([#23](https://github.com/TylerVigario/primer-svelte/pull/23))
* Spinner shows that something is loading ([#27](https://github.com/TylerVigario/primer-svelte/pull/27))
* Label says what state something is in ([#33](https://github.com/TylerVigario/primer-svelte/pull/33))
* Radio picks one option from a list ([#35](https://github.com/TylerVigario/primer-svelte/pull/35))
* Checkbox ticks an option on or off ([#36](https://github.com/TylerVigario/primer-svelte/pull/36))
* Text sets text in Primer's body sizes and weights ([#42](https://github.com/TylerVigario/primer-svelte/pull/42))
* Stack lays out its items in a row or a column ([#43](https://github.com/TylerVigario/primer-svelte/pull/43))
* RadioGroup groups radios under a label, caption and message ([#44](https://github.com/TylerVigario/primer-svelte/pull/44))
* CheckboxGroup groups checkboxes under a label, caption and message ([#45](https://github.com/TylerVigario/primer-svelte/pull/45))
* Select picks an option from a native select in Primer's look ([#47](https://github.com/TylerVigario/primer-svelte/pull/47))
* FormControl labels an input, with a caption and validation message ([#48](https://github.com/TylerVigario/primer-svelte/pull/48))
* Heading draws a heading in Primer's title type ([#49](https://github.com/TylerVigario/primer-svelte/pull/49))
* Link draws a link in Primer's accent color ([#50](https://github.com/TylerVigario/primer-svelte/pull/50))
* PageHeader draws the top of a page in Primer's layout ([#51](https://github.com/TylerVigario/primer-svelte/pull/51))
* Checkbox's checked and Select's value can be bound ([#53](https://github.com/TylerVigario/primer-svelte/pull/53))
* RadioGroup's value can be bound ([#54](https://github.com/TylerVigario/primer-svelte/pull/54))
* CheckboxGroup's value can be bound ([#61](https://github.com/TylerVigario/primer-svelte/pull/61))
* Components take a bindable ref where Primer's take a ref ([#64](https://github.com/TylerVigario/primer-svelte/pull/64))
* CounterLabel says how many of something there are ([#68](https://github.com/TylerVigario/primer-svelte/pull/68))
* Truncate cuts text that is too long short ([#69](https://github.com/TylerVigario/primer-svelte/pull/69))
* Portal draws its children elsewhere on the page ([#72](https://github.com/TylerVigario/primer-svelte/pull/72))
* Avatar draws the picture of a user or an organization ([#77](https://github.com/TylerVigario/primer-svelte/pull/77))
* AvatarStack draws overlapping avatars ([#79](https://github.com/TylerVigario/primer-svelte/pull/79))
* ProgressBar shows how far along something is ([#80](https://github.com/TylerVigario/primer-svelte/pull/80))
* Pagination links to the pages of something ([#81](https://github.com/TylerVigario/primer-svelte/pull/81))
* StateLabel shows the state something is in ([#82](https://github.com/TylerVigario/primer-svelte/pull/82))
* BranchName shows the name of a branch ([#83](https://github.com/TylerVigario/primer-svelte/pull/83))
* Details opens and closes its content ([#84](https://github.com/TylerVigario/primer-svelte/pull/84))
* SubNav links to the sections of a page or a site ([#85](https://github.com/TylerVigario/primer-svelte/pull/85))
* Token tags what is chosen, and can be removed ([#86](https://github.com/TylerVigario/primer-svelte/pull/86))
* SkeletonBox holds the place of what is loading ([#87](https://github.com/TylerVigario/primer-svelte/pull/87))
* SkeletonText holds the place of text, from an experimental entry ([#89](https://github.com/TylerVigario/primer-svelte/pull/89))
* SkeletonAvatar holds the place of an Avatar ([#91](https://github.com/TylerVigario/primer-svelte/pull/91))
* Popover points at something on the page ([#92](https://github.com/TylerVigario/primer-svelte/pull/92))
* PageLayout sets out the parts of a page ([#93](https://github.com/TylerVigario/primer-svelte/pull/93))
* A PageLayout's pane and sidebar can be resized ([#95](https://github.com/TylerVigario/primer-svelte/pull/95))
* SplitPageLayout sets out a page whose parts touch ([#97](https://github.com/TylerVigario/primer-svelte/pull/97))
* KeybindingHint shows the keys of a shortcut as the platform names them ([#99](https://github.com/TylerVigario/primer-svelte/pull/99))
* Tooltip names or describes a button while the pointer or focus is on it ([#101](https://github.com/TylerVigario/primer-svelte/pull/101))
* Overlay is a surface over the page that takes the focus and hands it back ([#103](https://github.com/TylerVigario/primer-svelte/pull/103))
* AriaStatus and AriaAlert have screen readers say what changes ([#104](https://github.com/TylerVigario/primer-svelte/pull/104))
* Token takes its leading visual as a snippet ([#105](https://github.com/TylerVigario/primer-svelte/pull/105))
* Button and LinkButton are Primer's ([#106](https://github.com/TylerVigario/primer-svelte/pull/106))
* IconButton is Primer's ([#107](https://github.com/TylerVigario/primer-svelte/pull/107))
* ButtonGroup is Primer's ([#108](https://github.com/TylerVigario/primer-svelte/pull/108))
* AnchoredOverlay is Primer's ([#109](https://github.com/TylerVigario/primer-svelte/pull/109))
* ActionList is Primer's ([#110](https://github.com/TylerVigario/primer-svelte/pull/110))
* ActionMenu is Primer's ([#111](https://github.com/TylerVigario/primer-svelte/pull/111))
* LabelGroup is Primer's ([#112](https://github.com/TylerVigario/primer-svelte/pull/112))
* TextInput is Primer's ([#113](https://github.com/TylerVigario/primer-svelte/pull/113))

### Bug Fixes

* A mixed Checkbox stays unchecked when clicked, as Primer's does ([#52](https://github.com/TylerVigario/primer-svelte/pull/52))
* Checkbox and Select keep the user's choice when given no value ([#55](https://github.com/TylerVigario/primer-svelte/pull/55))
* Radio keeps its choice when given no checked ([#56](https://github.com/TylerVigario/primer-svelte/pull/56))
* RadioGroup keeps a radio chosen before the page hydrates ([#62](https://github.com/TylerVigario/primer-svelte/pull/62))
* Select keeps an option chosen before the page hydrates ([#63](https://github.com/TylerVigario/primer-svelte/pull/63))
* An icon's ref can be bound to a variable that starts undefined ([#65](https://github.com/TylerVigario/primer-svelte/pull/65))
* Truncate's inline and expandable do nothing when false ([#70](https://github.com/TylerVigario/primer-svelte/pull/70))
* A Spinner is drawn once its delay is taken away ([#88](https://github.com/TylerVigario/primer-svelte/pull/88))
* A PageHeader part hidden on regular viewports can be drawn on wide ones ([#94](https://github.com/TylerVigario/primer-svelte/pull/94))
* Safari leaves the text of buttons and page numbers unselected ([#96](https://github.com/TylerVigario/primer-svelte/pull/96))
* A PageLayout's sidebar is as tall as the layout ([#98](https://github.com/TylerVigario/primer-svelte/pull/98))
* A shortcut's keys are in the same order in right-to-left text ([#102](https://github.com/TylerVigario/primer-svelte/pull/102))
* An anchored overlay isn't said to move for a rounding error ([#115](https://github.com/TylerVigario/primer-svelte/pull/115))

### Refactoring

* The components' contexts use Svelte's createContext ([#66](https://github.com/TylerVigario/primer-svelte/pull/66))
* Checks made once a component is drawn run in onMount ([#67](https://github.com/TylerVigario/primer-svelte/pull/67))

### Build & Packaging

* [**breaking**] The package needs Svelte 5.46.4 or later ([#25](https://github.com/TylerVigario/primer-svelte/pull/25))
* [**breaking**] The package needs Svelte 5.57.0 or later ([#46](https://github.com/TylerVigario/primer-svelte/pull/46))

## [0.1.0](https://github.com/TylerVigario/primer-svelte/releases/tag/v0.1.0) (2026-12-18)

Initial release.
