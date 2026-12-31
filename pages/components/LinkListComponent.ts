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
