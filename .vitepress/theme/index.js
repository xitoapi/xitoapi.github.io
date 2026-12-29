import DefaultTheme from 'vitepress/theme'
import '@fontsource-variable/instrument-sans/standard.css'
import '@fontsource/instrument-serif/400-italic.css'
import '@fontsource-variable/jetbrains-mono/wght.css'
import Layout from './Layout.vue'
import Landing from './Landing.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('Landing', Landing)
  },
}
