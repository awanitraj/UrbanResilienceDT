import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Is block ko hatayein, ye aksar library ke exports ko block kar deta hai
})