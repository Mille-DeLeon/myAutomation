import { Page } from '@playwright/test';

/* The practice site's home page. */
export class HomePage {
  /* Public so steps can run page-level checks such as expect(homePage.page).toHaveTitle(...). */
  constructor(readonly page: Page) {}

  /* Opens the home page. '/' goes to the baseURL set in playwright.config.ts. */
  async open() {
    await this.page.goto('/');
  }
}
