import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js'

// `vite build` produces the published library bundles (dist/vue3-burger-menu.{common,umd}.js),
// with the CSS inlined in the JS. `vite build --mode demo` builds the playground app instead.
export default defineConfig(({ mode }) => {
  const resolve = {
    // Components are imported without the .vue extension
    extensions: ['.mjs', '.js', '.mts', '.ts', '.jsx', '.tsx', '.json', '.vue']
  }

  if (mode === 'demo') {
    return { resolve, plugins: [vue()], build: { outDir: 'dist-demo' } }
  }

  return {
    resolve,
    plugins: [vue(), cssInjectedByJsPlugin()],
    test: { environment: 'jsdom', include: ['tests/**/*.spec.js'] },
    publicDir: false,
    build: {
      cssCodeSplit: false,
      lib: {
        entry: 'src/components/index.js',
        name: 'vue3-burger-menu',
        formats: ['cjs', 'umd'],
        fileName: (format) => `vue3-burger-menu.${format === 'cjs' ? 'common' : 'umd'}.js`
      },
      rollupOptions: {
        external: ['vue'],
        output: { exports: 'default', globals: { vue: 'Vue' } }
      }
    }
  }
})
