import { createBdd } from 'playwright-bdd';
import { test, expect } from '@fixtures/base.fixture';
import environmentManager from '@config/environment';
import { Helpers } from '@utils/helpers';
import { API_PATHS, TIMEOUTS, GTM_EVENT, LOCAL_OFFER_ROUTES } from '@utils/constants';
import messages from '@resources/en-us.json';
import { NetworkUtils } from '@utils/network-utils';
import { ProspectRequest, ProspectResponse, SearchLocationsResponse } from '@type/api-types';

const { Given, When, Then, } = createBdd(test, { tags: '@LocalOffer' });

Given('The user opens the {string} Local Offer for gym with ID {string}', async ({ page, scenarioContext }, offerKey: string, locationId: string = '9993999') => {
  scenarioContext.pageName = 'local offer';
  const baseUrl = environmentManager.get('BASE_URL');
  const gtmEventFiredPromise = NetworkUtils.isGTMEventFired(page, GTM_EVENT.FORM_LOADED);
  scenarioContext.offerKey = offerKey;
  const normalizedKey = offerKey.toLowerCase();

  let path = LOCAL_OFFER_ROUTES.OPEN[normalizedKey as keyof typeof LOCAL_OFFER_ROUTES.OPEN]
    || LOCAL_OFFER_ROUTES.PRESALE[normalizedKey as keyof typeof LOCAL_OFFER_ROUTES.PRESALE];

  if (!path) {
    throw new Error(`No Local Offer route found for key: "${offerKey}"`);
  }

  const url = `${baseUrl}${path}?location_id=${locationId}&disable_captcha=true`;
  await page.goto(url);

  const formLoaded = await gtmEventFiredPromise;
  expect(formLoaded).toBeTruthy();
});


When(/^The user submits the Local Offer form( with empty fields)?$/, async ({ localOfferPage }) => {
  await localOfferPage.userForm.clickSubmitButton();
});

Then(/^The error message "(.*)" is displayed for all input fields in the Local Offer$/, async ({ localOfferPage }, expectedErrorMessage: string) => {
  const fields = ['firstName', 'lastName', 'email', 'phoneNum'];
  for (const field of fields) {
    const isDisplayed = await localOfferPage.userForm.isErrorMessageDisplayed(field, expectedErrorMessage);
    expect(isDisplayed).toBe(true);
  }
  await localOfferPage.userForm.takeElementScreenshotIfWebkit(localOfferPage.userForm.iframeElement);
});

When(/^The user enters "(.*)" in the first name field on the Local Offer form$/, async ({ localOfferPage }, firstName: string) => {
  await localOfferPage.userForm.type(localOfferPage.userForm.firstName, firstName);
});

When(/^The user enters "(.*)" in the last name field on the Local Offer form$/, async ({ localOfferPage }, lastName: string) => {
  await localOfferPage.userForm.type(localOfferPage.userForm.lastName, lastName);
});

Then(/^The error message "(.*)" is displayed for the first name and last name fields on the Local Offer form$/, async ({ localOfferPage }, expectedErrorMessage: string) => {
  const fields = ['firstName', 'lastName'];
  for (const field of fields) {
    const isDisplayed = await localOfferPage.userForm.isErrorMessageDisplayed(field, expectedErrorMessage);
    expect(isDisplayed).toBe(true);
  }
  await localOfferPage.userForm.takeElementScreenshotIfWebkit(localOfferPage.userForm.iframeElement);
});

When(/^The user enters "(.*)" in the email field on the Local Offer form$/, async ({ localOfferPage }, email: string) => {
  await localOfferPage.userForm.type(localOfferPage.userForm.email, email);
});

Then(/^The error message "(.*)" is displayed for the email field on the Local Offer form$/, async ({ localOfferPage }, expectedErrorMessage: string) => {
  const isDisplayed = await localOfferPage.userForm.isErrorMessageDisplayed("email", expectedErrorMessage);
  expect(isDisplayed).toBe(true);
  await localOfferPage.userForm.takeElementScreenshotIfWebkit(localOfferPage.userForm.iframeElement);
});

When(/^The user enters "(.*)" in the phone number field on the Local Offer form$/, async ({ localOfferPage }, phoneNumber: string) => {
  await localOfferPage.userForm.type(localOfferPage.userForm.phone, phoneNumber);
});

Then(/^The error message "(.*)" is displayed for the phone number field on the Local Offer form$/, async ({ localOfferPage }, expectedErrorMessage: string) => {
  const isDisplayed = await localOfferPage.userForm.isErrorMessageDisplayed("phoneNum", expectedErrorMessage);
  expect(isDisplayed).toBe(true);
  await localOfferPage.userForm.takeElementScreenshotIfWebkit(localOfferPage.userForm.iframeElement);
});

When(/^The user enters more than 30 characters in the "(.*)" field on the Local Offer form$/, async ({ localOfferPage }, fieldName: string) => {
  switch (fieldName.toLowerCase()) {
    case 'first name':
      await localOfferPage.userForm.type(localOfferPage.userForm.firstName, Helpers.generateRandomString(31));
      break;
    case 'last name':
      await localOfferPage.userForm.type(localOfferPage.userForm.lastName, Helpers.generateRandomString(31));
      break;
    default:
      throw new Error(`Unhandled field name "${fieldName}" in step definition`);
  }
});
When(/^The user fills the Local Offer form with valid data$/, async ({ localOfferPage }) => {
  const phone = Helpers.generateRandomUSPhone();
  if (!phone) {
    throw new Error("Failed to generate a valid US phone number after retries");
  }

  const formData = {
    firstName: Helpers.generateRandomString(6),
    lastName: Helpers.generateRandomString(6),
    email: Helpers.generateRandomEmail(),
    phone,
  };

  await localOfferPage.userForm.fillAndSubmitForm(formData, false);
});
Then(/^The error message "(.*)" is displayed on the Local Offer form$/, async ({ localOfferPage }, expectedErrorMessage: string) => {
  const actualErrorMessage = await localOfferPage.userForm.getErrorMessage();
  expect(actualErrorMessage).toContain(expectedErrorMessage);
});

When(/^The user refreshes the page$/, async ({ page }) => {
  await page.reload();
});

Then(/^The Local Offer form fields are reset to their initial state$/, async ({ localOfferPage }) => {
  await expect(localOfferPage.userForm.firstName).toHaveValue('');
  await expect(localOfferPage.userForm.lastName).toHaveValue('');
  await expect(localOfferPage.userForm.email).toHaveValue('');
  await expect(localOfferPage.userForm.phone).toHaveValue('+1');
});


Then(
  /^The privacy notice is displayed for the "(.*)" region user on the Local Offer form$/,
  async ({ localOfferPage }, location: string) => {
    const isWebkit = localOfferPage.userForm.getBrowserName() === 'webkit';

    switch (location.toLowerCase()) {
      case 'california': {
        await (isWebkit
          ? localOfferPage.userForm.scrollIntoViewIfWebkit(
            localOfferPage.userForm.iframeElement,
            localOfferPage.userForm.californiaResidentNotice
          )
          : localOfferPage.userForm.scrollIntoView(
            localOfferPage.userForm.californiaResidentNotice
          ));

        await expect(localOfferPage.userForm.californiaResidentNotice).toBeVisible();
        break;
      }

      case 'washington': {
        await (isWebkit
          ? localOfferPage.userForm.scrollIntoViewIfWebkit(
            localOfferPage.userForm.iframeElement,
            localOfferPage.userForm.washingtonEmailConsent
          )
          : localOfferPage.userForm.scrollIntoView(
            localOfferPage.userForm.washingtonEmailConsent
          ));

        await expect(localOfferPage.userForm.washingtonEmailConsent).toBeVisible();
        await expect(localOfferPage.userForm.washingtonTextConsent).toBeVisible();

        const actualWashingtonEmailConsent =
          await localOfferPage.userForm.getText(localOfferPage.userForm.washingtonEmailConsent);
        const actualWashingtonTextConsent =
          await localOfferPage.userForm.getText(localOfferPage.userForm.washingtonTextConsent);

        expect(Helpers.normalizeQuotes(actualWashingtonEmailConsent)).toBe(
          Helpers.normalizeQuotes(messages.washingtonEmailConsent)
        );
        expect(Helpers.normalizeQuotes(actualWashingtonTextConsent)).toBe(
          Helpers.normalizeQuotes(messages.washingtonTextConsent)
        );

        await expect(localOfferPage.userForm.washingtonEmailConsentCheckbox).toBeChecked();
        await expect(localOfferPage.userForm.washingtonTextConsentCheckbox).toBeChecked();
        break;
      }

      case 'other states': {
        await (isWebkit
          ? localOfferPage.userForm.scrollIntoViewIfWebkit(
            localOfferPage.userForm.iframeElement,
            localOfferPage.userForm.privacyNotice
          )
          : localOfferPage.userForm.scrollIntoView(localOfferPage.userForm.privacyNotice));

        await expect(localOfferPage.userForm.privacyNotice).toBeVisible();

        const actualPrivacyNotice =
          await localOfferPage.userForm.getText(localOfferPage.userForm.privacyNotice);
        expect(Helpers.normalizeQuotes(actualPrivacyNotice)).toBe(
          Helpers.normalizeQuotes(messages.privacyNotice)
        );

        await expect(localOfferPage.userForm.washingtonEmailConsent).not.toBeVisible();
        await expect(localOfferPage.userForm.washingtonTextConsent).not.toBeVisible();
        await expect(localOfferPage.userForm.californiaResidentNotice).not.toBeVisible();
        break;
      }

      default:
        throw new Error(`Unhandled location "${location}" in step definition`);
    }
  }
);

When(/^The user clicks the "(.*)" link on the Local Offer form$/, async ({ context, localOfferPage, scenarioContext }, linkName: string) => {
  let locator;
  let saveToScenarioContext = false;

  switch (linkName.toLowerCase()) {
    case 'terms & conditions':
      await localOfferPage.userForm.scrollIntoViewIfWebkit(localOfferPage.userForm.iframeElement, localOfferPage.userForm.termsAndConditionsLink);
      locator = localOfferPage.userForm.termsAndConditionsLink;
      break;
    case 'privacy notice':
      await localOfferPage.userForm.scrollIntoViewIfWebkit(localOfferPage.userForm.iframeElement, localOfferPage.userForm.privacyNoticeLink);
      locator = localOfferPage.userForm.privacyNoticeLink;
      break;
    case 'text messaging terms':
      await localOfferPage.userForm.scrollIntoViewIfWebkit(localOfferPage.userForm.iframeElement, localOfferPage.userForm.textMessagingTermsLink);
      locator = localOfferPage.userForm.textMessagingTermsLink;
      break;
    case 'california residents notice':
      await localOfferPage.userForm.scrollIntoViewIfWebkit(localOfferPage.userForm.iframeElement, localOfferPage.userForm.californiaResidentNotice);
      locator = localOfferPage.userForm.californiaResidentNotice;
      saveToScenarioContext = true;
      break;
    default:
      throw new Error(`Unhandled page: "${linkName}" in step definition`);
  }

  await localOfferPage.userForm.waitForVisible(locator, TIMEOUTS.SHORT);
  const [newPage] = await Promise.all([
    context.waitForEvent('page'),
    locator.click(),
  ]);
  await newPage.waitForLoadState();

  if (saveToScenarioContext) {
    scenarioContext.newTab = newPage;
  }
});

Then(/^The link is opened in a new tab for Local Offer$/, async ({ context }) => {
  const pages = context.pages();
  expect(pages.length).toBe(2);
});

When(/^The user leaves the date selection empty in the schedule picker for Local Offer$/, async ({ localOfferPage, scenarioContext }) => {
  if (!scenarioContext.pageName) {
    throw new Error('Page name value not stored from previous step');
  }
  await localOfferPage.bookATour.clickScheduleButton(scenarioContext.pageName.toLowerCase());
});

Then(/^The error message "(.*)" is displayed for the date selection field for Local Offer$/, async ({ localOfferPage }, expectedErrorMessage: string) => {
  await localOfferPage.bookATour.waitForVisible(localOfferPage.bookATour.dateRequiredFieldMessage);
  const actualErrorMessage = await localOfferPage.bookATour.getText(localOfferPage.bookATour.dateRequiredFieldMessage);
  expect(actualErrorMessage).toContain(expectedErrorMessage);
});

When(/^The user selects the date in the schedule picker for Local Offer$/, async ({ localOfferPage }) => {
  await localOfferPage.bookATour.waitForVisible(localOfferPage.bookATour.datePicker.first(), TIMEOUTS.LONG);
  const availableDates = await localOfferPage.bookATour.getAllAvailableDates();
  if (!availableDates.length) throw new Error('No available dates found');
  const randomDate = Helpers.getRandomElement(availableDates);
  await localOfferPage.bookATour.selectDate(randomDate);
});

When(/^The user leaves the time selection empty in the schedule picker for Local Offer$/, async ({ localOfferPage, scenarioContext }) => {
  if (!scenarioContext.pageName) {
    throw new Error('Page name value not stored from previous step');
  }
  await localOfferPage.bookATour.clickScheduleButton(scenarioContext.pageName.toLowerCase());
});

Then(/^The error message "(.*)" is displayed for the time selection field for Local Offer$/, async ({ localOfferPage }, expectedErrorMessage: string) => {
  await localOfferPage.bookATour.waitForVisible(localOfferPage.bookATour.timeRequiredFieldMessage);
  const actualErrorMessage = await localOfferPage.bookATour.getText(localOfferPage.bookATour.timeRequiredFieldMessage);
  expect(actualErrorMessage).toContain(expectedErrorMessage);
});
Then(/^The time slot message "(.*)" is displayed for Local Offer$/, async ({ localOfferPage }, expectedMessage: string) => {
  await localOfferPage.bookATour.waitForVisible(localOfferPage.bookATour.timeSlotMessage, TIMEOUTS.LONG);
  await localOfferPage.bookATour.scrollIntoView(localOfferPage.bookATour.timeSlotMessage);
  const actualMessage = await localOfferPage.bookATour.getText(localOfferPage.bookATour.timeSlotMessage);
  expect(actualMessage).toContain(expectedMessage);
});

When(/^The user selects a date and time in the schedule picker for Local Offer$/, async ({ page, localOfferPage, scenarioContext }) => {
  const MAX_RETRIES = 3; // Retry in case of slot conflict when running tests in parallel
  let attempt = 0;
  let booked = false;

  while (!booked && attempt < MAX_RETRIES) {
    attempt++;

    const {
      statusCodePromise: confirmAppointmentStatusCodePromise,
      requestHeadersPromise: confirmAppointmentRequestHeadersPromise
    } = NetworkUtils.waitForStatusCodeAndHeaders(
      page,
      API_PATHS.CONFIRM_APPOINTMENT_REQUEST
    );

    const gtmEventFiredPromise = NetworkUtils.isGTMEventFired(page, GTM_EVENT.TOUR_APPOINTMENT_SCHEDULED);

    await localOfferPage.bookATour.waitForVisible(localOfferPage.bookATour.datePicker.first(), TIMEOUTS.LONG);

    //Random Date Selection
    const availableDates = await localOfferPage.bookATour.getAllAvailableDates();
    if (!availableDates.length) throw new Error('No available dates found');
    const randomDate = Helpers.getRandomElement(availableDates);
    await localOfferPage.bookATour.selectDate(randomDate);

    //Random Time Selection
    const availableTimes = await localOfferPage.bookATour.getAllAvailableTimes();
    if (!availableTimes.length) throw new Error('No available times found');
    const randomTime = Helpers.getRandomElement(availableTimes);
    await localOfferPage.bookATour.selectTime(randomTime);

    scenarioContext.scheduledDate = await localOfferPage.bookATour.getText(randomDate);
    scenarioContext.scheduledTime = await localOfferPage.bookATour.getText(randomTime);

    if (!scenarioContext.pageName) {
      throw new Error('Page name value not stored from previous step');
    }

    await localOfferPage.bookATour.clickScheduleButton(
      scenarioContext.pageName.toLowerCase()
    );

    const [confirmAppointmentStatusCode, confirmAppointmentRequestHeaders, isTourAppointmentScheduledFired] = await Promise.all([
      confirmAppointmentStatusCodePromise,
      confirmAppointmentRequestHeadersPromise,
      gtmEventFiredPromise
    ]);

    const slotErrorVisible = await localOfferPage.bookATour.isErrorMessageVisible(messages.slotConflictMessage);

    if (!slotErrorVisible && confirmAppointmentStatusCode === 200) {
      expect(confirmAppointmentRequestHeaders['referer']).toContain(NetworkUtils.getRefererDomain());
      expect(isTourAppointmentScheduledFired).toBeTruthy();

      booked = true;
    } else if (slotErrorVisible && attempt < MAX_RETRIES) {
      // If Slot conflict → refresh page and retry
      await page.reload({ waitUntil: 'domcontentloaded' });
    } else {
      throw new Error(
        'Failed to book a tour after multiple attempts due to slot conflict.'
      );
    }
  }
}
);

Then(/^The booking confirmation message and appointment details are displayed for Local Offer$/, async ({ localOfferPage, scenarioContext }) => {
  await localOfferPage.bookATour.waitForVisible(localOfferPage.bookATour.seeYouSoonLabel, TIMEOUTS.MEDIUM);

  if (!scenarioContext.selectedGymName || !scenarioContext.scheduledDate || !scenarioContext.scheduledTime || !scenarioContext.pageName) {
    throw new Error('Booking details (gym name, date, or time) and page name failed to be captured in previous steps');
  }

  const actualBookingMessage = await localOfferPage.bookATour.getText(localOfferPage.bookATour.bookingConfirmationMessage);
  const expectedBookingMessage = Helpers.getBookingConfirmationMessage(scenarioContext.pageName);
  expect(actualBookingMessage).toBe(expectedBookingMessage);

  const actualBookedGymName = await localOfferPage.bookATour.getText(localOfferPage.bookATour.bookedGymName);
  expect(actualBookedGymName).toBe(scenarioContext.selectedGymName);

  const expectedAppointmentDetails = Helpers.formatAppointmentDetails(scenarioContext.scheduledDate, scenarioContext.scheduledTime);
  const actualAppointmentDetails = await localOfferPage.bookATour.getText(localOfferPage.bookATour.appointmentDetails);
  expect(actualAppointmentDetails).toBe(expectedAppointmentDetails);
});

When(
  /^The user submits the Local Offer form  with valid data$/,
  async ({ page, localOfferPage, scenarioContext }) => {

    if (!scenarioContext.pageName) {
      throw new Error('Page name was not set by previous step');
    }

    const clubId = await localOfferPage.bookATour.getClubIdFromCurrentUrl(page);
    await localOfferPage.userForm.waitForVisible(
      localOfferPage.userForm.selectedGymNameForLocalOffer,
      TIMEOUTS.SHORT
    );

    scenarioContext.selectedGymName = await localOfferPage.userForm.getText(
      localOfferPage.userForm.selectedGymNameForLocalOffer
    );

    const {
      statusCodePromise: schedulingAvailabilitiesStatusCodePromise,
      requestHeadersPromise: schedulingAvailabilitiesRequestHeadersPromise
    } = NetworkUtils.waitForStatusCodeAndHeaders(
      page,
      API_PATHS.SCHEDULING_AVAILABILITIES_REQUEST(clubId)
    );

    const {
      statusCodePromise: prospectStatusCodePromise,
      responseBodyPromise: prospectResponsePromise,
      requestHeadersPromise: prospectRequestHeadersPromise
    } = NetworkUtils.waitForStatusCodeHeadersAndBody<ProspectResponse>(
      page,
      API_PATHS.PROSPECTS_REQUEST
    );

    const gtmEventFiredPromise = NetworkUtils.isGTMEventFired(page, GTM_EVENT.FORM_SUCCESS);

    const isBookATourVariantFiredPromise = NetworkUtils.isBookATourVariantFired(
      page,
      scenarioContext.pageName,
      TIMEOUTS.LONG
    ).catch(() => false);

    const prospectRequestBodyPromise = NetworkUtils.getRequestBody<ProspectRequest>(
      page,
      API_PATHS.PROSPECTS_REQUEST,
      TIMEOUTS.LONG
    );

    const phone = Helpers.generateRandomUSPhone();
    if (!phone) {
      throw new Error("Failed to generate a valid US phone number after retries");
    }

    const formData = {
      firstName: Helpers.generateRandomString(6),
      lastName: Helpers.generateRandomString(6),
      email: Helpers.generateRandomEmail(),
      phone,
    };

    await localOfferPage.userForm.fillAndSubmitForm(formData);

    let prospectResponseBody: ProspectResponse | null = null;
    let prospectStatusCode: number;
    let prospectRequestHeaders: Record<string, string>;

    try {
      [prospectStatusCode, prospectResponseBody, prospectRequestHeaders] = await Promise.all([
        prospectStatusCodePromise,
        prospectResponsePromise,
        prospectRequestHeadersPromise,
      ]);
    } catch (err) {
      console.warn("Retrying prospectResponsePromise due to parse error:", err);
      await page.waitForTimeout(500);
      [prospectStatusCode, prospectResponseBody, prospectRequestHeaders] = await Promise.all([
        prospectStatusCodePromise,
        prospectResponsePromise,
        prospectRequestHeadersPromise,
      ]);
    }

    let prospectRequestData: ProspectRequest | null = null;
    try {
      prospectRequestData = await prospectRequestBodyPromise;
    } catch (err) {
      console.warn("Retrying waitForRequest for Prospect request:", err);
      await page.waitForTimeout(500);
      prospectRequestData = await prospectRequestBodyPromise;
    }

    const [
      isFormSuccessFired,
      schedulingAvailabilitiesStatusCode,
      schedulingAvailabilitiesRequestHeaders,
      isBookATourVariantFired,
    ] = await Promise.all([
      gtmEventFiredPromise,
      schedulingAvailabilitiesStatusCodePromise,
      schedulingAvailabilitiesRequestHeadersPromise,
      isBookATourVariantFiredPromise,
    ]);

    if (!scenarioContext.offerKey) {
      throw new Error('Offer Key was not found');
    }
    const expectedWorkFlowName = Helpers.getWorkFlowName(scenarioContext.pageName, scenarioContext.offerKey);
    const expectedLeadSourceCodes = Helpers.getLeadSourceCode(scenarioContext.pageName, scenarioContext.offerKey);

    expect(prospectStatusCode).toBe(201);
    expect(prospectRequestHeaders['referer']).toContain(NetworkUtils.getRefererDomain());

    if (prospectResponseBody?.prospect) {
      expect(prospectResponseBody.prospect.externalSystemId.id).not.toBeNull();
      expect(prospectResponseBody.prospect.firstName).toBe(formData.firstName);
      expect(prospectResponseBody.prospect.lastName).toBe(formData.lastName);
      expect(prospectResponseBody.prospect.email).toBe(formData.email);
      expect(prospectResponseBody.prospect.mobilePhone).toBe(formData.phone);
    }

    expect(isFormSuccessFired).toBeTruthy();
    expect(schedulingAvailabilitiesStatusCode).toBe(200);
    expect(schedulingAvailabilitiesRequestHeaders['referer']).toContain(NetworkUtils.getRefererDomain());

    if (prospectRequestData) {
      expect(prospectRequestData.workflowName).toBe(expectedWorkFlowName);
      expect(expectedLeadSourceCodes).toContain(prospectRequestData.prospectData.originSource);
    }

    if (Object.keys(LOCAL_OFFER_ROUTES.OPEN).includes(scenarioContext.offerKey)) {
      expect(isBookATourVariantFired).toBeTruthy();
    }
  }
);

Then(/^Invite a friend section is "(.*)" for Local Offer$/, async ({ localOfferPage }, displayState: string) => {
  if (displayState === 'displayed') {
    await expect(localOfferPage.bookATour.inviteAFriendSection).toBeVisible();
  } else {
    await expect(localOfferPage.bookATour.inviteAFriendSection).not.toBeVisible();
  }
});

Then(/^The Add to Calendar button is visible for Local Offer$/, async ({ localOfferPage }) => {
  await expect(localOfferPage.bookATour.addToCalendarBtn).toBeVisible();
  await localOfferPage.bookATour.addToCalendarBtn.click();
  await expect(localOfferPage.bookATour.addToCalendarAppleBtn).toBeVisible();
  await expect(localOfferPage.bookATour.addToCalendarGoogleBtn).toBeVisible();
  await expect(localOfferPage.bookATour.addToCalendarOutlookBtn).toBeVisible();
});
Then(/^Clicking Google option opens the calendar in new tab for Local Offer$/, async ({ context, localOfferPage }) => {
  const [newPage] = await Promise.all([
    context.waitForEvent('page'),
    localOfferPage.bookATour.addToCalendarGoogleBtn.click(),
  ]);
  await newPage.waitForLoadState('domcontentloaded');
  const pages = context.pages();
  expect(pages.length).toBe(2);
});

Then(/^The thank-you screen is displayed$/, async ({ localOfferPage }) => {

  await localOfferPage.confirmationScreen.isThankYouTextVisible();
});


