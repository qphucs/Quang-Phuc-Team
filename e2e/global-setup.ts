import { execSync } from "node:child_process";

export default function globalSetup() {
  execSync("pnpm e2e:seed", { stdio: "inherit", cwd: process.cwd() });
}
