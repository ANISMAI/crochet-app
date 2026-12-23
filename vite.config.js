import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// Semasa `npm run dev`, endpoint /api/pattern dijalankan terus dalam server Vite.
function apiDev() {
  return {
    name: "api-dev",
    configureServer(server) {
      server.middlewares.use("/api/pattern", async (req, res) => {
        const { handlePattern } = await server.ssrLoadModule("/server/pattern.js");
        const { runWebHandler } = await server.ssrLoadModule("/server/node-adapter.js");
        req.url = "/api/pattern";
        await runWebHandler(handlePattern, req, res);
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Muatkan .env (ANTHROPIC_API_KEY, APP_PASSWORD) untuk kod server semasa dev.
  Object.assign(process.env, loadEnv(mode, process.cwd(), ""));
  return { plugins: [react(), apiDev()] };
});
