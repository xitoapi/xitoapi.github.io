<script setup>
import { ref } from 'vue'
import { useData, withBase } from 'vitepress'
import Benchmark from './Benchmark.vue'
import CopyCommand from './CopyCommand.vue'

const { isDark } = useData()
const github = 'https://github.com/xitoapi/xitoapi'
const docs = withBase('/xitoapi.html')
const libraries = 'https://github.com/fastapi-startkit/xito/blob/main/SETUP.md#running-on-another-machine'
const codonDocs = 'https://docs.exaloop.io/language/overview#differences-with-python'

const examples = { routes: 'Routes', depends: 'Depends', responses: 'Responses' }
const example = ref('routes')

const comparison = [
  ['Your code', 'Typed routes, models and Depends', 'The same routes, models and Depends'],
  ['Features', 'All of FastAPI', 'The core ones. Others stop the build'],
  ['Server', 'You add one, such as Uvicorn', 'Built in'],
  ['Runs on', 'Python', 'Its own native binary'],
  ['Start it', 'uvicorn app:app', 'build/app'],
  ['Python packages', 'Any package', 'Packages that Codon can compile'],
]
</script>

<template>
  <div class="landing">
    <header>
      <div class="wrap">
        <a class="logo" :href="withBase('/')"><img :src="withBase('/logo.svg')" alt="" width="30" height="30" />xitoapi<i>.</i></a>
        <nav aria-label="Main">
          <a :href="docs">Documentation</a>
          <a href="#benchmark">Benchmark</a>
          <a href="#compare">Compare</a>
        </nav>
        <a class="icon" :href="github" aria-label="GitHub"><span class="vpi-social-github" /></a>
        <button class="icon theme" type="button" aria-label="Dark mode" :aria-pressed="isDark" @click="isDark = !isDark">
          <span :class="isDark ? 'vpi-sun' : 'vpi-moon'" />
        </button>
      </div>
    </header>

    <main>
      <section class="hero">
        <div class="wrap">
          <div>
            <p class="status"><b>In development</b> FastAPI's API, compiled</p>
            <h1>Faster than <em>FastAPI.</em><br />Same API.</h1>
            <p class="lead">
              XitoAPI keeps the API you know: typed routes, models and Depends. Codon compiles your app into one native
              program with its own HTTP server.
            </p>
            <CopyCommand />
            <a class="button" :href="github">Follow on GitHub</a>
            <ul class="facts">
              <li>MIT licensed</li>
              <li>macOS and Linux</li>
              <li>No Python at run time</li>
            </ul>
          </div>
          <div class="code editor">
            <p class="badge">Compiles to <b>one</b> binary</p>
            <div class="bar" role="group" aria-label="Example">
              <button
                v-for="(label, id) in examples"
                :key="id"
                type="button"
                :aria-pressed="example === id"
                @click="example = id"
              >
                {{ label }}
              </button>
            </div>
            <div v-for="(_, id) in examples" v-show="example === id" :key="id" class="source"><slot :name="id" /></div>
            <p class="run"><i>$</i> xito build app.py &amp;&amp; build/app</p>
          </div>
        </div>
      </section>

      <!-- The design has a strip of company logos here. It waits for real names. -->
      <section class="binary">
        <div class="wrap">
          <div>
            <h2>One app.py.<br />One <mark>binary.</mark></h2>
            <p class="lead">One command turns your app.py into a native program. Start it, and your API is running.</p>
            <p>
              To run it on another machine, <a :href="libraries">copy Codon's libraries</a> along with it.
            </p>
          </div>
          <div class="code">
            <div class="bar">~/shop <b>Native binary</b></div>
            <slot name="terminal" />
          </div>
        </div>
      </section>

      <section id="benchmark" class="wrap">
        <div class="heading">
          <h2>XitoAPI, Laravel Rust and FastAPI, <em>measured.</em></h2>
          <p>The same Chirper MySQL JSON API on all three, measured across two Linode machines.</p>
        </div>
        <Benchmark />
      </section>

      <section id="compare" class="wrap">
        <div class="heading">
          <h2>FastAPI or XitoAPI?<br /><em>Same API, no Python.</em></h2>
          <p>You write both almost the same way. What changes is what you run.</p>
        </div>
        <div class="versus">
          <div v-for="(name, i) in ['FastAPI', 'XitoAPI']" :key="name" :class="name.toLowerCase()">
            <h3>{{ name }}</h3>
            <dl>
              <div v-for="row in comparison" :key="row[0]">
                <dt>{{ row[0] }}</dt>
                <dd :class="{ command: row[0] === 'Start it' }">
                  <template v-if="row[0] === 'Python packages' && name === 'XitoAPI'">
                    Packages that <a :href="codonDocs">Codon</a> can compile
                  </template>
                  <template v-else>{{ row[i + 1] }}</template>
                </dd>
              </div>
            </dl>
          </div>
          <span class="vs" aria-hidden="true">vs</span>
        </div>
      </section>

      <section id="install" class="install">
        <div class="wrap">
          <h2>Compile your app. <em>Keep your routes.</em></h2>
          <p class="lead">Needs <a href="https://docs.astral.sh/uv/">uv</a>. Save your app.py in the clone, and put <code>uv run</code> before the <code>xito</code> command.</p>
          <CopyCommand />
          <p>XitoAPI is in development and isn't on PyPI yet.</p>
          <div class="buttons">
            <a class="button" :href="github">Follow on GitHub</a>
            <a class="button" :href="docs">Read the XitoAPI docs</a>
          </div>
        </div>
      </section>
    </main>

    <footer>
      <div class="wrap">
        <div class="links">
          <p>MIT licensed. Built on <a href="https://github.com/fastapi-startkit/xito">Xito</a>, from FastAPI Startkit.</p>
          <nav aria-label="Footer">
            <a :href="docs">Docs</a>
            <a :href="github">GitHub</a>
            <a href="https://fastapi-startkit.github.io/">FastAPI Startkit</a>
          </nav>
        </div>
        <p class="wordmark" aria-hidden="true">xitoapi<i>.</i></p>
      </div>
    </footer>
  </div>
</template>

<style src="./landing.css"></style>
