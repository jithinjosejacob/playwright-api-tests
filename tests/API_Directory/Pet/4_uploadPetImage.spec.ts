// fs: File system to read pet JSON and image file
import * as fs from "fs";
// path: Build file paths for image upload
import * as path from "path";
// test, expect, request: Playwright test runner, assertions, API context
import { test, expect, request } from "@playwright/test";
// env.config: Petstore API base URL from .env
import { PETSTORE_BASE_URL } from "../../env.config";
// logger: Winston-based logging (console + file)
import { logger } from "../../../utils/logger";
// createdPetFile: Path to stored pet JSON
import { CREATED_PET_FILE } from "../../../utils/createdPetFile";
// petHelpers: Type definition for pet object
import type { CreatePetBody } from "../../../utils/petHelpers";

const IMAGE_PATH = path.join(process.cwd(), "utils", "11.webp");

function loadStoredPet(): CreatePetBody | null {
  if (!fs.existsSync(CREATED_PET_FILE)) return null;
  const data = JSON.parse(fs.readFileSync(CREATED_PET_FILE, "utf-8"));
  return data?.id != null ? data : null;
}

test.describe("Pet API - Upload pet image", () => {
  test("POST /pet/{petId}/uploadImage uploads an image for the created pet", async () => {
    const storedPet = loadStoredPet();
    if (!storedPet) {
      test.skip(true, "Run 1_addPet.spec.ts first");
      return;
    }
    if (!fs.existsSync(IMAGE_PATH)) {
      test.skip(true, `Image not found: ${IMAGE_PATH}`);
      return;
    }

    const petId = storedPet.id;
    const url = `${PETSTORE_BASE_URL}/pet/${petId}/uploadImage`;
    const imageBuffer = fs.readFileSync(IMAGE_PATH);

    logger.info("POST pet uploadImage", { petId, imagePath: IMAGE_PATH });

    const api = await request.newContext({ baseURL: PETSTORE_BASE_URL });
    const response = await api.post(url, {
      headers: { Accept: "application/json" },
      multipart: {
        additionalMetadata: "This is a test image",
        file: {
          name: "11.webp",
          mimeType: "image/webp",
          buffer: imageBuffer,
        },
      },
    });
    const body = await response.json().catch(() => ({}));
    await api.dispose();

    logger.info("POST /pet/{petId}/uploadImage response", {
      status: response.status(),
      body,
    });
    // Assert: HTTP status should be 200 (OK)
    expect(response.status()).toBe(200);
    // Assert: Response body should contain code 200 and type "unknown"
    expect(body).toMatchObject({
      code: 200,
      type: "unknown",
    });
    // Assert: Message should be defined (contains upload confirmation)
    expect((body as { message?: string }).message).toBeDefined();
  });
});
