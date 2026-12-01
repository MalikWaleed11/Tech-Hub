import { execSync } from "node:child_process";

export default function globalSetup() {
  execSync("pnpm exec tsx --conditions=react-server --env-file-if-exists=.env.local scripts/e2e-setup.ts", {
    stdio: "inherit",
    env: { ...process.env, ALLOW_TEST_LOGIN: "1" },
  });
}
