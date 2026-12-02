import { expect, type Page } from "@playwright/test";
import { E2E_PASSWORD } from "./credentials";

export async function signIn(page: Page, username: string) {
  await page.goto("/login", { waitUntil: "networkidle" });
  await page.getByLabel("Email or username").fill(username);
  await page.getByLabel("Password").fill(E2E_PASSWORD);
  await page.getByRole("button", { name: "Login" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}
