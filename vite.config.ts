import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig({
  plugins: [
    babel({
      presets: [reactCompilerPreset()],
      exclude: [/node_modules/, /src[\\/]worker[\\/]/],
    }),
    react(),
    cloudflare(),
  ],
  build: {
    target: "esnext",
    cssMinify: "esbuild",
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "vendor-react", test: /[\\/]node_modules[\\/](react|react-dom)[\\/]/ },
            { name: "vendor-zod", test: /[\\/]node_modules[\\/]zod[\\/]/ },
            { name: "vendor-devand-ui", test: /[\\/]packages[\\/]devand-ui[\\/]/ },
          ],
        },
      },
    },
  },
});
