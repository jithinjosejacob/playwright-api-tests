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

/**
 * Run this spec LAST. Once the user is deleted, login, getUser, and updateUser
 * will no longer work for that user. When running the full User folder with
 * --workers=1, this file runs last (z_ prefix sorts after other specs).
 */
function loadStoredUser(): CreateUserBody | null {
  if (!fs.existsSync(CREATED_USER_FILE)) return null;
  return JSON.parse(fs.readFileSync(CREATED_USER_FILE, "utf-8"));
}

test.describe("User API - Delete user", () => {
  test("DELETE /user/{username} deletes the created user", async () => {
    const storedUser = loadStoredUser();
    if (!storedUser) {
      test.skip(true, "Run createUser.spec.ts first to create a user");
      return;
    }
    const { username } = storedUser;

    const url = `${PETSTORE_BASE_URL}/user/${encodeURIComponent(username)}`;
    logger.info("DELETE user by username", { username });

    const api = await request.newContext({ baseURL: PETSTORE_BASE_URL });
    const { status, body } = await requestManager.delete(api, url);
    await api.dispose();

    // Log the response imported for m th utils folder
    logger.info("DELETE /user/{username} response", { status, body });

    // Assert: HTTP status should be 200 (OK)
    expect(status).toBe(200);
    // Assert: Response body should contain code 200 and type "unknown"
    expect(body).toMatchObject({
      code: 200,
      type: "unknown",
    });
    // Assert: Message should be the deleted username
    expect((body as { message?: string }).message).toBe(username);
  });
});
