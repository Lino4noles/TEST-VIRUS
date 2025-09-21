import { Locator, FrameLocator, Page } from '@playwright/test';
import BasePage from '@pages/common/BasePage';
import { TIMEOUTS } from '@utils/constants';

export class BookATourPage extends BasePage {
  readonly iframeElement: Locator;
  readonly iframe: FrameLocator;
  readonly dateRequiredFieldMessage: Locator;
  readonly timeRequiredFieldMessage: Locator;
  readonly letsDoThisBtn: Locator;
  readonly timeSlotMessage: Locator;
  readonly datePicker: Locator;
  readonly timePicker: Locator;
  readonly bookingConfirmationMessage: Locator;
  readonly appointmentDetails: Locator;
  readonly bookedGymName: Locator;
  readonly seeYouSoonLabel: Locator;
  readonly addToCalendarBtn: Locator;
  readonly addToCalendarAppleBtn: Locator;
  readonly addToCalendarGoogleBtn: Locator;
  readonly addToCalendarOutlookBtn: Locator;
  readonly reserveTimeBtn: Locator;
  readonly inviteAFriendSection: Locator;
  readonly sendTrialPassBtn: Locator;

  constructor(page: Page, iframeId: string) {
    super(page);
    this.iframeElement = page.locator(`#${iframeId}`);
    this.iframe = this.getIframeById(iframeId);
    this.dateRequiredFieldMessage = this.locateElementInsideIframe(this.iframe, '[data-testid="class-schedule-day-error"]');
    this.timeRequiredFieldMessage = this.locateElementInsideIframe(this.iframe, '[data-testid="class-schedule-time-error"]');
    this.letsDoThisBtn = this.iframe.getByRole('button', { name: "LET'S DO THIS" });
    this.timeSlotMessage = this.locateElementInsideIframe(this.iframe, '[data-testid="available-time-slots-message"]');
    this.datePicker = this.locateElementInsideIframe(this.iframe, 'div[aria-labelledby="date-selection-label"] button');
    this.timePicker = this.locateElementInsideIframe(this.iframe, 'div[aria-labelledby="time-selection-label"] button');
    this.bookingConfirmationMessage = this.locateElementInsideIframe(this.iframe, '#banner-title + p');
    this.appointmentDetails = this.locateElementInsideIframe(this.iframe, '[data-testid="see-you-soon-datetime"]');
    this.bookedGymName = this.locateElementInsideIframe(this.iframe, '[data-testid="location-address"]');
    this.seeYouSoonLabel = this.iframe.getByRole('heading', { name: 'SEE YOU SOON' });
    this.addToCalendarBtn = this.iframe.getByRole('button', { name: 'ADD TO CALENDAR' });
    this.addToCalendarAppleBtn = this.iframe.getByRole('button', { name: 'Apple' });
    this.addToCalendarGoogleBtn = this.iframe.getByRole('button', { name: 'Google' });
    this.addToCalendarOutlookBtn = this.iframe.getByRole('button', { name: 'Outlook' });
    this.reserveTimeBtn = this.iframe.getByRole('button', { name: "RESERVE TIME" });
    this.inviteAFriendSection = this.locateElementInsideIframe(this.iframe, 'section[aria-labelledby="invite-heading"]');
    this.sendTrialPassBtn = this.iframe.getByRole('button', { name: "SEND TRIAL PASS", exact: true });
  }

  async getClubIdFromCurrentUrl(page: Page): Promise<string> {
    const currentUrl = page.url();
    const urlObj = new URL(currentUrl);
    const clubId = urlObj.searchParams.get('location_id');

    if (!clubId) {
      throw new Error('location_id parameter not found in the current URL');
    }

    return clubId;
  }

  async clickScheduleButton(pageName: string): Promise<void> {
    const buttonMap: Record<string, Locator> = {
      "try us free": this.letsDoThisBtn,
      "try us free apple fitness free trial": this.reserveTimeBtn,
      "try us free apple fitness plus subscriber": this.reserveTimeBtn,
      "local offer": this.letsDoThisBtn,
      "membership inquiry": this.letsDoThisBtn
    };

    const button = buttonMap[pageName];
    if (!button) {
      throw new Error(`No button mapped for page: "${pageName}"`);
    }

    await this.waitForVisible(button, TIMEOUTS.LONG);
    await this.click(button);
  }

  async isQRDisplayed(qrLabel: string): Promise<boolean> {
    const qrLocator = this.locateElementInsideIframe(
      this.iframe,
      `svg[aria-label*="${qrLabel}"]`
    );
    if (await qrLocator.isVisible()) {
      await this.scrollIntoView(qrLocator);
      return true;
    }
    return false;
  }

  async isQRTextVisible(qrLabel: string): Promise<boolean> {
    const headingLocator = this.locateElementInsideIframe(
      this.iframe,
      `h3:has-text("${qrLabel}")`
    );
    return headingLocator.isVisible();
  }

  async isButtonDisplayed(buttonLabel: string): Promise<boolean> {
    const buttonLocator = this.iframe.getByRole('button', { name: `${buttonLabel}` });
    return buttonLocator.isVisible();
  }

  async getAllAvailableDates(): Promise<Locator[]> {
    const count = await this.datePicker.count();
    const visibleButtons: Locator[] = [];
    for (let i = 0; i < count; i++) {
      const btn = this.datePicker.nth(i);
      if (await btn.isVisible())
        visibleButtons.push(btn);
    }
    return visibleButtons;
  }

  async getAllAvailableTimes(): Promise<Locator[]> {
    const count = await this.timePicker.count();
    const visibleButtons: Locator[] = [];
    for (let i = 0; i < count; i++) {
      const btn = this.timePicker.nth(i);
      if (await btn.isVisible())
        visibleButtons.push(btn);
    }
    return visibleButtons;
  }

  async selectDate(button: Locator) {
    await button.click();
  }

  async selectTime(button: Locator) {
    await button.click();
  }

  async isErrorMessageVisible(message: string): Promise<boolean> {
    const errorLocator = this.iframe.locator(`text=${message}`);
    return await errorLocator.isVisible();
  }

  async clickSendTrialPass(): Promise<void> {
    await this.waitForVisible(this.sendTrialPassBtn, TIMEOUTS.LONG);
    await this.click(this.sendTrialPassBtn);
  }
}
