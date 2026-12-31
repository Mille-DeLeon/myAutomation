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
