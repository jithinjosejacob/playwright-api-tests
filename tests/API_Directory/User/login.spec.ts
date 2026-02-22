// fs: File system to read stored user JSON
import * as fs from "fs";
// test, expect, request: Playwright test runner, assertions, API context
import { test, expect, request } from "@playwright/test";
// env.config: Petstore API base URL from .env
import { PETSTORE_BASE_URL } from "../../env.config";
// requestManager: Wrapper for HTTP requests with logging
import { requestManager } from "../../../utils/requestManager";
// logger: Winston-based logging (console + file)
import { logger } from "../../../utils/logger";
// createdUserFile: Path to stored user JSON
import { CREATED_USER_FILE } from "../../../utils/createdUserFile";
// userHelpers: Type definition for user object
import type { CreateUserBody } from "../../../utils/userHelpers";

function loadStoredUser(): CreateUserBody | null {
  if (!fs.existsSync(CREATED_USER_FILE)) return null;
  return JSON.parse(fs.readFileSync(CREATED_USER_FILE, "utf-8"));
}

test.describe("User API - Login", () => {
  test("GET /user/login logs user into the system", async () => {
    const storedUser = loadStoredUser();
    if (!storedUser) {
      test.skip(true, "Run createUser.spec.ts first to create a user");
      return;
    }
    const { username, password } = storedUser;

    const loginUrl = `${PETSTORE_BASE_URL}/user/login?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`;
    logger.info("Logging in", { username });

    const api = await request.newContext({ baseURL: PETSTORE_BASE_URL });
    const { status, body } = await requestManager.get(api, loginUrl);
    await api.dispose();

    logger.info("GET /user/login response", { status, body });
    // Assert: HTTP status should be 200 (OK)
    expect(status).toBe(200);
    // Assert: Response body should contain code 200 and type "unknown"
    expect(body).toMatchObject({
      code: 200,
      type: "unknown",
    });
    // Assert: Message should contain "logged in" confirmation
    const message = (body as { message?: string }).message ?? "";
    expect(message).toContain("logged in");
  });
});

