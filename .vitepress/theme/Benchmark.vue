<script setup>
import { computed, ref } from 'vue'
import results from './benchmark.json'

const workers = ref(results && Object.keys(results.requests).at(0))

const workersLabel = (n) => (n === '1' ? '1 worker' : `${n} workers`)
const format = (n) => Math.round(n).toLocaleString('en-US')

const bars = computed(() => {
  const values = results.requests[workers.value]
  const top = Math.max(...Object.values(values)) * 1.05
  return Object.entries(values)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value], i) => ({ name, value, at: (value / top) * 100, below: i % 2 === 1 }))
})
const own = computed(() => bars.value.find((bar) => bar.name.startsWith('XitoAPI')))
const others = computed(() => bars.value.filter((bar) => bar !== own.value))
const summaryText = computed(() => {
  const parts = others.value
    .slice()
    .reverse()
    .map((bar) => `${(own.value.value / bar.value).toFixed(1)}× ${bar.name}`)
  return `${own.value.name} serves ${parts.join(' and ')} requests per second.`
})
</script>

<template>
  <p v-if="!results" class="pending">
    We are measuring XitoAPI against FastAPI. The results will be here, with the method and the raw data.
  </p>
  <template v-else>
    <div class="choices">
      <div role="group" aria-label="Workers">
        <button v-for="(_, n) in results.requests" :key="n" type="button" :aria-pressed="workers === n" @click="workers = n">
          {{ workersLabel(n) }}
        </button>
      </div>
    </div>
    <div class="card">
      <p class="unit">Requests per second. More is better.</p>
      <ul class="chart" :style="{ '--own': own.at + '%' }">
        <li
          v-for="bar in bars"
          :key="bar.name"
          :class="{ below: bar.below, left: bar.at > 50, own: bar === own }"
          :style="{ '--at': bar.at + '%' }"
        >
          <strong>{{ format(bar.value) }}</strong>
          {{ bar.name }}
        </li>
      </ul>
      <p class="summary">
        {{ summaryText }}
      </p>
    </div>
    <div class="details">
      <div>
        <h3>Latency, memory and build time</h3>
        <div class="scroll" tabindex="0">
          <table>
            <thead>
              <tr><th>Server</th><th>p99 latency</th><th>Memory in use</th><th>Build time (Linode)</th></tr>
            </thead>
            <tbody>
              <tr v-for="row in results.details.rows" :key="row.name">
                <th scope="row">{{ row.name }}</th>
                <td>{{ row.p99Ms }} ms</td>
                <td>{{ row.memoryMb }} MB</td>
                <td>{{ typeof row.buildSeconds === 'number' ? `${row.buildSeconds} s` : (row.buildSeconds ?? 'No build step') }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="note">{{ results.details.note }}</p>
      </div>
      <div>
        <h3>How to read this</h3>
        <p>{{ results.workload }}</p>
        <p>{{ results.measured }}</p>
        <a :href="results.method">See the method and raw data</a>
      </div>
    </div>
    <div v-if="results.buildTimes" class="build-times">
      <h3>{{ results.buildTimes.title }}</h3>
      <div class="scroll" tabindex="0">
        <table>
          <thead>
            <tr><th>App</th><th>Clean release build (median)</th><th>Clean range</th><th>One-line rebuild (median)</th><th>Rebuild range</th></tr>
          </thead>
          <tbody>
            <tr v-for="row in results.buildTimes.rows" :key="row.name">
              <th scope="row">{{ row.name }}</th>
              <td>{{ row.cleanSeconds }} s</td>
              <td>{{ row.cleanRange }}</td>
              <td>{{ row.rebuildSeconds }} s</td>
              <td>{{ row.rebuildRange }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="note">{{ results.buildTimes.note }}</p>
    </div>
  </template>
</template>

<style scoped>
.pending,
.card {
  border: 1px solid var(--line);
  border-radius: 22px;
  background: var(--card);
  box-shadow: 6px 6px 0 var(--shadow);
}
.pending {
  padding: 36px;
  font-size: 20px;
}
.choices,
.choices div {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.choices {
  gap: 12px 32px;
  margin-bottom: 22px;
}
.choices button {
  padding: 10px 18px;
  border: 1px solid var(--line);
  border-radius: 99px;
  background: var(--card);
  font-weight: 600;
  font-size: 15px;
}
.choices button[aria-pressed='true'] {
  background: var(--ink);
  color: var(--bg);
  box-shadow: 3px 3px 0 var(--orange);
}
.card {
  padding: 28px 36px 34px;
}
.unit,
.note {
  color: var(--muted);
  font-size: 14px;
}
.chart {
  position: relative;
  height: 262px;
  margin: 12px 0 28px;
}
.chart::before {
  content: '';
  position: absolute;
  inset: 118px 0;
  border: 1px solid var(--line);
  border-radius: 7px;
  background: linear-gradient(90deg, var(--orange) var(--own), var(--bg-alt) var(--own));
}
li {
  position: absolute;
  top: 0;
  left: var(--at);
  height: 118px;
  padding-left: 11px;
  border-left: 3px solid var(--ink);
  font-size: 15px;
  line-height: 1.5;
}
li strong {
  display: block;
  font: 700 25px/1.3 var(--sans);
}
li.left {
  padding: 0 11px 0 0;
  border: 0 solid var(--ink);
  border-right-width: 3px;
  text-align: right;
  transform: translateX(-100%);
}
li.below {
  top: 144px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}
li.own {
  border-color: var(--orange);
  color: var(--orange-ink);
}
.summary {
  padding-top: 22px;
  border-top: 1px dashed var(--line-soft);
  font-weight: 700;
  font-size: clamp(20px, 2.2vw, 28px);
  line-height: 1.25;
  letter-spacing: -0.03em;
}
.details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr));
  gap: 40px 56px;
  margin-top: 62px;
}
.build-times {
  margin-top: 48px;
}
h3 {
  margin-bottom: 16px;
  font-weight: 700;
  font-size: 22px;
  letter-spacing: -0.03em;
}
.scroll {
  overflow-x: auto;
}
table {
  width: 100%;
  border-collapse: collapse;
  white-space: nowrap;
}
th,
td {
  padding: 13px 0 13px 12px;
  border-bottom: 1px solid var(--line-soft);
  text-align: right;
  font-weight: 500;
}
th:first-child {
  padding-left: 0;
  text-align: left;
}
thead th {
  color: var(--muted);
}
tbody tr:first-child > * {
  font-weight: 700;
}
.note {
  margin-top: 16px;
}
.details p:not(.note) {
  margin-bottom: 14px;
  color: var(--ink-soft);
}
a {
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 4px;
}

/* The labels would overlap around one bar, so each server gets its own. */
@media (max-width: 640px) {
  .card {
    padding: 24px;
  }
  .chart {
    height: auto;
  }
  .chart::before {
    display: none;
  }
  li,
  li.left,
  li.below {
    position: static;
    display: block;
    height: auto;
    margin-bottom: 18px;
    padding: 0;
    border: 0;
    text-align: left;
    transform: none;
  }
  li::after {
    content: '';
    display: block;
    width: var(--at);
    height: 14px;
    margin-top: 4px;
    border-radius: 4px;
    background: var(--ink);
  }
  li.own::after {
    background: var(--orange);
  }
}
</style>
