/**
 * headerBuilder.ts - HTTP header builder for API requests.
 *
 * Provides:
 * - acceptJson(): Headers for JSON response
 * - withAuth(token): Headers with Bearer token
 * - withContentType(type): Headers with custom content-type
 * - build(options): Flexible header builder with json/auth/contentType options
 *
 * Includes default User-Agent header for all requests.
 * No external libraries used - pure TypeScript.
 */

export type HeaderMap = Record<string, string>;

export function headerBuilder(): {
  acceptJson: () => HeaderMap;
  withAuth: (token: string) => HeaderMap;
  withContentType: (contentType: string) => HeaderMap;
  build: (options?: {
    json?: boolean;
    auth?: string;
    contentType?: string;
  }) => HeaderMap;
} {
  const defaults: HeaderMap = {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  };

  return {
    acceptJson(): HeaderMap {
      return { ...defaults, accept: "application/json" };
    },
    withAuth(token: string): HeaderMap {
      return { ...defaults, Authorization: `Bearer ${token}` };
    },
    withContentType(contentType: string): HeaderMap {
      return { ...defaults, "Content-Type": contentType };
    },
    build(options?: {
      json?: boolean;
      auth?: string;
      contentType?: string;
    }): HeaderMap {
      let headers = { ...defaults };
      if (options?.json) {
        headers["accept"] = "application/json";
        headers["Content-Type"] = "application/json";
      }
      if (options?.auth) {
        headers["Authorization"] = `Bearer ${options.auth}`;
      }
      if (options?.contentType) {
        headers["Content-Type"] = options.contentType;
      }
      return headers;
    },
  };
}
