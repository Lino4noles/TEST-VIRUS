import { test as base } from 'playwright-bdd';
import { expect, Page } from '@playwright/test';
import { OneTrustPage } from '@pages/modules/OneTrustPage';
import { TryUsFreePage } from '@pages/modules/TryUsFreePage';
import { GymAddress, SearchLocationsResponse } from '@type/api-types';
import { BookATourStandalonePage } from '@pages/modules/BookATourStandalonePage';
import { LocalOfferPage } from '@pages/modules/LocalOfferPage';
import { MembershipInquiryPage } from '@pages/modules/MembershipInquiryPage';

type ScenarioContext = {
  selectedGymName?: string;
  scheduledDate?: string;
  scheduledTime?: string;
  expectedGymAddress?: GymAddress;
  searchLocationsResponseBody?: SearchLocationsResponse;
  newTab?: Page;
  pageName?: string;
  offerKey?: string;
  referralCode?: string;
};

type TestFixtures = {
  scenarioContext: ScenarioContext;
  oneTrustPage: OneTrustPage;
  tryUsFreePage: TryUsFreePage;
  bookATourStandalonePage: BookATourStandalonePage
  localOfferPage: LocalOfferPage
  membershipInquiryPage: MembershipInquiryPage;
};

export const test = base.extend<TestFixtures>({
  oneTrustPage: async ({ page }, use) => {
    await use(new OneTrustPage(page));
  },
  tryUsFreePage: async ({ page }, use) => {
    await use(new TryUsFreePage(page));
  },
  bookATourStandalonePage: async ({ page }, use) => {
    await use(new BookATourStandalonePage(page));
  },
  localOfferPage: async ({ page }, use) => {
    await use(new LocalOfferPage(page));
  },
  membershipInquiryPage: async ({ page }, use) => {
    await use(new MembershipInquiryPage(page));
  },
  scenarioContext: async ({ }, use) => {
    const context: ScenarioContext = {};
    await use(context);
  },
  page: async ({ page }, use) => {
    await page.context().clearCookies();
    await use(page);
  },
});

export { expect };
