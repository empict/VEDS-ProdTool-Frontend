import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
    plugins: [vue()],

    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
    },

    server: {
        proxy: {
            '/api/v1/odoo': {
                target: 'http://localhost:8155',   // jouw Spring Boot backend
                changeOrigin: true,
            }
        }
    }
})
