import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    server: {
      entry: "server",
    },
  },

  vite: {
    server: {
      proxy: {
        "/glamride": {
          target: "http://localhost",
          changeOrigin: true,
          secure: false,
        },
      },
    },
  },
});
