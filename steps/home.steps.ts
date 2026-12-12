import { expect } from '@playwright/test';
import { Given, Then } from './fixtures';

Given('I open the home page', async ({ homePage }) => {
  await homePage.open();
});

Then('the page title should contain {string}', async ({ homePage }, text: string) => {
  const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  await expect(homePage.page).toHaveTitle(new RegExp(escaped));
});
