API and UI tests using Playwright (TypeScript), with HTML and Allure reporting.

npm install
npx playwright install chromium

````

## Logging

Uses **Winston** logging library with daily rotating files.

| Library | Purpose |
|---------|---------|
| `winston` | Core logging library |
| `winston-daily-rotate-file` | Daily log rotation |

**Features:**
- Console output (colorized)
- File output: `logs/test-YYYY-MM-DD.log`
- Daily rotation, keeps last 14 days
- Log level configurable via `LOG_LEVEL` env var (default: `info`)

**Usage in tests:**
```typescript
import { logger } from "../utils/logger";

logger.info("POST /pet response", { status, body });
logger.error("Request failed", error);
logger.debug("Debug data", obj);  // only shows if LOG_LEVEL=debug
```


---
inside .env file if you want to change enviorment
APP_ENV=view
APP_ENV=dev

## Run Tests

| `npx playwright test`
| `npx playwright test tests/API_Directory/User`
| `npx playwright test tests/API_Directory/Pet`
| `npx playwright test tests/login_Token.spec.ts`
| `npx playwright test --headed`                  Run with browservisible
| `npx playwright test --debug

**API test order (with `workers: 1`):**

- **User:** createUser → login → getUser → updateUser → z_deleteUser
- **Pet:** 1_addPet → 2_getPet → 3_findPetsByStatus → 4_uploadPetImage → 5_deletePet



## Reports

### Playwright HTML report

npx playwright show-report


Report output directory: `playwright-report/` (configurable in `playwright.config.ts`).

### Allure report

npx playwright test

# 2) Generate report
npm run allure:generate

# 3) Open report in browser
npm run allure:open
```

One-shot (generate + open without saving report folder):


npm run allure:serve
```

**Set log level in .env:**
```env
LOG_LEVEL=debug
```

## Project structure

```
playwright.config.ts     # Playwright config, loads .env
tests/
  env.config.ts          # LOGIN_URL, PETSTORE_BASE_URL, etc. from .env
  objectToJson_UI.spec.ts
  helper/                # Helper/utility specs
    login_Token.spec.ts  # UI login + grab token (saves to test-data)
    objectToJson_API.spec.ts
  API_Directory/
    User/                # User API specs
    Pet/                 # Pet API specs (1_–5_)
utils/                   # Shared helpers (requestManager, logger, petHelpers, userHelpers, etc.)
test-data/               # Runtime JSON data (gitignored)
  Auth/bearer-token.json # Created by login_Token spec
  User/created-user.json # Created by createUser spec
  Pet/created-pet.json   # Created by addPet spec
logs/                    # Winston log files (gitignored, rotates daily)
  test-YYYY-MM-DD.log    # Daily log files





Requirements

1) Handle auth through browser login and grabbing network token(do a dummy flow) using playwright and typescript
  ->login_Token.spec.ts
grabs login auth token and prints it

2) convert js object to json for test body
  ->ObjectToJson_UI.spec.ts
      grabs the api responce object and parse it to json
  ->ObjectToJson_API.spec.ts
     grabs the api responce from API and parse it to json

3) Use Playwright test runner
   npx playwright test --headed
   npx playwright test

4) Under tests, multiple api tests will be there , subdirectories for each api we have
  API_Directory
    ->Pet
    ->User

4) Utilities to manage utils which are common and specific to each api

     utils folder

5) Generate an html report

    npx playwright show-report
    npm run allure:serve

6) Handle seperate configuration for each api test


7) Toggle between different environments using .env
    APP_ENV=view
    APP_ENV=dev

````
