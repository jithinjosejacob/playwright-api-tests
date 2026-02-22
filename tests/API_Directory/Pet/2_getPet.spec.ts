// fs: File system to read stored pet JSON
import * as fs from "fs";
// test, expect, request: Playwright test runner, assertions, API context
import { test, expect, request } from "@playwright/test";
// env.config: Petstore API base URL from .env
import { PETSTORE_BASE_URL } from "../../env.config";
// requestManager: Wrapper for HTTP requests with logging
import { requestManager } from "../../../utils/requestManager";
// logger: Winston-based logging (console + file)
import { logger } from "../../../utils/logger";
// createdPetFile: Path to stored pet JSON
import { CREATED_PET_FILE } from "../../../utils/createdPetFile";
// petHelpers: Type definition for pet object
import type { CreatePetBody } from "../../../utils/petHelpers";

function loadStoredPet(): CreatePetBody | null {
  if (!fs.existsSync(CREATED_PET_FILE)) return null;
  const data = JSON.parse(fs.readFileSync(CREATED_PET_FILE, "utf-8"));
  return data?.id != null ? data : null;
}

test.describe("Pet API - Get pet by ID", () => {
  test("GET /pet/{petId} returns the created pet", async () => {
    const storedPet = loadStoredPet();
    if (!storedPet) {
      test.skip(true, "Run 1_addPet.spec.ts first");
      return;
    }
    const { id: petId } = storedPet;

    const url = `${PETSTORE_BASE_URL}/pet/${petId}`;
    logger.info("GET pet by ID", { petId });

    const api = await request.newContext({ baseURL: PETSTORE_BASE_URL });
    const { status, body } = await requestManager.get(api, url);
    await api.dispose();

    logger.info("GET /pet/{petId} response", { status, body });
    // Assert: HTTP status should be 200 (OK)
    expect(status).toBe(200);
    // Assert: Response body should match stored pet (id, name, status)
    expect(body).toMatchObject({
      id: storedPet.id,
      name: storedPet.name,
      status: storedPet.status,
    });
    // Assert: Category should match stored pet category
    if (storedPet.category) {
      expect(
        (body as { category?: { id: number; name: string } }).category,
      ).toMatchObject({
        id: storedPet.category.id,
        name: storedPet.category.name,
      });
    }
    // Assert: Photo URLs should match stored pet
    expect((body as { photoUrls?: string[] }).photoUrls).toEqual(
      storedPet.photoUrls,
    );
  });
});
