<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER):
	TextInputWrapper in packages/react/src/internal/components/TextInputWrapper.tsx, in
	github.com/primer/react. Its rules are in TextInputBaseWrapper, which draws its span.

	It leaves out a ref to the span.

	It departs from Primer only in that its class is TextInputWrapper, where Primer's CSS modules
	give it a hashed name.
-->
<!--
	@component
	The box an input or select is drawn in, with room for visuals before and after it.
-->
<script lang="ts">
	import TextInputBaseWrapper from './TextInputBaseWrapper.svelte';
	import type { TextInputWrapperProps } from './types.js';

	let {
		class: className,
		hasLeadingVisual,
		hasTrailingVisual,
		children,
		...restProps
	}: TextInputWrapperProps = $props();
</script>

<TextInputBaseWrapper
	class={[className, 'TextInputWrapper']}
	data-leading-visual={hasLeadingVisual || undefined}
	data-no-leading-visual={hasLeadingVisual ? undefined : true}
	data-trailing-visual={hasTrailingVisual || undefined}
	data-no-trailing-visual={hasTrailingVisual ? undefined : true}
	{...restProps}
>
	{@render children?.()}
</TextInputBaseWrapper>
