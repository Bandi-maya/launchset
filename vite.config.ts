import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// VITE_BASE lets the same source produce a root-hosted build and a
// GitHub project-page build (/launchset/) without editing anything.
export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [react(), tailwindcss()],
  build: { target: 'es2020', cssCodeSplit: false },
})
