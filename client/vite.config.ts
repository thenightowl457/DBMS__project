import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// You do NOT need a tailwind import here for version 3
export default defineConfig({
  plugins: [react()],
})
