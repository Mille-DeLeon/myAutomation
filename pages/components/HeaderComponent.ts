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
