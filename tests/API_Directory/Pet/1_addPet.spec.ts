// fs: File system to save created pet JSON
import * as fs from "fs";
// test, expect, request: Playwright test runner, assertions, API context
import { test, expect, request } from "@playwright/test";
// env.config: Petstore API base URL from .env
import { PETSTORE_BASE_URL } from "../../env.config";
// requestManager: Wrapper for HTTP requests with logging
import { requestManager } from "../../../utils/requestManager";
// logger: Winston-based logging (console + file)
import { logger } from "../../../utils/logger";
// petHelpers: Random pet data generator
import { randomPet } from "../../../utils/petHelpers";
// createdPetFile: Path to save pet JSON for other specs
import { CREATED_PET_FILE } from "../../../utils/createdPetFile";

test.describe("Pet API - Add pet", () => {
  test("POST /pet adds a new pet to the store", async () => {
    const petPayload = randomPet();
    logger.info("Adding pet with payload", petPayload);

    const api = await request.newContext({ baseURL: PETSTORE_BASE_URL });
    const { status, body } = await requestManager.post(
      api,
      `${PETSTORE_BASE_URL}/pet`,
      petPayload,
    );
    await api.dispose();

    logger.info("POST /pet response", { status, body });
    // Assert: HTTP status should be 200 (OK)
    expect(status).toBe(200);
    // Assert: Response body should match sent pet payload (id, name, status)
    expect(body).toMatchObject({
      id: petPayload.id,
      name: petPayload.name,
      status: petPayload.status,
    });
    // Assert: Category should match if provided
    if (petPayload.category) {
      expect(
        (body as { category?: { id: number; name: string } }).category,
      ).toMatchObject({
        id: petPayload.category.id,
        name: petPayload.category.name,
      });
    }
    // Assert: Photo URLs should match sent payload
    expect((body as { photoUrls?: string[] }).photoUrls).toEqual(
      petPayload.photoUrls,
    );

    fs.writeFileSync(
      CREATED_PET_FILE,
      JSON.stringify(petPayload, null, 2),
      "utf-8",
    );

    logger.info("Saved pet for other Pet specs", { file: CREATED_PET_FILE });
  });
});
