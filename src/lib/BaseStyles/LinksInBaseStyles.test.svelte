<!--
	Primer's Link, muted and inline, inside BaseStyles, on a page that asks for link underlines.
-->
<script lang="ts">
	import Link from '../Link/Link.svelte';
	import BaseStyles from './BaseStyles.svelte';
</script>

<BaseStyles>
	<p data-a11y-link-underlines="true">
		<Link href="#muted" muted>Muted</Link>
		<Link href="#inline" inline>Inline</Link>
	</p>
</BaseStyles>
