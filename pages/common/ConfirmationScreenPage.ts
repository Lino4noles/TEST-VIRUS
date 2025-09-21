import { Locator, FrameLocator, Page, expect } from '@playwright/test';
import BasePage from '@pages/common/BasePage';

export class ConfirmationScreenPage extends BasePage {

  readonly thankYouHeading: Locator;
  readonly thankYouText: Locator;

  constructor(page: Page) {
    super(page);
    this.thankYouHeading = page.locator('h1.thankyou-h1');
    this.thankYouText = page.locator('div.thankyou-legend-txt');

  }
  async isThankYouTextVisible(): Promise<void> {
    await expect(this.thankYouHeading).toHaveText(/thank\s*you/i);
    await expect(this.thankYouText).toContainText("received your inquiry");
  }

}
