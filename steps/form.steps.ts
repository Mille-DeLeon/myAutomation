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
