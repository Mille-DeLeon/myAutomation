import { Page, Locator } from '@playwright/test';

/* Pause between each key press (in ms) so you can watch the typing. */
const TYPING_DELAY = 100;

/* The form on the home page: its fields and what you can do with them. */
export class FormPage {
  readonly name: Locator;
  readonly email: Locator;
  readonly phone: Locator;
  readonly address: Locator;

  constructor(private readonly page: Page) {
    this.name = page.locator('#name');
    this.email = page.locator('#email');
    this.phone = page.locator('#phone');
    this.address = page.locator('#textarea');
  }

  /* The page only has Male and Female radio buttons, and their ids are lowercase. */
  gender(value: 'male' | 'female'): Locator {
    return this.page.locator(`#${value}`);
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

  async selectGender(value: 'male' | 'female') {
    await this.gender(value).check();
  }

  /* Types one key at a time. Use locator.fill(value) here instead for instant typing. */
  private async type(field: Locator, value: string) {
    await field.pressSequentially(value, { delay: TYPING_DELAY });
  }
}
