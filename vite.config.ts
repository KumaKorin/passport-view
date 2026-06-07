import react from '@vitejs/plugin-react-swc'
import { execSync } from 'node:child_process'
import { defineConfig } from 'vite'
import tsconfigPaths from 'vite-tsconfig-paths'

const commitHash = execSync('git rev-parse --short=6 HEAD').toString().trim()
const buildTime = new Date()
    .toLocaleDateString('zh-CN', { year: '2-digit', month: '2-digit', day: '2-digit' })
    .replace(/\//g, '')
const buildVersion = `${commitHash}:${buildTime}`

// https://vite.dev/config/
export default defineConfig({
    plugins: [react(), tsconfigPaths()],
    define: {
        __BUILD_VERSION__: JSON.stringify(buildVersion)
    },
    server: {
        proxy: {
            '/api': {
                target: 'http://localhost:3005', // 你的 Fastify 后端地址
                changeOrigin: true
            }
        },
        port: 30659
    }
})
