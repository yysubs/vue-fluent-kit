/// <reference types="vitest/config" />
import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  version: string
}

export default defineConfig({
  define: {
    __VFK_VERSION__: JSON.stringify(pkg.version),
  },
  plugins: [
    vue({
      template: {
        compilerOptions: {
          isCustomElement: (tag) => tag.startsWith('fluent-'),
        },
      },
    }),
  ],
  build: {
    lib: {
      entry: {
        index: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
        theme: fileURLToPath(new URL('./src/theme/index.ts', import.meta.url)),
        'custom-elements': fileURLToPath(new URL('./src/custom-elements.ts', import.meta.url)),
        accordion: fileURLToPath(new URL('./src/components/accordion/index.ts', import.meta.url)),
        'anchor-button': fileURLToPath(new URL('./src/components/anchor-button/index.ts', import.meta.url)),
        avatar: fileURLToPath(new URL('./src/components/avatar/index.ts', import.meta.url)),
        badge: fileURLToPath(new URL('./src/components/badge/index.ts', import.meta.url)),
        button: fileURLToPath(new URL('./src/components/button/index.ts', import.meta.url)),
        card: fileURLToPath(new URL('./src/components/card/index.ts', import.meta.url)),
        checkbox: fileURLToPath(new URL('./src/components/checkbox/index.ts', import.meta.url)),
        combobox: fileURLToPath(new URL('./src/components/combobox/index.ts', import.meta.url)),
        'compound-button': fileURLToPath(new URL('./src/components/compound-button/index.ts', import.meta.url)),
        'counter-badge': fileURLToPath(new URL('./src/components/counter-badge/index.ts', import.meta.url)),
        'date-picker': fileURLToPath(new URL('./src/components/date-picker/index.ts', import.meta.url)),
        dialog: fileURLToPath(new URL('./src/components/dialog/index.ts', import.meta.url)),
        divider: fileURLToPath(new URL('./src/components/divider/index.ts', import.meta.url)),
        drawer: fileURLToPath(new URL('./src/components/drawer/index.ts', import.meta.url)),
        'empty-state': fileURLToPath(new URL('./src/components/empty-state/index.ts', import.meta.url)),
        field: fileURLToPath(new URL('./src/components/field/index.ts', import.meta.url)),
        'file-upload': fileURLToPath(new URL('./src/components/file-upload/index.ts', import.meta.url)),
        image: fileURLToPath(new URL('./src/components/image/index.ts', import.meta.url)),
        input: fileURLToPath(new URL('./src/components/input/index.ts', import.meta.url)),
        label: fileURLToPath(new URL('./src/components/label/index.ts', import.meta.url)),
        link: fileURLToPath(new URL('./src/components/link/index.ts', import.meta.url)),
        menu: fileURLToPath(new URL('./src/components/menu/index.ts', import.meta.url)),
        'message-bar': fileURLToPath(new URL('./src/components/message-bar/index.ts', import.meta.url)),
        'message-bubble': fileURLToPath(new URL('./src/components/message-bubble/index.ts', import.meta.url)),
        'nav-drawer': fileURLToPath(new URL('./src/components/nav-drawer/index.ts', import.meta.url)),
        'nav-dropdown': fileURLToPath(new URL('./src/components/nav-dropdown/index.ts', import.meta.url)),
        popover: fileURLToPath(new URL('./src/components/popover/index.ts', import.meta.url)),
        'progress-bar': fileURLToPath(new URL('./src/components/progress-bar/index.ts', import.meta.url)),
        radio: fileURLToPath(new URL('./src/components/radio/index.ts', import.meta.url)),
        'rating-display': fileURLToPath(new URL('./src/components/rating-display/index.ts', import.meta.url)),
        'search-box': fileURLToPath(new URL('./src/components/search-box/index.ts', import.meta.url)),
        select: fileURLToPath(new URL('./src/components/select/index.ts', import.meta.url)),
        skeleton: fileURLToPath(new URL('./src/components/skeleton/index.ts', import.meta.url)),
        slider: fileURLToPath(new URL('./src/components/slider/index.ts', import.meta.url)),
        'spin-button': fileURLToPath(new URL('./src/components/spin-button/index.ts', import.meta.url)),
        spinner: fileURLToPath(new URL('./src/components/spinner/index.ts', import.meta.url)),
        'swatch-picker': fileURLToPath(new URL('./src/components/swatch-picker/index.ts', import.meta.url)),
        switch: fileURLToPath(new URL('./src/components/switch/index.ts', import.meta.url)),
        table: fileURLToPath(new URL('./src/components/table/index.ts', import.meta.url)),
        tabs: fileURLToPath(new URL('./src/components/tabs/index.ts', import.meta.url)),
        tag: fileURLToPath(new URL('./src/components/tag/index.ts', import.meta.url)),
        textarea: fileURLToPath(new URL('./src/components/textarea/index.ts', import.meta.url)),
        toast: fileURLToPath(new URL('./src/components/toast/index.ts', import.meta.url)),
        'toggle-button': fileURLToPath(new URL('./src/components/toggle-button/index.ts', import.meta.url)),
        tooltip: fileURLToPath(new URL('./src/components/tooltip/index.ts', import.meta.url)),
        tree: fileURLToPath(new URL('./src/components/tree/index.ts', import.meta.url)),
      },
      formats: ['es'],
      cssFileName: 'style',
    },
    rollupOptions: {
      external: ['vue', '@fluentui/tokens', /^@fluentui\/web-components(\/.*)?$/],
    },
    sourcemap: true,
    emptyOutDir: true,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    passWithNoTests: true,
  },
})
