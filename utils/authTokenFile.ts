/**
 * authTokenFile.ts - Path constant for bearer token JSON file.
 *
 * The login_Token.spec.ts writes the bearer token here after UI login.
 * Other specs can import and read this file to use the token for authenticated API calls.
 */

// path: Node.js path module to build cross-platform file paths
import * as path from "path";

/** Path to stored bearer token file: login_Token writes it; other specs can read it. */
export const AUTH_TOKEN_FILE = path.join(process.cwd(), "test-data", "Auth", "bearer-token.json");
