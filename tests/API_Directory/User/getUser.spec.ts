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

test.describe("User API - Get user by username", () => {
  test("GET /user/{username} returns the created user", async () => {
    const storedUser = loadStoredUser();
    if (!storedUser) {
      test.skip(true, "Run createUser.spec.ts first");
      return;
    }
    const { username } = storedUser;

    const url = `${PETSTORE_BASE_URL}/user/${encodeURIComponent(username)}`;
    logger.info("GET user by username", { username });

    const api = await request.newContext({ baseURL: PETSTORE_BASE_URL });
    const { status, body } = await requestManager.get(api, url);
    await api.dispose();

    logger.info("GET /user/{username} response", { status, body });
    // Assert: HTTP status should be 200 (OK)
    expect(status).toBe(200);
    // Assert: Response body should match user object structure with correct username
    expect(body).toMatchObject({
      username,
      firstName: expect.any(String),
      lastName: expect.any(String),
      email: expect.any(String),
      password: expect.any(String),
      phone: expect.any(String),
      userStatus: expect.any(Number),
    });
    // Assert: User ID should be defined
    expect((body as { id?: number }).id).toBeDefined();
  });
});
