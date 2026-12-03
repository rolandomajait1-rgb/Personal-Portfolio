import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Automatically uses '/' on Vercel and '/Personal-Portfolio/' on GitHub Pages
const isVercel = Boolean(globalThis.process?.env?.VERCEL);

// https://vite.dev/config/
export default defineConfig({
    base: isVercel ? '/' : '/Personal-Portfolio/',
    plugins: [react()],
    build: {
        rollupOptions: {
            output: {
                manualChunks: {
                    three: ['three'],
                    icons: ['lucide-react'],
                },
            },
        },
        chunkSizeWarningLimit: 700,
    },
});
