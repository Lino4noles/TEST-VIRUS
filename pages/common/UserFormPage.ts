import { Locator, FrameLocator, Page } from '@playwright/test';
import BasePage from '@pages/common/BasePage';
import { TIMEOUTS } from '@utils/constants';

export class UserFormPage extends BasePage {
  readonly iframeElement: Locator;
  readonly iframe: FrameLocator;
  readonly whyThisMattersLink: Locator;
  readonly iUnderstandButton: Locator;
  readonly crossButton: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly email: Locator;
  readonly zipCode: Locator;
  readonly phone: Locator;
  readonly submitBtn: Locator;
  readonly localResidentCheckbox: Locator;
  readonly washingtonEmailConsent: Locator;
  readonly washingtonEmailConsentCheckbox: Locator;
  readonly washingtonTextConsent: Locator;
  readonly washingtonTextConsentCheckbox: Locator;
  readonly californiaResidentNotice: Locator;
  readonly privacyNotice: Locator;
  readonly californiaResidentsSection: Locator;
  readonly privacyNoticeLink: Locator;
  readonly termsAndConditionsLink: Locator;
  readonly textMessagingTermsLink: Locator;
  readonly gymAddressLine1: Locator;
  readonly gymAddressLine2: Locator;
  readonly selectedGymName: Locator;
  readonly selectedGymNameForLocalOffer: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page, iframeId: string) {
    super(page);
    this.iframeElement = page.locator(`#${iframeId}`);
    this.iframe = this.getIframeById(iframeId);
    this.whyThisMattersLink = this.iframe.getByRole('link', { name: 'Why this matters' });
    this.iUnderstandButton = this.iframe.getByLabel('I UNDERSTAND');
    this.crossButton = this.locateElementInsideIframe(this.iframe, '[data-testid="local-residence-modal-close-icon"]');
    this.errorMessage = this.locateElementInsideIframe(this.iframe, '[data-testid="location-search-error"]');
    this.firstName = this.iframe.getByRole('textbox', { name: 'First Name' });
    this.lastName = this.iframe.getByRole('textbox', { name: 'Last Name' });
    this.email = this.iframe.getByRole('textbox', { name: 'Email' });
    this.zipCode = this.iframe.getByRole('textbox', { name: 'Zip Code' });
    this.phone = this.iframe.getByRole('textbox', { name: 'Phone' });
    this.submitBtn = this.iframe.getByRole('button', { name: 'Submit' });
    this.localResidentCheckbox = this.locateElementInsideIframe(this.iframe, 'input[type="checkbox"]#isLocalResident');
    this.washingtonEmailConsent = this.locateElementInsideIframe(this.iframe, '#washingtonEmailConsent-label');
    this.washingtonEmailConsentCheckbox = this.locateElementInsideIframe(this.iframe, '#washingtonEmailConsent');
    this.washingtonTextConsent = this.locateElementInsideIframe(this.iframe, '#washingtonTextConsent-label');
    this.washingtonTextConsentCheckbox = this.locateElementInsideIframe(this.iframe, '#washingtonTextConsent');
    this.privacyNotice = this.locateElementInsideIframe(this.iframe, '[data-testid="lead-form-disclaimer"]');
    this.californiaResidentNotice = this.iframe.getByRole('link', { name: 'Notice at collection for California residents' });
    this.californiaResidentsSection = page.locator('section#california-residents .privacy-h2');
    this.privacyNoticeLink = this.iframe.getByRole('link', { name: 'Privacy Notice' });
    this.termsAndConditionsLink = this.iframe.getByRole('link', { name: 'Terms & Conditions' });
    this.textMessagingTermsLink = this.iframe.getByRole('link', { name: 'Text Messaging Terms' });
    this.gymAddressLine1 = this.locateElementInsideIframe(this.iframe, '[data-testid="location-address-line-1"]');
    this.gymAddressLine2 = this.locateElementInsideIframe(this.iframe, '[data-testid="location-address-line-2"]');
    this.selectedGymName = this.locateElementInsideIframe(this.iframe, 'span.flex.gap-2 > span:first-child');
    this.selectedGymNameForLocalOffer = this.locateElementInsideIframe(this.iframe, 'span.font-extrabold.text-brown-10');
  }

  async clickWhyThisMattersLink(): Promise<void> {
    await this.scrollIntoViewIfWebkit(this.iframeElement, this.whyThisMattersLink);
    await this.click(this.whyThisMattersLink);
  }

  async closeLocalResidentModal(buttonLabel: string): Promise<void> {
    if (buttonLabel === 'I UNDERSTAND') {
      await this.click(this.iUnderstandButton);
    } else if (buttonLabel === 'CROSS') {
      await (this.getBrowserName() === 'webkit'
        ? this.forceClick(this.crossButton)
        : this.click(this.crossButton));
    } else {
      throw new Error(`Unknown button label: ${buttonLabel}`);
    }
  }

  async clickSubmitButton(): Promise<void> {
    await this.scrollIntoViewIfWebkit(this.iframeElement, this.submitBtn);
    await this.click(this.submitBtn);
  }

  async isErrorMessageDisplayed(fieldName: string, expectedMessage: string): Promise<boolean> {
    const locator = this.locateElementInsideIframe(this.iframe, `#${fieldName}-error`);
    await this.scrollIntoView(locator);
    const isVisible = await locator.isVisible();
    const actualText = await locator.textContent();
    return isVisible && actualText === expectedMessage;
  }

  async overrideLocationAndDisableCaptcha(clubId: string = '9993999'): Promise<void> {
    const currentUrl = new URL(this.page.url());
    currentUrl.searchParams.set('location_id', clubId);
    currentUrl.searchParams.set('disable_captcha', 'true');
    await this.page.goto(currentUrl.toString());

    const updatedUrl = new URL(this.page.url());
    const updatedClubId = updatedUrl.searchParams.get('location_id')
    if (updatedClubId !== clubId) {
      throw new Error(
        `Location override failed, can't proceed with form submission on real gym`
      );
    }
  }

  async fillAndSubmitForm(formData: UserFormData, submit: boolean = true) {
    await this.type(this.firstName, formData.firstName);
    await this.type(this.lastName, formData.lastName);
    await this.type(this.email, formData.email);
    await this.clearAndType(this.phone, formData.phone);

    if (this.zipCode && await this.zipCode.isVisible() && formData.zipCode) {
      await this.type(this.zipCode, formData.zipCode);
    }

    if (submit) {
      await this.scrollIntoViewIfWebkit(this.iframeElement, this.submitBtn);
      await this.click(this.submitBtn);
    }
  }

  async uncheckLocalResidentCheckbox(): Promise<void> {
    await this.scrollIntoViewIfWebkit(this.iframeElement, this.localResidentCheckbox);
    await this.uncheckCheckbox(this.localResidentCheckbox);
  }

  async getErrorMessage(): Promise<string> {
    await this.waitForVisible(this.errorMessage, TIMEOUTS.LONG);
    await this.scrollIntoView(this.errorMessage);
    return await this.errorMessage.textContent() ?? '';
  }
}
