import { Locator, Page } from '@playwright/test';
import BasePage from '@pages/common/BasePage';

export class LocalGymPage extends BasePage {
  readonly tryUsFreeNavbarBtn: Locator;
  readonly scheduleAnAppointmentBtn: Locator;
  readonly membershipInquiryBtn: Locator;

  constructor(page: Page) {
    super(page);
    this.tryUsFreeNavbarBtn = this.page.getByRole('navigation').getByRole('link', { name: 'TRY US FREE' });
    this.scheduleAnAppointmentBtn = this.page.getByRole('link', { name: 'SCHEDULE AN APPOINTMENT' });
    this.membershipInquiryBtn = this.page.locator('.gym-cutom-plan-wrapper .gym-custom-plan-cta');
  }

  async clickScheduleAnAppointment(): Promise<void> {
    await this.waitForVisible(this.scheduleAnAppointmentBtn);
    await this.click(this.scheduleAnAppointmentBtn);
  }

  async clickMembershipInquiry(): Promise<void> {
    await this.waitForVisible(this.membershipInquiryBtn);
    await this.click(this.membershipInquiryBtn);
  }
}