import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    watch: {
      // Exclude Rust/Cargo build output — prevents EBUSY crash when tauri build runs alongside dev server
      ignored: ["**/src-tauri/target/**", "**/src-tauri/.cargo/**"],
    },
  },
  // Also exclude from dep-scanning
  optimizeDeps: {
    exclude: [],
  },
});
