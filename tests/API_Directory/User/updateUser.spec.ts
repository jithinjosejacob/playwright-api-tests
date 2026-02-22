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

test.describe("User API - Update user", () => {
  test("PUT /user/{username} updates the created user", async () => {
    const storedUser = loadStoredUser();
    if (!storedUser) {
      test.skip(true, "Run createUser.spec.ts first to create a user");
      return;
    }
    const { username } = storedUser;

    const updatedBody: CreateUserBody = {
      id: storedUser.id,
      username: storedUser.username,
      firstName: "UpdatedFirst",
      lastName: "UpdatedLast",
      email: "updated@example.com",
      password: storedUser.password,
      phone: "+91-987-000000",
      userStatus: 1,
    };

    const url = `${PETSTORE_BASE_URL}/user/${encodeURIComponent(username)}`;
    logger.info("PUT user by username", { username });

    const api = await request.newContext({ baseURL: PETSTORE_BASE_URL });
    const { status, body } = await requestManager.put(api, url, updatedBody);
    await api.dispose();

    logger.info("PUT /user/{username} response", { status, body });
    // Assert: HTTP status should be 200 (OK)
    expect(status).toBe(200);
    // Assert: Response body should contain code 200 and type "unknown"
    expect(body).toMatchObject({
      code: 200,
      type: "unknown",
    });
    // Assert: Message should be defined (contains updated user ID)
    expect((body as { message?: string }).message).toBeDefined();
  });
});
