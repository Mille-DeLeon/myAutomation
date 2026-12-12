import { expect } from '@playwright/test';
import { faker } from '@faker-js/faker';
import { When, Then } from './fixtures';

/* Each value is kept within the field's maxlength on the page. */
When('I enter a random name', async ({ formPage, formData }) => {
  /* First, middle and last name together must fit in 15 characters, so keep picking until they do. */
  do {
    formData.name = `${faker.person.firstName()} ${faker.person.middleName()} ${faker.person.lastName()}`;
  } while (formData.name.length > 15);
  await formPage.enterName(formData.name);
});

When('I enter a random email', async ({ formPage, formData }) => {
  const user = faker.person.firstName().toLowerCase().replace(/[^a-z]/g, '').slice(0, 10);
  formData.email = `${user}${faker.string.numeric(3)}@test.com`;
  await formPage.enterEmail(formData.email);
});

When('I enter a random phone number', async ({ formPage, formData }) => {
  formData.phone = faker.string.numeric({ length: 10, allowLeadingZeros: false });
  await formPage.enterPhone(formData.phone);
});

When('I enter a random address', async ({ formPage, formData }) => {
  formData.address = faker.location.streetAddress();
  await formPage.enterAddress(formData.address);
});

When('I select a gender', async ({ formPage, formData }) => {
  const gender = faker.helpers.arrayElement(['male', 'female'] as const);
  formData.gender = gender;
  await formPage.selectGender(gender);
});

Then('the form should show the entered values', async ({ formPage, formData }) => {
  await expect(formPage.name).toHaveValue(formData.name);
  await expect(formPage.email).toHaveValue(formData.email);
  await expect(formPage.phone).toHaveValue(formData.phone);
  await expect(formPage.address).toHaveValue(formData.address);
  await expect(formPage.gender(formData.gender as 'male' | 'female')).toBeChecked();
});
