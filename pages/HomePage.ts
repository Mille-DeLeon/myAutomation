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
