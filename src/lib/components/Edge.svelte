<!-- The white sheet comes apart where it meets the blue. Place it at the top of the sheet. -->
<script lang="ts">
	import edge from '#lib/art/edge.png';
</script>

<div aria-hidden="true" style:background-image="url({edge})"></div>

<style>
	div {
		position: absolute;
		right: 0;
		bottom: 100%;
		left: 0;
		height: 120px;
		background-position: center bottom;
		background-repeat: repeat-x;
		image-rendering: pixelated;
		pointer-events: none;
	}
</style>
