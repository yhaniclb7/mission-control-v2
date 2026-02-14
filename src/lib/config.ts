export const openClawConfig = {
  name: "Mission Control v2",
  version: "0.1.0",
  openClawApiBase: process.env.OPENCLAW_API_BASE ?? "http://localhost:8787",
  wsUrl: process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8790",
  dataDir: "data"
};
