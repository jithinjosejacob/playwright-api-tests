/**
 * createdUserFile.ts - Path constant for created user JSON file.
 *
 * The createUser.spec.ts writes the user payload here after creating a user.
 * Other User specs (login, getUser, updateUser, deleteUser) read this file.
 */

// path: Node.js path module to build cross-platform file paths
import * as path from "path";

/** Path to shared credentials file: createUser writes it; login and getUser read it. */
export const CREATED_USER_FILE = path.join(process.cwd(), "test-data", "User", "created-user.json");
