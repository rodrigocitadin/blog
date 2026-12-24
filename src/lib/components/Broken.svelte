<script lang="ts">
	// One letter of every title went through the photocopier too many times: the first t, a small cross.
	let { text }: { text: string } = $props();
	const at = $derived(text.indexOf('t'));
</script>

{text.slice(0, at)}<span class="broken">{text[at]}</span>{text.slice(at + 1)}
