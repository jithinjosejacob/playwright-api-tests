// fs: File system to save created user JSON
import * as fs from "fs";
// test, expect, request: Playwright test runner, assertions, API context
import { test, expect, request } from "@playwright/test";
// env.config: Petstore API base URL from .env
import { PETSTORE_BASE_URL } from "../../env.config";
// requestManager: Wrapper for HTTP requests with logging
import { requestManager } from "../../../utils/requestManager";
// logger: Winston-based logging (console + file)
import { logger } from "../../../utils/logger";
// userHelpers: Random user data generator
import { randomUser } from "../../../utils/userHelpers";
// createdUserFile: Path to save user JSON for other specs
import { CREATED_USER_FILE } from "../../../utils/createdUserFile";

test.describe("User API - Create user", () => {
  test("POST /user creates a new user with random data", async () => {
    const userPayload = randomUser();
    logger.info("Creating user with payload", userPayload);

    const api = await request.newContext({ baseURL: PETSTORE_BASE_URL });
    const { status, body } = await requestManager.post(
      api,
      `${PETSTORE_BASE_URL}/user`,
      userPayload,
    );
    await api.dispose();

    logger.info("POST /user response", { status, body });
    // Assert: HTTP status should be 200 (OK)
    expect(status).toBe(200);
    // Assert: Response body should contain code 200 and type "unknown"
    expect(body).toMatchObject({
      code: 200,
      type: "unknown",
    });
    // Assert: Message should be defined (contains created user ID)
    expect((body as { message?: string }).message).toBeDefined();

    fs.writeFileSync(CREATED_USER_FILE, JSON.stringify(userPayload, null, 2), "utf-8");
    logger.info("Saved full user for login, getUser, updateUser specs", { file: CREATED_USER_FILE });
  });
});
