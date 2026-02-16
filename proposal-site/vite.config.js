import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
export default defineConfig({
    base: '/worldseafood-mvp/proposal/',
    plugins: [react()],
    resolve: {
        alias: { '@': path.resolve(__dirname, './src') },
    },
    server: { port: 5174 },
    build: { outDir: 'dist', sourcemap: true },
});
