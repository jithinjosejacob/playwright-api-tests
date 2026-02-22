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

/**
 * Execution order: 1_addPet → 2_getPet → 3_findPetsByStatus → 4_uploadPetImage → 5_deletePet.
 * With workers: 1, specs run in this order (numbered prefix = priority).
 */
function loadStoredPet(): CreatePetBody | null {
  if (!fs.existsSync(CREATED_PET_FILE)) return null;
  const data = JSON.parse(fs.readFileSync(CREATED_PET_FILE, "utf-8"));
  return data?.id != null ? data : null;
}

test.describe("Pet API - Delete pet", () => {
  test("DELETE /pet/{petId} deletes the created pet", async () => {
    const storedPet = loadStoredPet();
    if (!storedPet) {
      test.skip(true, "Run 1_addPet.spec.ts first");
      return;
    }
    const { id: petId } = storedPet;

    const url = `${PETSTORE_BASE_URL}/pet/${petId}`;
    logger.info("DELETE pet by ID", { petId });

    const api = await request.newContext({ baseURL: PETSTORE_BASE_URL });
    const { status, body } = await requestManager.delete(api, url);
    await api.dispose();

    logger.info("DELETE /pet/{petId} response", { status, body });
    // Assert: HTTP status should be 200 (OK)
    expect(status).toBe(200);
    // Assert: If response has code field, it should be 200
    if (body && typeof body === "object" && "code" in body) {
      expect((body as { code?: number }).code).toBe(200);
    }
  });
});
