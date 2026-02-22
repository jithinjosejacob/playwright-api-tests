/**
 * requestManager.ts - Wrapper for Playwright APIRequestContext.
 *
 * Provides consistent API calls with:
 * - Automatic header building (JSON content-type, auth)
 * - Logging of all requests via Winston logger
 * - Unified response format { status, body }
 *
 * Methods: get(), post(), put(), delete()
 */

// @playwright/test: Playwright's APIRequestContext type for API testing
import type { APIRequestContext } from "@playwright/test";
// headerBuilder: Helper to build HTTP headers (JSON, auth, content-type)
import { headerBuilder } from "./headerBuilder";
// logger: Winston-based logger for request logging
import { logger } from "./logger";

export type RequestOptions = {
  headers?: Record<string, string>;
  json?: boolean;
};

export const requestManager = {
  builder: headerBuilder(),

  async get(
    request: APIRequestContext,
    url: string,
    options: RequestOptions = {}
  ): Promise<{ status: number; body: unknown }> {
    const headers = options.headers ?? this.builder.acceptJson();
    logger.info("GET", { url });
    const response = await request.get(url, { headers });
    const body = options.json !== false ? await response.json().catch(() => ({})) : await response.text();
    return { status: response.status(), body };
  },

  async post(
    request: APIRequestContext,
    url: string,
    body?: unknown,
    options: RequestOptions = {}
  ): Promise<{ status: number; body: unknown }> {
    const headers = options.headers ?? this.builder.build({ json: true });
    logger.info("POST", { url });
    const response = await request.post(url, { headers, data: body });
    const responseBody = options.json !== false ? await response.json().catch(() => ({})) : await response.text();
    return { status: response.status(), body: responseBody };
  },

  async put(
    request: APIRequestContext,
    url: string,
    body?: unknown,
    options: RequestOptions = {}
  ): Promise<{ status: number; body: unknown }> {
    const headers = options.headers ?? this.builder.build({ json: true });
    logger.info("PUT", { url });
    const response = await request.put(url, { headers, data: body });
    const responseBody = options.json !== false ? await response.json().catch(() => ({})) : await response.text();
    return { status: response.status(), body: responseBody };
  },

  async delete(
    request: APIRequestContext,
    url: string,
    options: RequestOptions = {}
  ): Promise<{ status: number; body: unknown }> {
    const headers = options.headers ?? this.builder.acceptJson();
    logger.info("DELETE", { url });
    const response = await request.delete(url, { headers });
    const body = options.json !== false ? await response.json().catch(() => ({})) : await response.text();
    return { status: response.status(), body };
  },
};
