import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages project site → base must match the repo name.
export default defineConfig({
  base: '/orientir-lms/',
  plugins: [react()],
})
