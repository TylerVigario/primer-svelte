<!--
	Ported from @primer/react 38.50.0 (MIT, see LICENSE-PRIMER): LoadingCounter in
	packages/react/src/internal/components/UnderlineTabbedInterface.tsx, and its rules in
	UnderlineTabbedInterface.module.css, in github.com/primer/react.
-->
<!--
	@component
	What is drawn in place of the counters of an UnderlineNav while they are loading.
-->
<span class="LoadingCounter"></span>

<style>
	.LoadingCounter {
		display: inline-block;
		width: 1.5rem;
		height: 1rem;
		/* 16px */
		background-color: var(--bgColor-neutral-muted);
		border-color: var(--borderColor-default);
		border-radius: 20px;

		@media (prefers-reduced-motion: no-preference) {
			animation: loadingCounterKeyFrames 1.2s ease-in-out infinite alternate;
		}
	}

	@keyframes loadingCounterKeyFrames {
		from {
			opacity: 1;
		}

		to {
			opacity: 0.2;
		}
	}
</style>
