import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import path from "node:path";

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    exclude: ["node_modules", ".next", "e2e/**"],
  },
  resolve: {
    alias: {
      // The `server-only` package throws unconditionally unless a bundler
      // sets the `react-server` export condition (as Next.js's webpack
      // config does). Vitest runs in plain Node, so point it at the
      // package's no-op build instead — the same data-layer modules stay
      // exercisable in tests while still failing a real Next.js client
      // build if ever imported from a Client Component.
      "server-only": path.resolve(
        __dirname,
        "node_modules/server-only/empty.js"
      ),
    },
  },
});
