<!--
	Every component whose Primer component takes a ref, and an icon, drawn with its ref bound to a
	variable of the type the element has, which starts undefined. `told` is handed the variables as
	they change.
-->
<script lang="ts">
	import {
		ActionBar,
		ActionList,
		Autocomplete,
		Avatar,
		BranchName,
		Button,
		ButtonGroup,
		Checkbox,
		CounterLabel,
		Details,
		FormControl,
		Heading,
		Label,
		Link,
		Breadcrumbs,
		IconButton,
		LinkButton,
		NavList,
		PageHeader,
		PageLayout,
		Popover,
		ProgressBar,
		Radio,
		RelativeTime,
		Select,
		SkeletonBox,
		SplitPageLayout,
		Stack,
		StateLabel,
		SubNav,
		Text,
		TextInput,
		Timeline,
		ToggleSwitch,
		Token,
		Tooltip,
		TreeView,
		Truncate,
		UnderlineNav
	} from './index.js';
	import { SkeletonAvatar, SkeletonText } from './experimental/index.js';
	import { AlertIcon, SearchIcon } from './octicons/index.js';
	import type { TooltipTriggerAttributes, TooltipTriggerRenderProps } from './Tooltip/types.js';

	let {
		show = true,
		told
	}: { show?: boolean; told: (refs: Record<string, Element | null | undefined>) => void } =
		$props();

	let actionBar = $state<HTMLDivElement>();
	let actionBarButton = $state<HTMLButtonElement>();
	let actionBarGroup = $state<HTMLDivElement>();
	let actionBarIconButton = $state<HTMLButtonElement>();
	let actionBarLink = $state<HTMLAnchorElement>();
	let actionBarMenu = $state<HTMLButtonElement>();
	let actionItem = $state<HTMLElement>();
	let actionLinkItem = $state<HTMLAnchorElement>();
	let actionList = $state<HTMLUListElement>();
	let actionListAsOl = $state<HTMLOListElement>();
	let actionListHeading = $state<HTMLHeadingElement>();
	let actionListTrailing = $state<HTMLButtonElement | HTMLAnchorElement>();
	let autocompleteInput = $state<HTMLInputElement>();
	let avatar = $state<HTMLImageElement>();
	let branchName = $state<HTMLAnchorElement>();
	let branchNameButton = $state<HTMLButtonElement>();
	let button = $state<HTMLButtonElement>();
	let buttonAsSummary = $state<HTMLElement>();
	let buttonAsLink = $state<HTMLAnchorElement>();
	let buttonGroup = $state<HTMLDivElement>();
	let buttonGroupAsSection = $state<HTMLElement>();
	let checkbox = $state<HTMLInputElement>();
	let counterLabel = $state<HTMLSpanElement>();
	let details = $state<HTMLDetailsElement>();
	let formControl = $state<HTMLDivElement>();
	let heading = $state<HTMLHeadingElement>();
	let icon = $state<SVGSVGElement>();
	let label = $state<HTMLSpanElement>();
	let iconButton = $state<HTMLButtonElement>();
	let labelButton = $state<HTMLButtonElement>();
	let link = $state<HTMLAnchorElement>();
	let linkButton = $state<HTMLButtonElement>();
	let navList = $state<HTMLElement>();
	let navListItem = $state<HTMLElement>();
	let navListSection = $state<HTMLElement>();
	let navListSubNav = $state<HTMLUListElement>();
	let underlineNav = $state<HTMLElement>();
	let underlineNavItem = $state<HTMLAnchorElement>();
	let breadcrumbsItem = $state<HTMLAnchorElement>();
	let pageHeader = $state<HTMLElement>();
	let pane = $state<HTMLDivElement>();
	let parentLink = $state<HTMLAnchorElement>();
	let popover = $state<HTMLDivElement>();
	let progressBar = $state<HTMLSpanElement>();
	let progressBarItem = $state<HTMLSpanElement>();
	let radio = $state<HTMLInputElement>();
	let relativeTime = $state<HTMLTimeElement>();
	let select = $state<HTMLSelectElement>();
	let sidebar = $state<HTMLDivElement>();
	let splitPane = $state<HTMLDivElement>();
	let splitSidebar = $state<HTMLDivElement>();
	let skeletonAvatar = $state<HTMLDivElement>();
	let skeletonBox = $state<HTMLDivElement>();
	let skeletonText = $state<HTMLDivElement>();
	let stack = $state<HTMLDivElement>();
	let stackItem = $state<HTMLLIElement>();
	let stateLabel = $state<HTMLSpanElement>();
	let subNav = $state<HTMLElement>();
	let subNavLink = $state<HTMLAnchorElement>();
	let subNavLinks = $state<HTMLDivElement>();
	// By its class, as its other attributes go to the element around it.
	let SwitchButton = $state<HTMLButtonElement>();
	let text = $state<HTMLSpanElement>();
	let textInput = $state<HTMLInputElement>();
	let textInputAction = $state<HTMLButtonElement>();
	let timeline = $state<HTMLOListElement>();
	let timelineItem = $state<HTMLLIElement>();
	let timelineAvatar = $state<HTMLDivElement>();
	let timelineBody = $state<HTMLDivElement>();
	let timelineBreak = $state<HTMLLIElement>();
	let timelineActions = $state<HTMLDivElement>();
	let treeView = $state<HTMLUListElement>();
	let treeViewItem = $state<HTMLLIElement>();
	let treeViewLink = $state<HTMLAnchorElement>();
	let title = $state<HTMLHeadingElement>();
	let titleArea = $state<HTMLDivElement>();
	let token = $state<HTMLSpanElement>();
	let tokenLink = $state<HTMLAnchorElement | HTMLSpanElement>();
	let tooltip = $state<HTMLElement>();
	let tooltipPopup = $state<HTMLSpanElement>();
	let tooltipTrigger = $state<HTMLButtonElement>();
	let tooltipTriggerRendered = $state<HTMLElement>();
	let truncate = $state<HTMLDivElement>();
	let truncateLink = $state<HTMLAnchorElement>();

	$effect(() =>
		told({
			actionBar,
			actionBarButton,
			actionBarGroup,
			actionBarIconButton,
			actionBarLink,
			actionBarMenu,
			actionItem,
			actionLinkItem,
			actionList,
			actionListAsOl,
			actionListHeading,
			actionListTrailing,
			autocompleteInput,
			avatar,
			branchName,
			branchNameButton,
			button,
			buttonAsSummary,
			buttonAsLink,
			buttonGroup,
			buttonGroupAsSection,
			checkbox,
			counterLabel,
			details,
			formControl,
			heading,
			icon,
			label,
			iconButton,
			labelButton,
			link,
			linkButton,
			navList,
			navListItem,
			navListSection,
			'NavList.SubNav': navListSubNav,
			underlineNav,
			underlineNavItem,
			breadcrumbsItem,
			pageHeader,
			pane,
			parentLink,
			popover,
			progressBar,
			progressBarItem,
			radio,
			relativeTime,
			select,
			sidebar,
			splitPane,
			splitSidebar,
			skeletonAvatar,
			skeletonBox,
			skeletonText,
			stack,
			stackItem,
			stateLabel,
			subNav,
			subNavLink,
			subNavLinks,
			SwitchButton,
			text,
			textInput,
			textInputAction,
			timeline,
			timelineItem,
			timelineAvatar,
			timelineBody,
			timelineBreak,
			timelineActions,
			treeView,
			treeViewItem,
			treeViewLink,
			title,
			titleArea,
			token,
			tokenLink,
			tooltip,
			tooltipPopup,
			tooltipTrigger,
			tooltipTriggerRendered,
			truncate,
			truncateLink
		})
	);
</script>

{#if show}
	<Autocomplete>
		<Autocomplete.Input bind:ref={autocompleteInput} data-testid="autocompleteInput" />
	</Autocomplete>
	<Avatar src="data:," bind:ref={avatar} data-testid="avatar" />
	<BranchName href="#branch" bind:ref={branchName} data-testid="branchName">main</BranchName>
	<BranchName as="button" bind:ref={branchNameButton} data-testid="branchNameButton">
		main
	</BranchName>
	<Checkbox bind:ref={checkbox} data-testid="checkbox" />
	<PageLayout.Pane bind:ref={pane} data-component="pane" />
	<PageLayout.Sidebar bind:ref={sidebar} data-component="sidebar" />
	<Popover bind:ref={popover} data-testid="popover" />
	<ProgressBar bind:ref={progressBar} data-testid="progressBar">
		<ProgressBar.Item bind:ref={progressBarItem} data-testid="progressBarItem" />
	</ProgressBar>
	<Radio bind:ref={radio} name="radio" value="one" data-testid="radio" />
	<RelativeTime bind:ref={relativeTime} data-testid="relativeTime" />
	<Select bind:ref={select} data-testid="select">
		<Select.Option value="one">One</Select.Option>
	</Select>
	<Heading bind:ref={heading} data-testid="heading">Heading</Heading>
	<AlertIcon bind:ref={icon} data-testid="icon" />
	<CounterLabel bind:ref={counterLabel} data-testid="counterLabel">1</CounterLabel>
	<Details bind:ref={details} data-testid="details">
		<Details.Summary>Summary</Details.Summary>
	</Details>
	<Label bind:ref={label} data-testid="label">Label</Label>
	<Label as="button" bind:ref={labelButton} data-testid="labelButton">Label</Label>
	<Link href="#link" bind:ref={link} data-testid="link">Link</Link>
	<Link as="button" bind:ref={linkButton} data-testid="linkButton">Link</Link>
	<SkeletonAvatar bind:ref={skeletonAvatar} data-testid="skeletonAvatar" />
	<SkeletonBox bind:ref={skeletonBox} data-testid="skeletonBox" />
	<SkeletonText bind:ref={skeletonText} data-testid="skeletonText" />
	<StateLabel status="open" bind:ref={stateLabel} data-testid="stateLabel">Open</StateLabel>
	<SplitPageLayout.Pane bind:ref={splitPane} data-component="splitPane" />
	<SplitPageLayout.Sidebar bind:ref={splitSidebar} data-component="splitSidebar" />
	<SubNav bind:ref={subNav} data-testid="subNav">
		<SubNav.Links bind:ref={subNavLinks} data-testid="subNavLinks">
			<SubNav.Link href="#sub" bind:ref={subNavLink} data-testid="subNavLink">Link</SubNav.Link>
		</SubNav.Links>
	</SubNav>
	<Text bind:ref={text} data-testid="text">Text</Text>
	<TextInput aria-label="Text" bind:ref={textInput} data-testid="textInput">
		{#snippet trailingAction()}
			<TextInput.Action
				aria-label="Search"
				bind:ref={textInputAction}
				data-testid="textInputAction"
			>
				{#snippet icon()}<SearchIcon />{/snippet}
			</TextInput.Action>
		{/snippet}
	</TextInput>
	<Timeline bind:ref={timeline} data-testid="timeline">
		<Timeline.Item bind:ref={timelineItem} data-testid="timelineItem">
			<Timeline.Avatar bind:ref={timelineAvatar} data-testid="timelineAvatar">A</Timeline.Avatar>
			<Timeline.Body bind:ref={timelineBody} data-testid="timelineBody">Event</Timeline.Body>
			<Timeline.Actions bind:ref={timelineActions} data-testid="timelineActions">
				Actions
			</Timeline.Actions>
		</Timeline.Item>
		<Timeline.Break bind:ref={timelineBreak} data-testid="timelineBreak" />
	</Timeline>
	<TreeView bind:ref={treeView} data-testid="treeView">
		<TreeView.Item id="one" bind:ref={treeViewItem} data-testid="treeViewItem">one</TreeView.Item>
		<TreeView.Item as="a" id="two" bind:ref={treeViewLink} data-testid="treeViewLink">
			two
		</TreeView.Item>
	</TreeView>
	<span id="switched">Switched</span>
	<ToggleSwitch aria-labelledby="switched" bind:ref={SwitchButton} />
	<Token text="Token" bind:ref={token} data-testid="token" />
	<Token as="a" text="Token" onRemove={() => {}} bind:ref={tokenLink} data-testid="tokenLink" />
	<Tooltip text="Text" bind:ref={tooltip}>
		{#snippet children(trigger: TooltipTriggerAttributes)}
			<button {...trigger} data-testid="tooltip">Button</button>
		{/snippet}
	</Tooltip>
	<Tooltip.Root>
		<Tooltip.Trigger bind:ref={tooltipTrigger} data-testid="tooltipTrigger">Button</Tooltip.Trigger>
		<Tooltip.Popup bind:ref={tooltipPopup} data-testid="tooltipPopup">Text</Tooltip.Popup>
	</Tooltip.Root>
	<Tooltip.Root>
		<Tooltip.Trigger bind:ref={tooltipTriggerRendered}>
			{#snippet render(attributes: TooltipTriggerRenderProps)}
				<button {...attributes} data-testid="tooltipTriggerRendered">Button</button>
			{/snippet}
		</Tooltip.Trigger>
		<Tooltip.Popup>Text</Tooltip.Popup>
	</Tooltip.Root>
	<Truncate title="Text" bind:ref={truncate} data-testid="truncate">Text</Truncate>
	<Truncate as={Link} title="Text" bind:ref={truncateLink} data-testid="truncateLink">
		Text
	</Truncate>
	<Stack bind:ref={stack} data-testid="stack">
		<Stack.Item as="li" bind:ref={stackItem} data-testid="stackItem">Item</Stack.Item>
	</Stack>
	<FormControl bind:ref={formControl} class="formControl">
		{#snippet label()}<FormControl.Label>Label</FormControl.Label>{/snippet}
		<Select><Select.Option value="one">One</Select.Option></Select>
	</FormControl>
	<PageHeader bind:ref={pageHeader} class="pageHeader">
		<PageHeader.TitleArea bind:ref={titleArea} class="titleArea">
			<PageHeader.Title bind:ref={title} data-testid="title">Title</PageHeader.Title>
		</PageHeader.TitleArea>
	</PageHeader>
	<PageHeader.ParentLink href="#up" bind:ref={parentLink} data-testid="parentLink">
		Up
	</PageHeader.ParentLink>
	<Button bind:ref={button} data-testid="button">Button</Button>
	<Details>
		<Button as="summary" bind:ref={buttonAsSummary} data-testid="buttonAsSummary">Button</Button>
	</Details>
	<IconButton bind:ref={iconButton} aria-label="Icon" data-testid="iconButton">
		{#snippet icon()}<SearchIcon />{/snippet}
	</IconButton>
	<LinkButton href="#link" bind:ref={buttonAsLink} data-testid="buttonAsLink">Link</LinkButton>
	<ButtonGroup bind:ref={buttonGroup} data-testid="buttonGroup" />
	<ButtonGroup as="section" bind:ref={buttonGroupAsSection} data-testid="buttonGroupAsSection" />
	<ActionList bind:ref={actionList} data-testid="actionList">
		{#snippet heading()}
			<ActionList.Heading as="h2" bind:ref={actionListHeading} data-testid="actionListHeading">
				List
			</ActionList.Heading>
		{/snippet}
		<ActionList.Item bind:ref={actionItem} data-testid="actionItem">
			Item
			{#snippet trailingAction()}
				<ActionList.TrailingAction
					label="Pin"
					bind:ref={actionListTrailing}
					data-testid="actionListTrailing"
				/>
			{/snippet}
		</ActionList.Item>
		<ActionList.LinkItem href="#a" bind:ref={actionLinkItem} data-testid="actionLinkItem">
			Link
		</ActionList.LinkItem>
	</ActionList>
	<ActionList as="ol" bind:ref={actionListAsOl} data-testid="actionListAsOl" />
	<ActionBar aria-label="Bar" bind:ref={actionBar} data-testid="actionBar">
		<ActionBar.Group bind:ref={actionBarGroup} data-testid="actionBarGroup">
			<ActionBar.IconButton
				aria-label="Bold"
				bind:ref={actionBarIconButton}
				data-testid="actionBarIconButton"
			>
				{#snippet icon()}<SearchIcon />{/snippet}
			</ActionBar.IconButton>
		</ActionBar.Group>
		<ActionBar.Button bind:ref={actionBarButton} data-testid="actionBarButton">
			Save
		</ActionBar.Button>
		<ActionBar.Button as="a" href="#a" bind:ref={actionBarLink} data-testid="actionBarLink">
			Link
		</ActionBar.Button>
		<ActionBar.Menu aria-label="Menu" bind:ref={actionBarMenu} data-testid="actionBarMenu">
			{#snippet icon()}<SearchIcon />{/snippet}
			<ActionList.Item>Item</ActionList.Item>
		</ActionBar.Menu>
	</ActionBar>
	<UnderlineNav aria-label="Views" bind:ref={underlineNav} data-testid="underlineNav">
		<UnderlineNav.Item bind:ref={underlineNavItem} data-testid="underlineNavItem">
			View
		</UnderlineNav.Item>
	</UnderlineNav>
	<Breadcrumbs>
		<Breadcrumbs.Item href="#a" bind:ref={breadcrumbsItem} data-testid="breadcrumbsItem">
			Item
		</Breadcrumbs.Item>
	</Breadcrumbs>
	<NavList bind:ref={navList} data-testid="navList">
		<NavList.Item href="#a" bind:ref={navListItem} data-testid="navListItem">Item</NavList.Item>
		<NavList.Item bind:ref={navListSection} data-testid="navListSection">
			Section
			{#snippet subNav()}
				<NavList.SubNav bind:ref={navListSubNav}>
					<NavList.Item href="#b">Item</NavList.Item>
				</NavList.SubNav>
			{/snippet}
		</NavList.Item>
	</NavList>
{/if}
