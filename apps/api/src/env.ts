import { existsSync } from "fs";
import { resolve } from "path";

// Load local .env before AppModule evaluates JWT/secret config (existing env vars take precedence).
const loadEnv = (process as { loadEnvFile?: (path?: string) => void }).loadEnvFile;
if (typeof loadEnv === "function") {
  for (const p of [resolve(process.cwd(), ".env"), resolve(process.cwd(), "..", "..", ".env")]) {
    if (existsSync(p)) {
      loadEnv(p);
      break;
    }
  }
}
