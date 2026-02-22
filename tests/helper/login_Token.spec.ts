// fs, path: File system operations to save token to JSON
import * as fs from "fs";
import * as path from "path";
// test, expect: Playwright test runner and assertions
import { test, expect } from "@playwright/test";
// env.config: Environment variables (login URL, credentials)
import { LOGIN_URL, USERNAME, PASSWORD } from "../env.config";
// authTokenFile: Path to save bearer token JSON
import { AUTH_TOKEN_FILE } from "../../utils/authTokenFile";

test("login and print auth cookie token", async ({ page }) => {
  await page.goto(LOGIN_URL);
  await page
    .getByRole("textbox", { name: "Enter your email address" })
    .fill(USERNAME);
  await page
    .getByRole("textbox", { name: "Enter your password" })
    .fill(PASSWORD);
  await page.locator(".chakra-checkbox__control").click();
  await page.getByRole("button", { name: "Log in" }).click();

  // Instead of trusting networkidle timing (which differs per browser),
  // actively wait until the auth cookie appears.
  // Assert: Poll until token cookie exists (login successful)
  const tokenValue = await expect
    .poll(
      async () => {
        const cookies = await page.context().cookies(LOGIN_URL);
        const tokenCookie = cookies.find((c) => c.name === "token");
        return tokenCookie?.value;
      },
      { timeout: 15_000 },
    )
    .toBeTruthy();

  // Fetch cookies once more for logging (optional)
  const cookies = await page.context().cookies(LOGIN_URL);
  const tokenCookie = cookies.find((c) => c.name === "token");

  console.log("=== token cookie from response ===");
  console.log(tokenCookie);
  console.log("token value:", tokenCookie?.value);
  console.log("===================================");

  // Assert: Token cookie value should be truthy (not null/undefined/empty)
  expect(tokenCookie?.value).toBeTruthy();

  // Save bearer token to test-data
  const tokenData = {
    bearerToken: tokenCookie?.value,
    savedAt: new Date().toISOString(),
  };
  fs.mkdirSync(path.dirname(AUTH_TOKEN_FILE), { recursive: true });
  fs.writeFileSync(
    AUTH_TOKEN_FILE,
    JSON.stringify(tokenData, null, 2),
    "utf-8",
  );
  console.log("Saved bearer token to", AUTH_TOKEN_FILE);
});
