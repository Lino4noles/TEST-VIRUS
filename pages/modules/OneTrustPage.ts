import { Locator, Page } from '@playwright/test';
import BasePage from '@pages/common/BasePage';
import { logger } from '@utils/logger';

export class OneTrustPage extends BasePage {
  readonly consentBanner: Locator;
  readonly bannerAllowAllBtn: Locator;
  readonly rejectAllBtn: Locator;
  readonly consentBannerText: Locator;
  readonly cookieSettingsFooterLink: Locator;
  readonly dialogAllowAllButton: Locator;
  readonly otherOrganizationsToggle: Locator;
  readonly alwaysActiveGroupHeader: Locator;
  readonly dialogCloseButton: Locator;
  readonly saveSettings: Locator;
  readonly bannerCloseIcon: Locator;

  constructor(page: Page) {
    super(page);
    this.consentBanner = this.get('.ot-sdk-row #onetrust-group-container');
    this.bannerAllowAllBtn = this.get('.onetrust-banner-options #onetrust-accept-btn-handler');
    this.rejectAllBtn = page.getByRole('button', { name: 'Reject All' });
    this.consentBannerText = this.get('#onetrust-policy #onetrust-policy-text');
    this.cookieSettingsFooterLink = this.get('.w-layout-grid .footer-cookie');
    this.dialogAllowAllButton = this.get('#ot-pc-content #accept-recommended-btn-handler');
    this.otherOrganizationsToggle = this.get('span[class="ot-switch-nob"]');
    this.alwaysActiveGroupHeader = this.get('.ot-acc-hdr.ot-always-active-group');
    this.dialogCloseButton = this.get('.ot-pc-header #close-pc-btn-handler');
    this.saveSettings = this.get('.ot-btn-container .save-preference-btn-handler');
    this.bannerCloseIcon = this.get('#onetrust-close-btn-container .ot-close-icon');
  }

  async rejectAllCookies(): Promise<void> {
    logger.info('Rejecting all cookies');
    await this.rejectAllBtn.click();
  }

  async acceptAllCookies(): Promise<void> {
    logger.info('Accepting all cookies');
    await this.bannerAllowAllBtn.click();
  }

  async getActiveGroupNames(): Promise<string[]> {
    try {
      return await this.page.evaluate(() => {
        const activeIds = window.OptanonActiveGroups || '';
        const idList = activeIds.split(',').filter(Boolean);
        const allGroups = window.OneTrust?.GetDomainData?.().Groups || [];
        return allGroups
          .filter((group): group is CookieGroup =>
            !!group && (
              idList.includes(group.CustomGroupId) ||
              idList.includes(group.OptanonGroupId)
            )
          )
          .map(group => group.GroupName);
      });
    } catch (error) {
      logger.error(`Failed to retrieve active cookie group names: ${error}`);
      return [];
    }
  }
}