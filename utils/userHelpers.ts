/**
 * userHelpers.ts - User API data types and random data generator.
 *
 * Provides:
 * - TypeScript interface for Petstore User API (CreateUserBody)
 * - randomUser() function to generate random user payloads for testing
 * - randomString() helper for generating unique strings
 *
 * No external libraries used - pure TypeScript.
 */

/** Petstore Create User request body. */
export interface CreateUserBody {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  userStatus: number;
}

export function randomString(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
}

export function randomUser(): CreateUserBody {
  const ts = Date.now();
  const r = Math.floor(Math.random() * 1e6);
  return {
    id: ts % 1e9,
    username: randomString("testuser"),
    firstName: randomString("FirstName"),
    lastName: randomString("LastName"),
    email: `${randomString("testuser")}@example.com`,
    password: `${randomString("password")}!`,
    phone: `+91-987-${String(r).slice(0, 7)}`,
    userStatus: 0,
  };
}
