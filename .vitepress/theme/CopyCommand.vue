<script setup>
import { ref } from 'vue'

const lines = [
  'git clone https://github.com/xitoapi/xitoapi.git',
  'cd xitoapi',
  'uv sync --extra dev',
]
const label = ref('Copy')

async function copy() {
  try {
    await navigator.clipboard.writeText(lines.join('\n'))
    label.value = 'Copied'
  } catch {
    label.value = 'Failed'
  }
  setTimeout(() => (label.value = 'Copy'), 2000)
}
</script>

<template>
  <div class="command">
    <pre tabindex="0"><code><span v-for="line in lines" :key="line">{{ line }}
</span></code></pre>
    <button type="button" aria-live="polite" @click="copy">{{ label }}</button>
  </div>
</template>

<style scoped>
.command {
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: 100%;
  padding: 8px 8px 8px 18px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--card);
  color: var(--ink);
  box-shadow: 4px 4px 0 var(--shadow);
}
pre {
  flex: 1;
  min-width: 0;
  margin: 0;
  overflow-x: auto;
  text-align: left;
  font: 14px/1.7 var(--mono);
}
span::before {
  content: '$ ';
  color: var(--orange-ink);
}
button {
  flex: none;
  min-width: 80px;
  padding: 12px 14px;
  border: 1px solid var(--on-orange);
  border-radius: 9px;
  background: var(--orange);
  color: var(--on-orange);
  font: 700 14px var(--mono);
}
</style>
