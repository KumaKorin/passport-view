import { execSync } from 'node:child_process'
import { existsSync, readFileSync, renameSync } from 'node:fs'
import { resolve } from 'node:path'

import react from '@vitejs/plugin-react-swc'
import { defineConfig, type Plugin } from 'vite'
import tsconfigPaths from 'vite-tsconfig-paths'

const pkg = JSON.parse(readFileSync(resolve(__dirname, 'package.json'), 'utf-8')) as { version?: string }
const commitHash = execSync('git rev-parse --short=6 HEAD').toString().trim()
const buildTime = new Date()
    .toLocaleDateString('zh-CN', { year: '2-digit', month: '2-digit', day: '2-digit' })
    .replace(/\//g, '')
const buildVersion = `${commitHash}:${buildTime}`
const appVersion = pkg.version || '1.0.0'

const rawBase = process.env.VITE_ADMIN_BASE || '/admin/'
const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`

const apiProxy = {
    '/api': {
        target: 'http://localhost:3005',
        changeOrigin: true
    }
}

const adminHtmlPlugin = (): Plugin => ({
    name: 'passport-admin-html-entry',
    enforce: 'post',
    configureServer(server) {
        server.middlewares.use((req, _res, next) => {
            const url = req.url || '/'
            const isAsset =
                url.startsWith('/api') ||
                url.startsWith('/src/') ||
                url.startsWith('/@') ||
                url.startsWith('/node_modules/') ||
                /\.[a-zA-Z0-9]+(\?|$)/.test(url)

            if (!isAsset) {
                req.url = '/admin.html'
            }
            next()
        })
    },
    generateBundle(_options, bundle) {
        const htmlAsset = bundle['admin.html']
        if (htmlAsset) {
            htmlAsset.fileName = 'index.html'
            delete bundle['admin.html']
            bundle['index.html'] = htmlAsset
        }
    },
    closeBundle() {
        const srcHtml = resolve(__dirname, 'dist/admin/admin.html')
        const destHtml = resolve(__dirname, 'dist/admin/index.html')
        if (existsSync(srcHtml)) {
            renameSync(srcHtml, destHtml)
        }
    }
})

export default defineConfig({
    base: normalizedBase,
    plugins: [react(), tsconfigPaths(), adminHtmlPlugin()],
    define: {
        __BUILD_VERSION__: JSON.stringify(buildVersion),
        __APP_VERSION__: JSON.stringify(appVersion),
        __COMMIT_HASH__: JSON.stringify(commitHash)
    },
    build: {
        outDir: 'dist/admin',
        emptyOutDir: true,
        rollupOptions: {
            input: resolve(__dirname, 'admin.html')
        }
    },
    server: {
        proxy: apiProxy,
        port: 30660
    },
    preview: {
        proxy: apiProxy,
        port: 30661
    }
})
