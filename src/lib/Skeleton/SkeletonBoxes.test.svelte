<!-- A SkeletonBox the server draws, and one it leaves for the browser to draw after a delay. -->
<script lang="ts">
	import SkeletonBox from './SkeletonBox.svelte';
</script>

<SkeletonBox height={100} width="50%" id="now" />
<SkeletonBox delay={100} id="later" />
