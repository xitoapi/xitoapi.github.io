<script setup>
import { withBase } from 'vitepress'
</script>

<template>
  <span class="brand">
    <span class="brand__mark" aria-hidden="true">
      <img :src="withBase('/logo.svg')" alt="" width="28" height="28" class="brand__img" />
    </span>
    <span class="brand__word"><span class="brand__name">xitoapi</span><span class="brand__dot">.</span></span>
  </span>
</template>

<style scoped>
.brand {
  display: inline-flex;
  align-items: center;
  gap: 9px;
}

.brand__mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 28px;
  height: 28px;
  overflow: hidden;
  border-radius: 7px;
  background: var(--hp-orange);
  border: 1.5px solid var(--hp-line);
  box-shadow: 2px 2px 0 var(--hp-shadow);
}

.brand__img {
  width: 100%;
  height: 100%;
  display: block;
}

.brand__word {
  display: inline-flex;
  align-items: baseline;
  white-space: nowrap;
  line-height: 1;
}

.brand__name {
  font: 800 17px/1 var(--hp-sans);
  letter-spacing: -0.05em;
  color: var(--hp-ink);
}

.brand__dot {
  font: 800 17px/1 var(--hp-sans);
  color: var(--hp-orange);
}
</style>
