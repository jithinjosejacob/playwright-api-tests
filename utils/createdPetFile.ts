/**
 * createdPetFile.ts - Path constant for created pet JSON file.
 *
 * The 1_addPet.spec.ts writes the pet payload here after creating a pet.
 * Other Pet specs (getPet, findByStatus, uploadImage, deletePet) read this file.
 */

// path: Node.js path module to build cross-platform file paths
import * as path from "path";

/** Path to shared pet file: addPet writes it; other Pet specs can read it. */
export const CREATED_PET_FILE = path.join(process.cwd(), "test-data", "Pet", "created-pet.json");
