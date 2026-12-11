import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ plugins: [react()], publicDir: 'hw2/public', server: { proxy: { '/api': 'http://127.0.0.1:3001' } }, test: { environment: 'node', maxWorkers: 2, testTimeout: 30000, hookTimeout: 180000 } });
