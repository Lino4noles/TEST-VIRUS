import { createBdd } from 'playwright-bdd';
import { expect, test } from '@fixtures/base.fixture';
import environmentManager from '@config/environment';
import { PATHS, API_PATHS, GTM_EVENT } from '@utils/constants';
import { NetworkUtils } from '@utils/network-utils';
import { Helpers } from '@utils/helpers';

const { Given } = createBdd(test);

Given('The user is on {string} page', async ({ page, scenarioContext }, pageName: string) => {
  scenarioContext.pageName = pageName.toLowerCase();
  switch (pageName.toLowerCase()) {
    case "try us free": {
      const gtmEventFiredPromise = NetworkUtils.isGTMEventFired(page, GTM_EVENT.FORM_LOADED);
      await page.goto(environmentManager.get('BASE_URL') + PATHS.TRY_US_FREE);
      const isFormLoadedFired = await gtmEventFiredPromise;
      expect(isFormLoadedFired).toBeTruthy();
      break;
    }
    case "try us free apple fitness free trial": {
      const gtmEventFiredPromise = NetworkUtils.isGTMEventFired(page, GTM_EVENT.FORM_LOADED);
      await page.goto(environmentManager.get('BASE_URL') + PATHS.APPLE_FITNESS_FREE_TRIAL_OFFER);
      const isFormLoadedFired = await gtmEventFiredPromise;
      expect(isFormLoadedFired).toBeTruthy();
      break;
    }
    case "local gym":
      await page.goto(environmentManager.get('BASE_URL') + PATHS.LOCAL_GYM);
      break;
    case "try us free apple fitness plus subscriber": {
      const gtmEventFiredPromise = NetworkUtils.isGTMEventFired(page, GTM_EVENT.FORM_LOADED);
      await page.goto(environmentManager.get('BASE_URL') + PATHS.APPLE_FITNESS_PLUS_SUBSCRIBER);
      const isFormLoadedFired = await gtmEventFiredPromise;
      expect(isFormLoadedFired).toBeTruthy();
      break;
    }
    case "book a tour standalone": {
      const gtmEventFiredPromise = NetworkUtils.isGTMEventFired(page, GTM_EVENT.FORM_LOADED);
      await page.goto(environmentManager.get('BASE_URL') + PATHS.BOOK_TOUR_STANDALONE);
      const isFormLoadedFired = await gtmEventFiredPromise;
      expect(isFormLoadedFired).toBeTruthy();
      break;
    }
    case "membership inquiry": {
      const gtmEventFiredPromise = NetworkUtils.isGTMEventFired(page, GTM_EVENT.FORM_LOADED);
      await page.goto(environmentManager.get('BASE_URL') + PATHS.MEMBERSHIP_INQUIRY);
      const isFormLoadedFired = await gtmEventFiredPromise;
      expect(isFormLoadedFired).toBeTruthy();
      break;
    }
    default:
      throw new Error(`Unhandled page: "${pageName}" in step definition`);
  }
});

Given('The {string} API is blocked', async ({ page }, resourceName: string) => {
  const isMobile = await Helpers.isMobileDevice(page);
  test.skip(isMobile, 'Skipping API blocked tests on mobile devices');
  switch (resourceName.toLowerCase()) {
    case "search locations":
      await NetworkUtils.abortRequest(page, API_PATHS.SEARCH_LOCATIONS_REQUEST);
      break;
    case "form submission":
      await NetworkUtils.abortRequest(page, API_PATHS.PROSPECTS_REQUEST);
      break;
    default:
      throw new Error(`Unhandled API resource: "${resourceName}" in step definition`);
  }
});

