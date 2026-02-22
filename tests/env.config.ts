function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Environment variable ${name} is required but not set`);
  }
  return value;
}

export const APP_ENV = (process.env.APP_ENV || "view").toLowerCase();

const VIEW_LOGIN_URL = required("VIEW_LOGIN_URL");
const DEV_LOGIN_URL = required("DEV_LOGIN_URL");

export const LOGIN_URL = APP_ENV === "dev" ? DEV_LOGIN_URL : VIEW_LOGIN_URL;

export const USERNAME = required("USERNAME");
export const PASSWORD = required("PASSWORD");

/** Petstore Swagger API base URL for API tests. */
export const PETSTORE_BASE_URL = process.env.PETSTORE_BASE_URL || "https://petstore.swagger.io/v2";
