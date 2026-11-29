import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";

import { tanstackStart } from "@tanstack/react-start/plugin/vite";

import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

const config = defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  plugins: [
    tanstackStart(),
    nitro({ rollupConfig: { external: [/^@sentry\//] } }),
    tailwindcss(),
    viteReact(),
  ],
});

export default config;
