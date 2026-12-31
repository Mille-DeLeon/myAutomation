# myAutomation

Automated browser tests for [Test Automation Practice](https://testautomationpractice.blogspot.com/), built with **Playwright** and **BDD (Gherkin)** using TypeScript.

Tests are written in plain English like this:

```gherkin
Feature: Practice site home page

  Scenario: Open the practice site
    Given I open the home page
    Then the page title should contain "Automation Testing Practice"
```

and Playwright runs them in a real browser. The code behind each step uses the **Component-Based Page Object Model (CBPOM)** (see [step 10](#10-page-object-model-pom)): every page of the site has a class, built from smaller component classes (header, menus, form) that hold the selectors and actions.

Right now tests run in **Chrome (Chromium) only**, in a visible, maximized window, one test at a time. Firefox and Safari/WebKit are switched off and can be turned back on (see [step 5.1](#51-choose-which-browsers-run)).

---

## Contents

1. [Quick start (project already set up)](#1-quick-start-project-already-set-up)
2. [Install the tools](#2-install-the-tools)
3. [Set up your Git identity](#3-set-up-your-git-identity)
4. [Create the Playwright project](#4-create-the-playwright-project)
5. [Configure Playwright](#5-configure-playwright)
6. [Add the BDD framework (Gherkin)](#6-add-the-bdd-framework-gherkin)
7. [Run the tests](#7-run-the-tests)
8. [Write a new test](#8-write-a-new-test)
9. [Random test data with Faker](#9-random-test-data-with-faker)
10. [Page Object Model (POM)](#10-page-object-model-pom)
11. [Branches: development vs production](#11-branches-development-vs-production)
12. [GitHub Actions (automatic tests on GitHub)](#12-github-actions-automatic-tests-on-github)
13. [Protect the `main` branch](#13-protect-the-main-branch)
14. [Recommended VS Code extensions](#14-recommended-vs-code-extensions)
15. [Troubleshooting](#15-troubleshooting)
16. [Command cheat sheet](#16-command-cheat-sheet)

---

## 1. Quick start (project already set up)

If you just want to run the existing tests, do this. You still need the tools from [step 2](#2-install-the-tools).

```bash
git clone https://github.com/Mille-DeLeon/myAutomation.git
cd myAutomation
npm ci                     # install project packages
npx playwright install     # download the test browsers
npm test                   # run all tests
npm run report             # open the HTML test report
```

To understand how the project was built from nothing, follow steps 2 to 7.

---

## 2. Install the tools

You need three programs. Install them once per computer.

| Tool | What it's for | Download |
|---|---|---|
| **Git** | Saves versions of your code and uploads it to GitHub | https://git-scm.com/downloads |
| **Node.js** (includes **npm**) | Runs JavaScript/TypeScript. npm installs packages like Playwright | https://nodejs.org (choose the **LTS** version) |
| **VS Code** | Code editor | https://code.visualstudio.com |

When installing Node.js, keep the default options.

**Check everything installed correctly.** Open a new terminal (in VS Code: *Terminal → New Terminal*) and run:

```bash
git --version
node -v
npm -v
```

Each command should print a version number, e.g. `v22.x.x`. If you see *"not recognized"*, close and reopen the terminal (or restart VS Code) so it picks up the new install.

---

## 3. Set up your Git identity

Every commit you make is labelled with a name and email. GitHub uses the **email** to link commits to your account. If the email is wrong, your commits show up as an unknown user with no profile picture.

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

- **Name:** anything you like. It doesn't have to match your GitHub username.
- **Email:** must be a **complete email address** (with `@`) that is listed on your GitHub account under **GitHub → Settings → Emails**.
  - Want to keep your email private? On that same page GitHub gives you a *noreply* address like `12345678+username@users.noreply.github.com`. You can use that instead.

**Check it:**

```bash
git config --global user.name
git config --global user.email
```

> ⚠️ **Common mistake:** typing only part of the email (e.g. `john.smith` instead of `john.smith@gmail.com`). Git accepts it, but GitHub can't match it to you.

> ℹ️ These settings are just labels. They **don't** log you in to GitHub. Logging in happens the first time you `git push`: a browser window opens and asks you to sign in.

---

## 4. Create the Playwright project

### 4.1 Create a folder and a GitHub repo

1. On GitHub, create a new repository (e.g. `myAutomation`).
2. Clone it to your computer and open it in VS Code:

   ```bash
   git clone https://github.com/<your-username>/myAutomation.git
   cd myAutomation
   code .
   ```

### 4.2 Install Playwright

Run:

```bash
npm init playwright@latest
```

It asks a few questions. These are the answers used for this project:

| Question | Answer |
|---|---|
| TypeScript or JavaScript? | **TypeScript** |
| Where to put your end-to-end tests? | `tests` |
| Add a GitHub Actions workflow? | **Yes** |
| Install Playwright browsers? | **Yes** |

> **Why TypeScript?** It catches mistakes (like typos in property names) while you type, and gives better autocomplete in VS Code. Every JavaScript file is also valid TypeScript, so you lose nothing.

This creates:

```
myAutomation/
├── .github/workflows/playwright.yml   ← runs tests on GitHub automatically
├── tests/example.spec.ts              ← sample test (we replace this later)
├── playwright.config.ts               ← Playwright settings
├── package.json                       ← project info + installed packages
└── package-lock.json                  ← exact package versions (don't edit)
```

### 4.3 Add a `tsconfig.json`

Without this file, VS Code underlines `process` in `playwright.config.ts` with *"Cannot find name 'process'"*. It's only an editor warning (the tests still run), but it's easy to fix.

Create **`tsconfig.json`** in the project root:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "types": ["node"]
  }
}
```

- **`"types": ["node"]`** is the important line. `process` comes from Node.js, and this tells TypeScript to load Node's type definitions (the `@types/node` package, which `npm init playwright` installs).
- **`noEmit`** means TypeScript only checks your code and doesn't create `.js` files. Playwright runs the `.ts` files directly.

> 💡 If the red underline doesn't disappear, press `Ctrl+Shift+P` and run **TypeScript: Restart TS Server**.

---

## 5. Configure Playwright

Open `playwright.config.ts` and find the `use:` section. These are the settings used in this project:

```ts
use: {
  /* The website being tested. Lets you write page.goto('/') instead of the full URL. */
  baseURL: 'https://testautomationpractice.blogspot.com/',

  /* Record a step-by-step trace when a failed test is retried. */
  trace: 'on-first-retry',

  /* Take a screenshot only when a test fails. */
  screenshot: 'only-on-failure',

  /* Record video of each test, but keep it only if the test fails. */
  video: 'retain-on-failure',
},
```

Screenshots, videos and traces appear in the HTML report (`npm run report`), which makes it much easier to see *why* a test failed.

> ⚠️ Only have **one** `use: { ... }` block at this level. If you copy settings from somewhere, merge them into the existing block instead of pasting a second one.

Above the `use:` block, the number of **workers** is also set:

```ts
/* Run one test at a time, so only one browser window is open. */
workers: 1,
```

Each worker is its own browser. With more than one, Playwright runs several tests at the same time in separate windows. That's faster, but hard to watch. With `workers: 1`, tests run one after another in a single window.

### 5.1 Choose which browsers run

Each browser is a **project** in the `projects:` list near the bottom of `playwright.config.ts`. Every test runs once per project, so 3 browsers means 3 runs of each test.

To focus on one browser, **comment out** the others rather than deleting them, so they're easy to bring back:

```ts
projects: [
  {
    name: 'chromium',
    use: { ...devices['Desktop Chrome'] },   // see 5.2 for the maximized window settings
  },

  /* Disabled for now to focus on Chrome. Uncomment to test these browsers again. */
  // {
  //   name: 'firefox',
  //   use: { ...devices['Desktop Firefox'] },
  // },

  // {
  //   name: 'webkit',
  //   use: { ...devices['Desktop Safari'] },
  // },
],
```

> 💡 In VS Code, select lines and press **`Ctrl+/`** to comment or uncomment them all at once.

> ℹ️ **Chromium vs Google Chrome:** `chromium` is Playwright's own copy of the open-source browser Chrome is built on, and it behaves almost the same. To use the real Google Chrome installed on your PC instead, add `channel: 'chrome'`:
>
> ```ts
> use: { ...devices['Desktop Chrome'], channel: 'chrome' },
> ```
>
> | | Playwright's Chromium (default) | Your installed Google Chrome |
> |---|---|---|
> | Version | Fixed, matches your Playwright version | Updates itself, can drift from what Playwright expects |
> | Same on every computer / CI | ✅ Yes | ❌ Depends on what's installed |
> | Setup | `npx playwright install` | Chrome must be installed wherever tests run |
> | Google-only extras (e.g. some video formats) | ❌ No | ✅ Yes |
>
> Stick with Chromium unless a bug only shows up in real Chrome. Either way, the test opens a fresh, empty profile (no bookmarks, logins or extensions).

### 5.2 Open a maximized browser window

By default Playwright runs **headless** (no window at all) with a fixed 1280×720 page. To watch the tests in a full-size window, the `chromium` project uses these settings:

```ts
{
  name: 'chromium',
  use: {
    ...devices['Desktop Chrome'],
    /* Open a visible, maximized browser window on your computer.
       Skipped on CI (GitHub Actions), which has no screen and must run headless. */
    ...(!process.env.CI && {
      headless: false,
      /* viewport: null lets the page fill the window instead of a fixed 1280x720. */
      viewport: null,
      /* deviceScaleFactor can't be combined with viewport: null, so drop it from the device preset. */
      deviceScaleFactor: undefined,
      launchOptions: { args: ['--start-maximized'] },
    }),
  },
},
```

> ⚠️ **Why `!process.env.CI`?** GitHub Actions runs tests on a server with no screen. A visible window can't open there, so every test fails with *"Looks like you launched a headed browser without having a XServer running"*. GitHub sets `CI` automatically, so these settings only apply on your own computer and CI runs headless.

| Setting | What it does |
|---|---|
| `headless: false` | Shows the browser window. Without it, there's nothing to maximize. |
| `--start-maximized` | Opens the window maximized. |
| `viewport: null` | Lets the page use the whole window. Without it, the page stays 1280×720 inside the big window. |
| `deviceScaleFactor: undefined` | Playwright doesn't allow this together with `viewport: null`, so the value from `Desktop Chrome` is removed. |

> 💡 To go back to fast, invisible runs, delete these four lines (or set `headless: true`).

---

## 6. Add the BDD framework (Gherkin)

**BDD** (Behaviour-Driven Development) means writing tests as readable scenarios using **Gherkin** keywords: `Feature`, `Scenario`, `Given`, `When`, `Then`. Anyone on the team, including non-coders, can read them.

We use **[playwright-bdd](https://vitalets.github.io/playwright-bdd/)**. It turns `.feature` files into normal Playwright tests, so you keep all of Playwright's features (reports, screenshots, videos, parallel runs, the VS Code extension).

### 6.1 Install it

```bash
npm install -D playwright-bdd
```

(`-D` means it's a development tool, not part of a shipped app.)

### 6.2 Create the folder structure

```
features/
├── home.feature          ← scenarios written in Gherkin
└── form.feature          ← (added later in step 9)
steps/
├── fixtures.ts           ← sets up Given / When / Then
├── home.steps.ts         ← the code that runs for each step
└── form.steps.ts         ← (added later in step 9)
```

`features/` and `steps/` sit side by side in the project root. A `pages/` folder joins them in [step 10](#10-page-object-model-pom).

### 6.3 Write a feature file

**`features/home.feature`**

```gherkin
Feature: Practice site home page

  Scenario: Open the practice site
    Given I open the home page
    Then the page title should contain "Automation Testing Practice"
```

### 6.4 Create the step helpers

**`steps/fixtures.ts`**

```ts
import { test, createBdd } from 'playwright-bdd';

/* Shared Given/When/Then helpers. Import these in every steps file. */
export const { Given, When, Then } = createBdd(test);
```

You only write this file once. Later it gets small additions: a way for steps to share data ([step 9.2](#92-share-values-between-steps-the-formdata-fixture)) and the page objects ([step 10.6](#106-make-the-page-objects-available-to-steps)).

### 6.5 Write the step definitions

Each line in the `.feature` file must match a step definition. The text in quotes in the feature file is passed in as `{string}`.

**`steps/home.steps.ts`**

```ts
import { expect } from '@playwright/test';
import { Given, Then } from './fixtures';

Given('I open the home page', async ({ page }) => {
  await page.goto('https://testautomationpractice.blogspot.com/');
});

Then('the page title should contain {string}', async ({ page }, text: string) => {
  const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  await expect(page).toHaveTitle(new RegExp(escaped));
});
```

> 💡 Because `baseURL` is set in the config, `page.goto('/')` would open the same page.

> ℹ️ This first version uses `page` directly to keep things simple. In [step 10](#10-page-object-model-pom) it moves into a `HomePage` page object.

### 6.6 Point Playwright at the feature files

At the top of **`playwright.config.ts`**:

```ts
import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

/* Turn .feature files into Playwright tests (generated into .features-gen/). */
const testDir = defineBddConfig({
  features: 'features/**/*.feature',
  steps: 'steps/**/*.ts',
});

export default defineConfig({
  testDir,
  // ... rest of the config stays the same
```

> ⚠️ `steps` tells playwright-bdd which files hold step definitions. If you move the `steps/` folder, update this path, or every step reports *Missing step definitions*.

The old `tests/example.spec.ts` was deleted. Its test now lives in `home.feature`.

### 6.7 Add shortcut commands

In **`package.json`**, replace `"scripts": {}` with:

```json
"scripts": {
  "test": "bddgen && playwright test",
  "test:ui": "bddgen && playwright test --ui",
  "report": "playwright show-report"
},
```

`bddgen` converts your `.feature` files into test files. It must run **before** `playwright test`, and these scripts do both for you.

### 6.8 Ignore generated files

Add this to **`.gitignore`** so generated files aren't committed:

```
# playwright-bdd generated tests
/.features-gen/
```

### 6.9 Update the GitHub Actions workflow

In **`.github/workflows/playwright.yml`**, change the test step so CI also runs `bddgen`:

```yaml
- name: Run Playwright tests
  run: npm test
```

---

## 7. Run the tests

| Command | What it does |
|---|---|
| `npm test` | Runs all tests in every browser enabled in the config (currently Chromium only, see [step 5.1](#51-choose-which-browsers-run)) |
| `npm test -- --project=chromium` | Runs tests in one browser only, useful once several are enabled |
| `npm run test:ui` | Opens Playwright's interactive UI to watch and debug tests |
| `npm run report` | Opens the HTML report from the last run |

> ℹ️ No `--headed` flag is needed: the config already opens a visible, maximized window (see [step 5.2](#52-open-a-maximized-browser-window)).

> ⚠️ Use `npm test`, **not** `npx playwright test`. The plain Playwright command skips `bddgen`, so changes to `.feature` files won't be picked up.

**How many tests run?** Each `Scenario:` is one test, not each `.feature` file. Right now `home.feature` has 1 scenario and `form.feature` has 3, so 4 tests. Each enabled browser runs every test again, so turning on Firefox and WebKit would make it 4 × 3 = 12.

---

## 8. Write a new test

1. **Write the scenario** in a `.feature` file (an existing one, or a new file in `features/`):

   ```gherkin
   Scenario: Fill in the name field
     Given I open the home page
     When I type "Mille" into the name field
     Then the name field should contain "Mille"
   ```

2. **Run `npm test`.** For any step without code, `bddgen` stops and prints a ready-to-paste snippet, e.g.:

   ```ts
   When('I type {string} into the name field', async ({ page }, arg: string) => {
     // ...
   });
   ```

3. **Paste it into a steps file** (e.g. `steps/form.steps.ts`) and fill in the code using a page object:

   ```ts
   When('I type {string} into the name field', async ({ homePage }, name: string) => {
     await homePage.form.enterName(name);
   });

   Then('the name field should contain {string}', async ({ homePage }, name: string) => {
     await expect(homePage.form.name).toHaveValue(name);
   });
   ```

   If the field or action doesn't exist in a component yet, add it there first (see [step 10.8](#108-add-a-new-field-component-or-page)). Keep selectors like `#name` out of the steps.

4. **Run `npm test` again.**

> 💡 Steps you've already written (like `Given I open the home page`) can be reused in any scenario. You don't write them twice.

> 💡 Not sure what locator to use? In VS Code's Testing panel (with the Playwright extension), click **Pick locator**, then click the element on the page.

---

## 9. Random test data with Faker

Typing the same value (like `"Mille"`) in every run only proves that *one* value works. **[Faker](https://fakerjs.dev/)** generates realistic random data (names, emails, phone numbers, addresses and more) so each run tries something different.

Faker is the standard random data library for JavaScript/TypeScript and is widely used with Playwright and BDD. Playwright doesn't include a random data generator of its own.

### 9.1 Install Faker

```bash
npm install -D @faker-js/faker
```

### 9.2 Share values between steps (the `formData` fixture)

A `When` step types a random value, and a later `Then` step needs to check that *same* value. Steps can't see each other's variables, so we add a **fixture**: a small storage box that every step in a scenario can read and write. It starts empty for each scenario, so tests never share data.

Update **`steps/fixtures.ts`**:

```ts
import { test as base, createBdd } from 'playwright-bdd';

/* Values entered during a scenario, so later steps can check them. Fresh for every scenario. */
type Fixtures = {
  formData: Record<string, string>;
};

export const test = base.extend<Fixtures>({
  formData: async ({}, use) => {
    await use({});
  },
});

/* Shared Given/When/Then helpers. Import these in every steps file. */
export const { Given, When, Then } = createBdd(test);
```

Any step can now ask for `formData` next to `page`, e.g. `async ({ page, formData }) => { ... }`.

### 9.3 Write the scenario

**`features/form.feature`**

```gherkin
Feature: Practice site form

  Scenario: Fill in name, email and phone with random data
    Given I open the home page
    When I enter a random name
    And I enter a random email
    And I enter a random phone number
    And I enter a random address
    And I select a gender
    Then the form should show the entered values
```

> ⚠️ Each line must match its step code **exactly**, including small words like "a". If `And I enter a random address` is written as `'I enter random address'` in the code, the step never runs and the value it should save stays `undefined`.

> 💡 The scenario says *"a random email"*, not the actual email. Generating the value is the step code's job, so the `.feature` file stays readable.

> 💡 `Given I open the home page` is reused from `home.steps.ts`. No need to write it again.

### 9.4 Write the steps

The text fields have a `maxlength`, so each generated value is kept within it:

| Field | Locator | maxlength | Example value |
|---|---|---|---|
| Name | `#name` | 15 | `Ana Rose Lee` |
| Email | `#email` | 25 | `kaylee482@test.com` |
| Phone | `#phone` | 10 | `4829105736` |
| Address | `#textarea` | none | `4821 Maple Street` |
| Gender | `#male` / `#female` | (radio buttons) | `female` |

> 💡 Always take the locator from the page's HTML. The Address field's id is `textarea`, not `address`. Its `<label for="textarea">` points to the same id. The gender ids are lowercase (`male`, not `Male`), and there's no "Other" option.

**`steps/form.steps.ts`** (first version, before page objects)

```ts
import { expect } from '@playwright/test';
import { faker } from '@faker-js/faker';
import { When, Then } from './fixtures';

/* Pause between each key press (in ms) so you can watch the typing. */
const TYPING_DELAY = 100;

/* Each value is kept within the field's maxlength on the page. */
When('I enter a random name', async ({ page, formData }) => {
  /* First, middle and last name together must fit in 15 characters, so keep picking until they do. */
  do {
    formData.name = `${faker.person.firstName()} ${faker.person.middleName()} ${faker.person.lastName()}`;
  } while (formData.name.length > 15);
  // await page.locator('#name').fill(formData.name);
  await page.locator('#name').pressSequentially(formData.name, { delay: TYPING_DELAY });
});

When('I enter a random email', async ({ page, formData }) => {
  const user = faker.person.firstName().toLowerCase().replace(/[^a-z]/g, '').slice(0, 10);
  formData.email = `${user}${faker.string.numeric(3)}@test.com`;
  // await page.locator('#email').fill(formData.email);
  await page.locator('#email').pressSequentially(formData.email, { delay: TYPING_DELAY });
});

When('I enter a random phone number', async ({ page, formData }) => {
  formData.phone = faker.string.numeric({ length: 10, allowLeadingZeros: false });
  // await page.locator('#phone').fill(formData.phone);
  await page.locator('#phone').pressSequentially(formData.phone, { delay: TYPING_DELAY });
});

When('I enter a random address', async ({ page, formData }) => {
  formData.address = faker.location.streetAddress();
  // await page.locator('#textarea').fill(formData.address);
  await page.locator('#textarea').pressSequentially(formData.address, { delay: TYPING_DELAY });
});

When('I select a gender', async ({ page, formData }) => {
  /* The page only has Male and Female, and their ids are lowercase. */
  formData.gender = faker.helpers.arrayElement(['male', 'female']);
  await page.locator(`#${formData.gender}`).check();
});

Then('the form should show the entered values', async ({ page, formData }) => {
  await expect(page.locator('#name')).toHaveValue(formData.name);
  await expect(page.locator('#email')).toHaveValue(formData.email);
  await expect(page.locator('#phone')).toHaveValue(formData.phone);
  await expect(page.locator('#textarea')).toHaveValue(formData.address);
  await expect(page.locator(`#${formData.gender}`)).toBeChecked();
});
```

- **Name:** first, middle and last name rarely fit in 15 characters together, so the `do ... while` loop keeps picking new names until they do. That gives a complete name instead of one cut off with `.slice()`.
- **Gender:** `faker.helpers.arrayElement([...])` picks one item from a list at random. Radio buttons are selected with `.check()` and verified with `toBeChecked()`, not `toHaveValue()`.

> ℹ️ Notice `#name` appears twice: once to type and once to check, and the same goes for every other field. That repetition is what the Page Object Model removes in [step 10](#10-page-object-model-pom).

### 9.5 `fill()` vs `pressSequentially()`

Both put text into a field, but in different ways:

| | `fill()` | `pressSequentially()` |
|---|---|---|
| How it enters text | Pastes the whole value at once | Types one character at a time, like a person |
| Speed | Instant | `{ delay: 100 }` adds a 100 ms pause after each key |
| Page events | One `input` event | keydown, keypress, input and keyup for **every** character |
| Use it when | Most of the time, because it's fast and reliable | You want to **watch** the typing, or the page reacts to each key (autocomplete, live validation) |

This project uses `pressSequentially()` with `TYPING_DELAY` so you can follow along in the browser window. To go faster or slower, change the one `TYPING_DELAY` number. A 10-digit phone number at 100 ms takes about 1 second. After [step 10](#10-page-object-model-pom), both the delay and the typing live in `pages/components/DataEntryFormComponent.ts`, so switching every field to `fill()` is a one-line change there.

### 9.6 Tips for random data

- **Random or fixed?** Use random data when *any valid value* should work, like this form. Use fixed values in the `.feature` file when the exact value matters, e.g. `When I enter "abc" as the email` / `Then I should see an invalid email error`.
- **Reproduce a failure:** values change every run, so a failure can be hard to repeat. While debugging, add `faker.seed(123);` near the top of the steps file to get the same values every time. Remove it afterwards.
- **Respect `maxlength`:** a value longer than the field allows gets cut off by the browser, and the `Then` check fails. Use `.slice(0, n)` or a fixed length as shown above.

**Alternatives to Faker** (you don't need these, but you'll see them mentioned):

| Library | When it makes sense |
|---|---|
| **@faker-js/faker** ✅ | Default choice: most popular, actively maintained, 60+ languages |
| Chance.js | Smaller and older, with less realistic data |
| @ngneat/falso | Faker-like and smaller; that matters for websites, not tests |
| randexp | Strings matching a pattern, e.g. `/[A-Z]{3}-\d{4}/` → `KQZ-4821` |
| `crypto.randomUUID()` | Built into Node, no install needed. Gives a unique ID, e.g. for unique emails |

---

## 10. Page Object Model (POM)

### 10.1 Why use it

At the end of step 9, every step writes its own selectors (`#name`, `#email`, `#textarea`...), and each one appears in two places: once to type and once to check. If the website renames a field, you have to find and fix every copy.

The **Page Object Model** gives each page of the site **one class** that knows:

- **where things are** on that page (the selectors), and
- **what you can do** there (type a name, pick a gender, open the page).

Steps then call that class instead of using selectors themselves.

> 💡 Think of it like a contact in your phone. You save a number once as "Jake" and from then on you just tap "Jake". If Jake changes his number, you update the contact once and everything still works. The selector is the phone number. The page object is the contact.

| | Without POM | With POM |
|---|---|---|
| A step reads like | `page.locator('#textarea').pressSequentially(...)` | `homePage.form.enterAddress(...)` |
| A selector changes | Fix it in every step that uses it | Fix it in one line in one class |
| Repeated actions | Copy-pasted into each step | Written once as a method, reused everywhere |

### 10.2 Pages and components (CBPOM)

This project uses **Component-Based POM (CBPOM)**: a page object is built from smaller **component** objects, one for each part of the page.

| | Page object | Component object |
|---|---|---|
| Represents | A whole page you can open (has a URL) | One part of a page: a header, a menu, a form |
| Example | `HomePage` | `HeaderComponent`, `LinkListComponent`, `DataEntryFormComponent` |
| Searches in | The whole page | Only inside its own wrapper element, called its **root** |
| Reused | No, one per page | Yes, on any page that has that part, even several times on the same page |

**Why components fit this site:** the practice site is a Blogger page, and Blogger wraps every section in its own box with an id. Those boxes are the components' roots:

| Part of the page | Root | Component |
|---|---|---|
| Title and subtitle at the top | `#Header1` | `HeaderComponent` |
| Top menu ("Pages") | `#PageList2` | `LinkListComponent` |
| Footer menu ("Footer Links") | `#PageList1` | `LinkListComponent` (**same class**, different root) |
| Data Entry Form | `#Blog1` | `DataEntryFormComponent` |

The two menus show the main benefit. They're built the same way (a heading and a list of links), so one class covers both. Each copy only sees its own links: `nav.link('Home')` and `footerLinks.link('Home')` find different elements, even though both menus have a "Home" link.

> ℹ️ The site's other pages (PlaywrightPractice, Hidden Elements & AJAX, Download Files) use the same template. When you add page objects for them, they can reuse `HeaderComponent` and `LinkListComponent` as they are.

### 10.3 Folder structure

```
myAutomation/
├── features/                          ← WHAT is tested, in plain English (no code)
│   ├── home.feature
│   └── form.feature
├── steps/                             ← GLUE: connects each Gherkin line to the page objects
│   ├── fixtures.ts
│   ├── home.steps.ts
│   └── form.steps.ts
├── pages/                             ← HOW to use the site
│   ├── HomePage.ts                    ← a page: opens it, and puts its components together
│   └── components/                    ← parts of pages: selectors + actions
│       ├── HeaderComponent.ts
│       ├── LinkListComponent.ts
│       └── DataEntryFormComponent.ts
└── playwright.config.ts
```

Each folder has one job:

| Folder | Contains | Never contains |
|---|---|---|
| `features/` | Scenarios in plain English | Code or selectors |
| `steps/` | Short glue code that calls page objects, and the `expect()` checks | Selectors like `#name` |
| `pages/` | Pages, built from components | `expect()` checks, random test data |
| `pages/components/` | Selectors and actions for one part of a page | Anything outside that part |

> ℹ️ `pages/` is **outside** `steps/` on purpose. The config loads every `.ts` file under `steps/` as step definitions, and a page class isn't one.

### 10.4 Create the components

Every component takes one argument, its **root**, and builds all its locators from `root.locator(...)` instead of `page.locator(...)`. That's what keeps it inside its own part of the page.

**`pages/components/HeaderComponent.ts`**

```ts
import { Locator } from '@playwright/test';

/* The site header: the big title and the line under it. Shared by every page that uses the site's template. */
export class HeaderComponent {
  /* "Automation Testing Practice" */
  readonly title: Locator;
  /* "For Selenium, Cypress & Playwright" */
  readonly description: Locator;

  constructor(readonly root: Locator) {
    this.title = root.locator('h1.title');
    this.description = root.locator('.description');
  }
}
```

**`pages/components/LinkListComponent.ts`**

```ts
import { Locator } from '@playwright/test';

/* A heading with a list of links. The site uses this same block for the top "Pages" menu and the "Footer Links",
   so one class covers both: HomePage creates it twice, each time with a different root. */
export class LinkListComponent {
  /* The list's heading, e.g. "Pages" or "Footer Links". */
  readonly heading: Locator;
  /* Every link in the list. */
  readonly links: Locator;

  constructor(readonly root: Locator) {
    this.heading = root.locator('h2');
    this.links = root.getByRole('link');
  }

  /* One link by its visible text, e.g. link('Home'). */
  link(text: string): Locator {
    return this.root.getByRole('link', { name: text, exact: true });
  }

  async open(text: string) {
    await this.link(text).click();
  }
}
```

**`pages/components/DataEntryFormComponent.ts`**

```ts
import { Locator } from '@playwright/test';

/* Pause between each key press (in ms) so you can watch the typing. */
const TYPING_DELAY = 100;

/* The page only has Male and Female radio buttons, and their ids are lowercase. */
export type Gender = 'male' | 'female';

/* The ids of the seven "Days" checkboxes, in the order they appear on the page. */
export const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;
export type Day = (typeof DAYS)[number];

/* The "Data Entry Form" on the home page. Every field is looked up inside `root`, not the whole page. */
export class DataEntryFormComponent {
  readonly name: Locator;
  readonly email: Locator;
  readonly phone: Locator;
  readonly address: Locator;
  readonly country: Locator;
  /* The option currently chosen in the Country dropdown. */
  readonly selectedCountry: Locator;

  constructor(readonly root: Locator) {
    this.name = root.locator('#name');
    this.email = root.locator('#email');
    this.phone = root.locator('#phone');
    /* The Address field's id is "textarea", not "address". */
    this.address = root.locator('#textarea');
    this.country = root.locator('#country');
    this.selectedCountry = this.country.locator('option:checked');
  }

  gender(value: Gender): Locator {
    return this.root.locator(`#${value}`);
  }

  async enterName(value: string) {
    await this.type(this.name, value);
  }

  async enterEmail(value: string) {
    await this.type(this.email, value);
  }

  async enterPhone(value: string) {
    await this.type(this.phone, value);
  }

  async enterAddress(value: string) {
    await this.type(this.address, value);
  }

  async selectGender(value: Gender) {
    await this.gender(value).check();
  }

  /* One "Days" checkbox, e.g. day('monday'). */
  day(value: Day): Locator {
    return this.root.locator(`#${value}`);
  }

  /* Clicks the checkbox like a user would. Clicking a checked box unchecks it. */
  async clickDay(value: Day) {
    await this.day(value).click();
  }

  /* Picks a country by the text shown in the dropdown, e.g. "United Kingdom" (its value is "uk"). */
  async selectCountry(name: string) {
    await this.country.selectOption({ label: name });
  }

  /* Types one key at a time. Use field.fill(value) here instead for instant typing. */
  private async type(field: Locator, value: string) {
    await field.pressSequentially(value, { delay: TYPING_DELAY });
  }
}
```

- **Locators** (`name`, `email`...) are created once in the constructor. Steps use them for checks, e.g. `expect(homePage.form.name).toHaveValue(...)`.
- **Action methods** (`enterName()`, `selectGender()`...) describe what a user does. The steps don't need to know *how*.
- **`type()` is `private`**: only the component uses it. Changing it from `pressSequentially()` to `fill()` changes every field at once.
- **`Gender`** is a type: it means exactly `'male'` or `'female'`. TypeScript then rejects a typo like `'Male'` before the test even runs.

### 10.5 Build the page from its components

The page object doesn't hold selectors for fields any more. It finds each component's root and hands it over.

**`pages/HomePage.ts`**

```ts
import { Page } from '@playwright/test';
import { HeaderComponent } from './components/HeaderComponent';
import { LinkListComponent } from './components/LinkListComponent';
import { DataEntryFormComponent } from './components/DataEntryFormComponent';

/* The practice site's home page, built from components.
   Each component gets the wrapper element ("root") of its part of the page and only searches inside it. */
export class HomePage {
  readonly header: HeaderComponent;
  /* Top menu: Home, Udemy Courses, Online Trainings, Blog, PlaywrightPractice. */
  readonly nav: LinkListComponent;
  /* Footer menu: Home, Hidden Elements & AJAX, Download Files. Same component as nav, different root. */
  readonly footerLinks: LinkListComponent;
  readonly form: DataEntryFormComponent;

  /* `page` is public so steps can run page-level checks such as expect(homePage.page).toHaveTitle(...). */
  constructor(readonly page: Page) {
    this.header = new HeaderComponent(page.locator('#Header1'));
    this.nav = new LinkListComponent(page.locator('#PageList2'));
    this.footerLinks = new LinkListComponent(page.locator('#PageList1'));
    this.form = new DataEntryFormComponent(page.locator('#Blog1'));
  }

  /* Opens the home page. '/' goes to the baseURL set in playwright.config.ts. */
  async open() {
    await this.page.goto('/');
  }
}
```

> 💡 The components are created **inside the constructor**, not as `readonly header = new HeaderComponent(this.page...)` next to the field list. Written that way, TypeScript can run that line before `page` is set and complain that `page` is used before it's initialized.

You can now reach any part of the page through `homePage`:

| You write | You get |
|---|---|
| `homePage.header.title` | The "Automation Testing Practice" heading |
| `homePage.nav.link('Blog')` | The Blog link in the top menu |
| `homePage.footerLinks.links` | All 3 links in the footer menu |
| `homePage.form.enterName('Ana')` | Types "Ana" into the form's Name field |

### 10.6 Make the page objects available to steps

Page objects are added as **fixtures**, just like `formData` in [step 9.2](#92-share-values-between-steps-the-formdata-fixture). Playwright creates a fresh one for every scenario, and any step can ask for it by name.

Only **pages** become fixtures. Components come with their page, so there's no `formFixture` or `headerFixture`.

**`steps/fixtures.ts`**

```ts
import { test as base, createBdd } from 'playwright-bdd';
import { HomePage } from '../pages/HomePage';

type Fixtures = {
  /* Values entered during a scenario, so later steps can check them. Fresh for every scenario. */
  formData: Record<string, string>;
  /* Page object for the home page. Its parts are reached through it: homePage.header, homePage.nav, homePage.form... */
  homePage: HomePage;
};

export const test = base.extend<Fixtures>({
  formData: async ({}, use) => {
    await use({});
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
});

/* Shared Given/When/Then helpers. Import these in every steps file. */
export const { Given, When, Then } = createBdd(test);
```

### 10.7 Use the page objects in the steps

The steps no longer ask for `page`. They ask for `homePage` and go through its components.

**`steps/home.steps.ts`**

```ts
import { expect } from '@playwright/test';
import { Given, Then } from './fixtures';

Given('I open the home page', async ({ homePage }) => {
  await homePage.open();
});

Then('the page title should contain {string}', async ({ homePage }, text: string) => {
  const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  await expect(homePage.page).toHaveTitle(new RegExp(escaped));
});
```

**`steps/form.steps.ts`**

```ts
import { expect } from '@playwright/test';
import { faker } from '@faker-js/faker';
import { When, Then } from './fixtures';
import { DAYS, Day, Gender } from '../pages/components/DataEntryFormComponent';

/* Turns "Monday, Wednesday, Friday" from the feature file into ['monday', 'wednesday', 'friday']. */
function parseDays(text: string): Day[] {
  return text.split(',').map((part) => {
    const day = part.trim().toLowerCase();
    if (!DAYS.includes(day as Day)) {
      throw new Error(`"${part.trim()}" is not a day. Use one of: ${DAYS.join(', ')}`);
    }
    return day as Day;
  });
}

/* Each value is kept within the field's maxlength on the page. */
When('I enter a random name', async ({ homePage, formData }) => {
  /* First, middle and last name together must fit in 15 characters, so keep picking until they do. */
  do {
    formData.name = `${faker.person.firstName()} ${faker.person.middleName()} ${faker.person.lastName()}`;
  } while (formData.name.length > 15);
  await homePage.form.enterName(formData.name);
});

When('I enter a random email', async ({ homePage, formData }) => {
  const user = faker.person.firstName().toLowerCase().replace(/[^a-z]/g, '').slice(0, 10);
  formData.email = `${user}${faker.string.numeric(3)}@test.com`;
  await homePage.form.enterEmail(formData.email);
});

When('I enter a random phone number', async ({ homePage, formData }) => {
  formData.phone = faker.string.numeric({ length: 10, allowLeadingZeros: false });
  await homePage.form.enterPhone(formData.phone);
});

When('I enter a random address', async ({ homePage, formData }) => {
  formData.address = faker.location.streetAddress();
  await homePage.form.enterAddress(formData.address);
});

When('I select a gender', async ({ homePage, formData }) => {
  const gender = faker.helpers.arrayElement<Gender>(['male', 'female']);
  formData.gender = gender;
  await homePage.form.selectGender(gender);
});

When('I select the days {string}', async ({ homePage, formData }, days: string) => {
  for (const day of parseDays(days)) {
    await homePage.form.clickDay(day);
  }
  formData.days = days;
});

Then('only those days should be checked', async ({ homePage, formData }) => {
  const selected = parseDays(formData.days);
  /* Check all seven boxes, so an extra day being ticked also fails the test. */
  for (const day of DAYS) {
    if (selected.includes(day)) {
      await expect(homePage.form.day(day)).toBeChecked();
    } else {
      await expect(homePage.form.day(day)).not.toBeChecked();
    }
  }
});

When('I select the country {string}', async ({ homePage }, country: string) => {
  await homePage.form.selectCountry(country);
});

Then('the selected country should be {string}', async ({ homePage }, country: string) => {
  await expect(homePage.form.selectedCountry).toHaveText(country);
});

Then('the form should show the entered values', async ({ homePage, formData }) => {
  const { form } = homePage;
  await expect(form.name).toHaveValue(formData.name);
  await expect(form.email).toHaveValue(formData.email);
  await expect(form.phone).toHaveValue(formData.phone);
  await expect(form.address).toHaveValue(formData.address);
  await expect(form.gender(formData.gender as Gender)).toBeChecked();
});
```

The `.feature` files don't change at all. Only the code behind the steps does.

**The "Days" checkboxes** are a second scenario in **`features/form.feature`**, built with this structure:

```gherkin
  Scenario: Select days by clicking their checkboxes
    Given I open the home page
    When I select the days "Monday, Wednesday, Friday"
    Then only those days should be checked
```

- The days are written in the `.feature` file on purpose, so anyone reading it can see exactly which boxes get ticked. To try other days, just change the text in quotes.
- `parseDays()` turns `"Monday, Wednesday, Friday"` into the checkbox ids `monday`, `wednesday` and `friday`. A typo like `"Munday"` stops the test with a clear message listing the valid days.
- `clickDay()` uses `.click()`, like a real user. Clicking a box that's already ticked unticks it. (`.check()` would always leave it ticked.)
- The `Then` step checks **all seven** boxes: the chosen ones must be ticked and the rest must not. That way an extra ticked day also fails the test.

**The Country dropdown** is the third scenario:

```gherkin
  Scenario: Select a country from the dropdown
    Given I open the home page
    When I select the country "Japan"
    Then the selected country should be "Japan"
```

- `selectCountry()` uses `selectOption({ label: name })`, which picks the option by the **text you see** ("United Kingdom") rather than its hidden value (`uk`). That keeps the `.feature` file readable.
- `selectedCountry` is the option that's currently chosen (`option:checked`). `toHaveText()` checks its visible text, ignoring the extra spaces and line breaks around it in the HTML.
- The dropdown starts on "United States", so pick any other country to be sure the selection really changed. A name that isn't in the list (e.g. `"Spain"`) makes the step fail.

> 💡 **`const { form } = homePage;`** is a shortcut. It means `const form = homePage.form;`, so the checks below it can say `form.name` instead of `homePage.form.name`.

> 💡 **Why no `getTitle()` method?** `expect(...).toHaveTitle()` keeps re-checking until the title matches or it times out. A method that reads the title once could run before the page finishes loading and fail for no real reason. The same applies to fields: check `form.name` with `toHaveValue()` instead of reading its value yourself.

### 10.8 Add a new field, component or page

**A new field in an existing component.** This is how the Country dropdown was added:

1. Declare the locator, `readonly country: Locator;`, and create it in the component's constructor: `this.country = root.locator('#country');`.
2. If users do something with it, add a method: `async selectCountry(name: string) { await this.country.selectOption({ label: name }); }`.
3. Use it from a step: `await homePage.form.selectCountry(country);`.

The form's Colors and Sorted List fields aren't automated yet, and they follow the same three steps.

**A new component** (e.g. the "Upload Files" widget):

1. Find its wrapper in the page's HTML. Here it's `<div class="widget HTML" id="HTML15">`.
2. Create `pages/components/UploadFilesComponent.ts` with a `constructor(readonly root: Locator)` and only `root.locator(...)` inside.
3. Add it to the page: `readonly upload: UploadFilesComponent;` and, in the constructor, `this.upload = new UploadFilesComponent(page.locator('#HTML15'));`.
4. Use it from a step: `homePage.upload...`. No fixture change is needed.

**A whole new page** (e.g. Download Files):

1. Create `pages/DownloadFilesPage.ts` with an `open()` method, and reuse the shared components: `this.header = new HeaderComponent(page.locator('#Header1'));`.
2. Add it to `steps/fixtures.ts`: `downloadFilesPage: DownloadFilesPage;` in the `Fixtures` type, and a `downloadFilesPage: async ({ page }, use) => { await use(new DownloadFilesPage(page)); },` entry.
3. Ask for `downloadFilesPage` in your steps.

**Page or component?** If you can open it with its own URL, it's a page. If it's a part you see *on* a page, or on several pages, it's a component.

### 10.9 Locator tips for this site

- **Use the `#id` selectors here, not `getByLabel()`.** Playwright usually recommends readable locators like `getByLabel('Name')`, but this site's labels are broken: Name, Email and Phone all say `<label for="textbox">`, and no input has that id. `getByLabel('Name')` finds nothing.
- **Gender works the same way.** Its label says `for="gender"`, which matches no element. Use `#male` and `#female`.
- **`getByRole()` works for links and buttons**, which is why `LinkListComponent` uses `getByRole('link', { name: 'Home', exact: true })`. `exact: true` stops "Home" from also matching a link like "Home Page".
- **Duplicate options:** the form's Colors list has "Red" and "Green" twice. Select by `value` or position rather than visible text.
- **Buttons with no id** (like "New Tab" or "Copy Text") can be found by their text, but look for them inside their component's root. The page has several plain `<button>` elements.
- **Shadow DOM:** the ShadowDOM widget uses open shadow roots. Playwright locators look inside them automatically, so nothing special is needed.

---

## 11. Branches: development vs production

A **branch** is a separate line of work. This project uses two:

| Branch | Role | Rule |
|---|---|---|
| `main` | **Production.** The stable, working version. | Never edit directly. Changes only arrive through a Pull Request. |
| `milleandrei` | **Development.** Where you write and try out new tests. | Commit and push here as often as you like. |

```
milleandrei (development)  ──commit──commit──commit──┐
                                                     │  Pull Request
main (production)          ──────────────────────────●──── (tests must pass ✓)
```

### 11.1 Set up both branches (one time)

1. **Commit something on `main` first.** A branch only really exists once it has at least one commit.

2. **Push `main` to GitHub.** This step is easy to forget. If you skip it, GitHub only knows about your development branch and treats it as the main one.

   ```bash
   git push -u origin main
   ```

3. **Create the development branch** from `main` and push it:

   ```bash
   git switch -c milleandrei
   git push -u origin milleandrei
   ```

4. **Make `main` the default branch on GitHub:**
   1. Open your repo on GitHub and click the **⚙️ Settings** tab (top right of the tab row, next to *Insights*).
   2. On the **General** page, scroll to **Default branch**.
   3. Click the **⇄** (two arrows) button, choose **main**, click **Update**, then confirm.

5. **Check it worked.** On GitHub, the branch dropdown (top left of the file list) should show both `main` and `milleandrei`, with `main` marked as **default**. In the terminal:

   ```bash
   git branch -vv
   ```

   Both branches should show a `[origin/...]` link.

### 11.2 Day-to-day workflow

1. **Make sure you're on the development branch:**

   ```bash
   git switch milleandrei
   ```

2. **Write tests, then save and upload your work:**

   ```bash
   git add .
   git commit -m "Describe what you changed"
   git push
   ```

3. **When it's ready for production, open a Pull Request (PR):**
   1. On GitHub, go to **Pull requests → New pull request**.
   2. Set **base: `main`** ← **compare: `milleandrei`**.
   3. Click **Create pull request**, give it a title and short description, and create it.
   4. Wait for the automatic tests (see [step 12](#12-github-actions-automatic-tests-on-github)) to show a green ✓.
   5. Click **Merge pull request**.

4. **Bring the updated `main` back to your computer:**

   ```bash
   git switch main
   git pull
   git switch milleandrei
   ```

### 11.3 Things to know

> ⚠️ **Commit before switching branches.** Uncommitted changes don't belong to any branch yet, so they follow you when you switch. This makes it look like your branches are "mixing".

> ℹ️ A new branch starts as an exact copy of the branch you were on, so right after creating it both branches look identical. They only become different once you commit something.

> ℹ️ `git add`, `git commit` and `git push` work the same on every branch. Only *where* you push changes, and what GitHub does afterwards.

---

## 12. GitHub Actions (automatic tests on GitHub)

GitHub Actions runs your tests on GitHub's own computers after you push. It's set up by `.github/workflows/playwright.yml`, which `npm init playwright` created in [step 4](#4-create-the-playwright-project).

It **doesn't change anything you do on your computer.** It only reacts once a push reaches GitHub:

```
Your computer                    GitHub
─────────────                    ──────
git add     (nothing happens)
git commit  (nothing happens)
git push  ───────────────────►   code arrives
                                 └─► Does this match a trigger in playwright.yml?
                                       yes → runs the tests on a GitHub server
                                       no  → nothing happens
```

### 12.1 When do the tests run?

The triggers are at the top of `playwright.yml`:

```yaml
on:
  push:
    branches: [ main, master, milleandrei ]
  pull_request:
    branches: [ main, master, milleandrei ]
```

| You do this | Tests run? |
|---|---|
| Push to `milleandrei` | **Yes.** It's listed under `push`. |
| Open a Pull Request from `milleandrei` into `main` | **Yes.** The result shows on the PR page. |
| Push more commits to a branch that has an open PR | **Yes**, the tests run again. |
| Push to `main` or merge a PR into it | **Yes.** |
| Push to any other branch (e.g. `my-experiment`) | **No**, unless you add it to the lists. |

> ℹ️ `npm init playwright` only lists `main` and `master`. `milleandrei` was added so every development push gets tested, not just PRs. Use your own branch name here.

> ⚠️ A change to `playwright.yml` only takes effect on GitHub after you **commit and push** it. Until then, GitHub keeps using the old version.

### 12.2 Faster runs with the Playwright container

Every run starts on a brand-new, empty GitHub computer, so nothing is left over from the last run. The workflow that `npm init playwright` creates downloads the browsers and their system libraries on every run with `npx playwright install --with-deps`. That's usually the slowest step, at 1–2 minutes.

Microsoft publishes a **Docker image** (a ready-made computer setup) that already has the browsers installed. Run the job inside it and that step isn't needed:

```yaml
jobs:
  test:
    timeout-minutes: 60
    runs-on: ubuntu-latest
    # Browsers come preinstalled in this image. Keep its version in step with @playwright/test in package-lock.json.
    container:
      image: mcr.microsoft.com/playwright:v1.64.0-noble
    steps:
    - uses: actions/checkout@v4
    - uses: actions/setup-node@v4
      with:
        node-version: lts/*
        cache: npm
    - name: Install dependencies
      run: npm ci
    - name: Run Playwright tests
      run: npm test
    # ... the upload-artifact step stays the same
```

| Line | What it does |
|---|---|
| `container: image: ...` | Runs every step inside Playwright's image, which already has the browsers |
| *(no `npx playwright install` step)* | Removed, because the browsers are already there |
| `cache: npm` | Keeps downloaded npm packages between runs, so `npm ci` is faster |

`npm ci` still runs every time. Your project's packages (`playwright-bdd`, Faker...) aren't in the image, but they install in seconds.

> ⚠️ **The image version must match your Playwright version.** Find yours in `package-lock.json` under `"node_modules/@playwright/test"` → `"version"`. For `1.64.0`, the tag is `v1.64.0-noble`. If you upgrade Playwright and forget to update the tag, CI fails with *Executable doesn't exist*.

> 💡 Don't want a container? You can still make the install step faster: your tests only use Chromium, so `npx playwright install --with-deps chromium` skips downloading Firefox and WebKit.

### 12.3 Reading the results

- **🟡 Yellow dot:** tests are running.
- **✅ Green check:** all tests passed.
- **❌ Red cross:** something failed. Click it, then **Details**, to see which test failed.
- The **Actions** tab on your repo lists every run.
- Each run saves the HTML report as a downloadable **`playwright-report`** file, with screenshots and videos of failures. Find it at the bottom of the run's page under **Artifacts**.

> ℹ️ On its own, a red ❌ **doesn't block anything**. Your push still succeeds and you can still merge. To stop failing tests from reaching `main`, set up branch protection ([step 13](#13-protect-the-main-branch)).

> ℹ️ Actions is free for public repos. Private repos get a free monthly allowance of minutes, and a small test suite uses very little.

---

## 13. Protect the `main` branch

Branch protection makes GitHub enforce the "production" rules: nobody can push straight to `main`, and a PR can only be merged when the tests pass.

This is set on the GitHub **website**. Git commands in the terminal can't change it.

> ℹ️ Branch protection is free for **public** repos. Private repos need a paid GitHub plan.

### 13.1 Create a ruleset

1. Open your repo on GitHub and click **⚙️ Settings**.
2. In the left sidebar under **Code and automation**, click **Rules → Rulesets**. Or click **Branches**, which offers the same thing.
3. Click **New ruleset → New branch ruleset**.
4. Fill in:

   | Setting | What to do |
   |---|---|
   | **Ruleset name** | `protect-main` |
   | **Enforcement status** | **Active** (if it says *Disabled*, the rules do nothing) |
   | **Target branches** | Click **Add target → Include by pattern**, type `main`, and click **Add Inclusion pattern** |
   | ☑ **Restrict deletions** | Leave ticked. Stops `main` from being deleted. |
   | ☑ **Block force pushes** | Leave ticked. Stops anyone from rewriting `main`'s history. |
   | ☑ **Require a pull request before merging** | Tick it. Set **Required approvals** to **0** (see the warning below). |
   | ☑ **Require status checks to pass** | Tick it, click **Add checks**, search for `test`, and select it. That's the Playwright job. |

5. Click **Create**.

> ⚠️ **Set Required approvals to 0 if you work alone.** GitHub doesn't let you approve your own Pull Request, so with 1 or more approvals required you'd never be able to merge.

> ⚠️ **Warning: "This ruleset does not target any resources and will not be applied."** The **Target branches** section is empty. Add `main` with **Include by pattern** as shown above. Prefer the pattern over *Include default branch*, because if the default branch is still set to your development branch, that option protects the wrong branch.

> ℹ️ **`test` doesn't show up when adding status checks?** GitHub only lists checks that have run at least once recently. Push `main` or open a PR, wait for the run in the **Actions** tab to finish, then try again.

### 13.2 What changes afterwards

- `git push` directly to `main` is **rejected**. That's expected. All changes go through `milleandrei` and a Pull Request.
- The **Merge** button on a PR stays grey until the tests show a green ✓.
- As the repo owner, you can still bypass the rule in an emergency.

---

## 14. Recommended VS Code extensions

Open Extensions (`Ctrl+Shift+X`) and search for these IDs:

| Extension | ID | What it gives you |
|---|---|---|
| **Cucumber** (official) | `CucumberOpen.cucumber-official` | Colours for `.feature` files, step autocomplete, Ctrl+click a step to jump to its code, warnings for steps with no code |
| **Playwright Test for VS Code** | `ms-playwright.playwright` | Run/debug tests from the Testing sidebar, watch the browser, **Pick locator** tool |

If the Cucumber extension can't find your step definitions, create `.vscode/settings.json`:

```json
{
  "cucumber.features": ["features/**/*.feature"],
  "cucumber.glue": ["steps/**/*.ts"]
}
```

> ℹ️ The Playwright extension's Testing sidebar shows the *generated* tests. After editing a `.feature` file, run `npx bddgen` (or `npm test`) to refresh it.

---

## 15. Troubleshooting

| Problem | Fix |
|---|---|
| `'node' / 'npm' / 'git' is not recognized` | Close and reopen the terminal or VS Code after installing. If it still fails, reinstall and keep the "Add to PATH" option ticked. |
| My commits on GitHub don't show my profile picture | Your `user.email` doesn't match an email on your GitHub account. See [step 3](#3-set-up-your-git-identity). |
| `Missing step definitions` | A line in a `.feature` file has no matching step code. Copy the snippet it prints into a steps file. See [step 8](#8-write-a-new-test). |
| `npm playwright ...` says `Unknown command: "playwright"` | You typed `npm` instead of `npx`. `npm` only knows its own commands (`install`, `ci`, `run`...) and the scripts in `package.json`. `npx` runs tools installed in the project, like Playwright. Use `npx playwright show-report`, or the script shortcut `npm run report`. |
| My `.feature` changes aren't running | You ran `npx playwright test`. Use `npm test` instead. |
| `Executable doesn't exist` / browser not found | Run `npx playwright install`. |
| Tests don't appear in VS Code's Testing panel | Run `npx bddgen`, then click the refresh icon in the Testing panel. |
| `expected value must be a string or regular expression` / `Expected has value: undefined` | The step that should save the value never ran. Check that the step text in the code matches the `.feature` line exactly. See [step 9.3](#93-write-the-scenario). |
| A locator times out or finds nothing | The id doesn't match the page. Check the HTML, e.g. Address is `#textarea`, not `#address`, and fix it in the component in `pages/components/`. See [step 9.4](#94-write-the-steps). |
| A locator finds nothing, but the id is right | The component's root is wrong, or the element is outside it. Components only search inside their root (e.g. `#Blog1`). Check which wrapper the element is really in. See [step 10.2](#102-pages-and-components-cbpom). |
| `getByLabel('Name')` finds nothing | This site's labels point to ids that don't exist (`for="textbox"`). Use the `#id` selector instead. See [step 10.9](#109-locator-tips-for-this-site). |
| An error mentions an unknown fixture or parameter (e.g. `homePage`) | The page object isn't registered. Add it to the `Fixtures` type **and** to `base.extend({...})` in `steps/fixtures.ts`. Components don't need this. See [step 10.6](#106-make-the-page-objects-available-to-steps). |
| `Cannot find module '../pages/...'` | An import path is wrong. From `steps/` it's `'../pages/HomePage'` or `'../pages/components/DataEntryFormComponent'`. From `pages/HomePage.ts` it's `'./components/...'`. |
| Every step says *Missing step definitions* after moving files | The `steps:` path in `playwright.config.ts` no longer matches the folder. See [step 6.6](#66-point-playwright-at-the-feature-files). |
| `Cannot find name 'process'` in `playwright.config.ts` | Add a `tsconfig.json` with `"types": ["node"]`. See [step 4.3](#43-add-a-tsconfigjson). |
| GitHub Actions: `Looks like you launched a headed browser without having a XServer running` | The headed/maximized settings must be skipped on CI. Wrap them in `...(!process.env.CI && { ... })`. See [step 5.2](#52-open-a-maximized-browser-window). |
| Two browser windows open at once | Several workers are running tests in parallel. Set `workers: 1`. See [step 5](#5-configure-playwright). |
| My branches look the same | That's normal right after creating a branch. They split once you commit. See [step 11](#11-branches-development-vs-production). |
| On GitHub I only see my development branch, not `main` | `main` was never pushed. Run `git push -u origin main`, then make it the default branch. See [step 11.1](#111-set-up-both-branches-one-time). |
| My development branch is the "default" on GitHub | It was the first branch pushed. Change it under **Settings → General → Default branch**. |
| Tests didn't run on GitHub after I pushed | The branch you pushed isn't listed under `branches:` in `playwright.yml`, or the workflow change isn't pushed yet. See [step 12.1](#121-when-do-the-tests-run). |
| CI fails with `Executable doesn't exist`, but tests pass on my computer | The Playwright container's version doesn't match `@playwright/test` in `package-lock.json`. Update the image tag. See [step 12.2](#122-faster-runs-with-the-playwright-container). |
| `This ruleset does not target any resources` | Add `main` under **Target branches → Include by pattern**. See [step 13.1](#131-create-a-ruleset). |
| `git push` to `main` is rejected | Branch protection is working. Push to `milleandrei` and open a Pull Request instead. |
| The **Merge** button is grey | Tests haven't passed yet, or **Required approvals** is above 0. See [step 13](#13-protect-the-main-branch). |

---

## 16. Command cheat sheet

```bash
# ---- One-time setup ----
git config --global user.name "Your Name"
git config --global user.email "you@example.com"

# ---- Project setup ----
npm ci                          # install packages (from package-lock.json)
npx playwright install          # download browsers

# ---- Running tests ----
npm test                        # run all tests
npm test -- --project=chromium  # Chrome only
npm run test:ui                 # interactive UI mode
npm run report                  # open last HTML report

# ---- Git: everyday ----
git status                      # what has changed?
git branch -vv                  # list branches (+ their GitHub links)
git switch milleandrei          # go to the development branch
git add .                       # stage all changes
git commit -m "message"         # save a snapshot
git push                        # upload to GitHub

# ---- Git: after a PR is merged into main ----
git switch main
git pull                        # download the updated main
git switch milleandrei          # back to development

# ---- Git: one-time branch setup ----
git push -u origin main         # put main on GitHub
git switch -c milleandrei       # create the development branch
git push -u origin milleandrei  # put it on GitHub
```
