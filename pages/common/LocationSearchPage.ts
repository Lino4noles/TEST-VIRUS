import { Locator, FrameLocator, Page } from '@playwright/test';
import BasePage from '@pages/common/BasePage';
import { TIMEOUTS } from '@utils/constants';

export class LocationSearchPage extends BasePage {
  readonly iframeElement: Locator;
  readonly iframe: FrameLocator;
  readonly locationSearchInput: Locator;
  readonly searchButton: Locator;
  readonly errorMessage: Locator;
  readonly suggestionBox: Locator;
  readonly noNearbyGymsMessage: Locator;
  readonly nearbyGyms: Locator;
  readonly gymDistance: Locator;
  readonly gymListBox: Locator;
  readonly gymAddress: Locator;
  readonly selectGymBtn: Locator;
  readonly noLocationsFoundIcon: Locator;

  constructor(page: Page, iframeId: string) {
    super(page);
    this.iframeElement = page.locator(`#${iframeId}`);
    this.iframe = this.getIframeById(iframeId);
    this.locationSearchInput = this.locateElementInsideIframe(this.iframe, 'input[role="combobox"][type="text"]');
    this.searchButton = this.locateElementInsideIframe(this.iframe, 'button[aria-describedby="search-button-aria-description"]').first();
    this.errorMessage = this.locateElementInsideIframe(this.iframe, '[data-testid="location-search-error"]');
    this.suggestionBox = this.iframe.locator('[role="listbox"]');
    this.noNearbyGymsMessage = this.locateElementInsideIframe(this.iframe, '[data-testid="location-no-nearby-gym"]');
    this.nearbyGyms = this.locateElementInsideIframe(this.iframe, 'ul[role="listbox"][aria-label="Nearby gyms"] li');
    this.gymDistance = this.locateElementInsideIframe(this.iframe, '[data-testid*="location-card-distance"]');
    this.gymListBox = this.iframe.getByRole('region');
    this.gymAddress = this.locateElementInsideIframe(this.iframe, '[role="location-card-address"]');
    this.selectGymBtn = this.iframe.locator('button', { hasText: "SELECT GYM" });
    this.noLocationsFoundIcon = this.locateElementInsideIframe(this.iframe, 'img[alt="No locations found"]');
  }

  async searchLocation(location: string): Promise<void> {
    const browserName = this.getBrowserName();
    await (browserName === 'webkit'
      ? this.scrollIntoViewIfWebkit(this.iframeElement, this.locationSearchInput)
      : this.scrollIntoView(this.iframeElement));
    await this.type(this.locationSearchInput, location);
    await this.waitForVisible(this.suggestionBox);
    await this.click(this.searchButton);
  }

  async getErrorMessage(): Promise<string> {
    await this.waitForVisible(this.errorMessage, TIMEOUTS.LONG);
    await this.scrollIntoView(this.errorMessage);
    return await this.errorMessage.textContent() ?? '';
  }

  async getNoNearbyGymFoundMessage(): Promise<string> {
    await this.waitForVisible(this.noNearbyGymsMessage);
    await this.waitForVisible(this.noLocationsFoundIcon, TIMEOUTS.MEDIUM);
    await this.scrollIntoView(this.noNearbyGymsMessage);
    return await this.noNearbyGymsMessage.textContent() ?? '';
  }

  async getNearbyGymsCount(): Promise<number> {
    await this.waitForVisible(this.nearbyGyms.first());
    return await this.nearbyGyms.count();
  }

  async getAllGymDistanceValues(): Promise<number[]> {
    await this.waitForVisible(this.gymListBox.first());
    await this.scrollIntoView(this.gymListBox.first());
    const texts = await this.gymDistance.allInnerTexts();
    return texts.map(text => parseFloat(text.replace('miles', '').trim())).filter(n => !isNaN(n));
  }

  async getAllGymAddresses(): Promise<string[]> {
    await this.waitForVisible(this.gymAddress.first());
    await this.scrollIntoView(this.gymAddress.first());
    return this.gymAddress.allInnerTexts();
  }

  async clickButtonInSearchResult(gymName: string, buttonText: string): Promise<void> {
    const gymOption = this.iframe.getByRole('option').filter({ hasText: gymName });
    const button = gymOption.getByRole('button').filter({ hasText: buttonText });

    try {
      await this.scrollIntoViewIfWebkit(this.iframeElement, button);
      await button.click({ timeout: TIMEOUTS.MEDIUM });
    }
    catch {
      throw new Error(`Button with text "${buttonText}" not found for gym "${gymName}"`);
    }
  }

  async getGymButtonsText(gymName: string): Promise<string[]> {
    const gymOption = this.iframe.getByRole('option').filter({ hasText: gymName });
    await gymOption.waitFor({ state: 'visible' });
    const selectButtons = gymOption.getByRole('button');
    return selectButtons.allTextContents();
  }
}
