import { test as base, createBdd } from 'playwright-bdd';
import { FormPage } from '../pages/FormPage';
import { HomePage } from '../pages/HomePage';

type Fixtures = {
  /* Values entered during a scenario, so later steps can check them. Fresh for every scenario. */
  formData: Record<string, string>;
  /* Page object for the home page. */
  homePage: HomePage;
  /* Page object for the form. Steps use this instead of writing selectors themselves. */
  formPage: FormPage;
};

export const test = base.extend<Fixtures>({
  formData: async ({}, use) => {
    await use({});
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  formPage: async ({ page }, use) => {
    await use(new FormPage(page));
  },
});

/* Shared Given/When/Then helpers. Import these in every steps file. */
export const { Given, When, Then } = createBdd(test);
