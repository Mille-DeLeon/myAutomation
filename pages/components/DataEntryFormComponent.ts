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
