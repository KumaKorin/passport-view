import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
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

const apiProxy = {
    '/api': {
        target: 'http://localhost:3005', // 你的 Fastify 后端地址
        changeOrigin: true
    }
}

const adminPreviewFallbackPlugin = (): Plugin => ({
    name: 'passport-admin-preview-fallback',
    configurePreviewServer(server) {
        server.middlewares.use((req, _res, next) => {
            const rawUrl = req.url || '/'
            const pathname = rawUrl.split('?')[0]
            if (pathname === '/admin' || (pathname.startsWith('/admin/') && !/\.[a-zA-Z0-9]+$/.test(pathname))) {
                req.url = '/admin/index.html'
            }
            next()
        })
    }
})

// https://vite.dev/config/
export default defineConfig({
    plugins: [react(), tsconfigPaths(), adminPreviewFallbackPlugin()],
    define: {
        __BUILD_VERSION__: JSON.stringify(buildVersion),
        __APP_VERSION__: JSON.stringify(appVersion),
        __COMMIT_HASH__: JSON.stringify(commitHash)
    },
    server: {
        proxy: apiProxy,
        port: 30659
    },
    preview: {
        proxy: apiProxy
    }
})
