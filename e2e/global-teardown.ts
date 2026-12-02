import { execSync } from "node:child_process";

export default function globalTeardown() {
  execSync("pnpm e2e:clean", { stdio: "inherit", cwd: process.cwd() });
}
