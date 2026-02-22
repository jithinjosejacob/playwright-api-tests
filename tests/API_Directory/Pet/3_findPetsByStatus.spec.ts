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

test.describe("Pet API - Find pets by status", () => {
  test("GET /pet/findByStatus?status=available includes the added pet and matches its data", async () => {
    const storedPet = loadStoredPet();
    if (!storedPet) {
      test.skip(true, "Run 1_addPet.spec.ts first");
      return;
    }

    const url = `${PETSTORE_BASE_URL}/pet/findByStatus?status=available`;
    logger.info("GET pets by status", { status: "available" });

    const api = await request.newContext({ baseURL: PETSTORE_BASE_URL });
    const { status, body } = await requestManager.get(api, url);
    await api.dispose();

    logger.info("GET /pet/findByStatus response", { status, body });
    // Assert: HTTP status should be 200 (OK)
    expect(status).toBe(200);
    // Assert: Response should be an array of pets
    expect(Array.isArray(body)).toBe(true);

    const pets = body as Array<{
      id: number;
      name: string;
      status: string;
      category?: { id: number; name: string };
      photoUrls?: string[];
      tags?: Array<{ id?: number; name?: string }>;
    }>;
    const foundPet = pets.find((p) => p.id === storedPet.id);
    // Assert: Created pet should exist in the available pets list
    expect(foundPet).toBeDefined();
    // Assert: Found pet should match stored pet data (id, name, status)
    expect(foundPet).toMatchObject({
      id: storedPet.id,
      name: storedPet.name,
      status: storedPet.status,
    });
    // Assert: Category should match stored pet category
    if (storedPet.category) {
      expect(foundPet!.category).toMatchObject({
        id: storedPet.category.id,
        name: storedPet.category.name,
      });
    }
    // Assert: Photo URLs should match stored pet
    expect(foundPet!.photoUrls).toEqual(storedPet.photoUrls);

    if (foundPet) {
      const border = "*******************************";
      const petJson = JSON.stringify(foundPet, null, 2);
      console.log(`\n${border}\nPet is available:\n${petJson}\n${border}\n`);
    }
  });
});
