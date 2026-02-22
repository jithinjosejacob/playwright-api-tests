/**
 * petHelpers.ts - Pet API data types and random data generator.
 *
 * Provides:
 * - TypeScript interfaces for Petstore Pet API (PetCategory, PetTag, CreatePetBody)
 * - randomPet() function to generate random pet payloads for testing
 *
 * No external libraries used - pure TypeScript.
 */

/** Petstore Pet category object. */
export interface PetCategory {
  id: number;
  name: string;
}

export interface PetTag {
  id?: number;
  name?: string;
}

export interface CreatePetBody {
  id: number;
  category?: PetCategory;
  name: string;
  photoUrls: string[];
  tags?: PetTag[];
  status: "available" | "pending" | "sold";
}

function randomId(): number {
  return Math.floor(Date.now() / 1000) + Math.floor(Math.random() * 1e4);
}

export function randomPet(): CreatePetBody {
  const id = randomId();
  const r = Math.floor(Math.random() * 1e6);
  return {
    id,
    category: {
      id: id % 1000,
      name: `Category_${r}`,
    },
    name: `Pet_Dog_${r}`,
    photoUrls: [
      "https://images.pexels.com/photos/19024652/pexels-photo-19024652.jpeg?cs=srgb&dl=pexels-csibeman-19024652.jpg&fm=jpg",
    ],
    tags: [{ id: 0, name: "Tag1_Dog" }],
    status: "available",
  };
}
