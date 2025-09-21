import { createBdd } from 'playwright-bdd';
import { test, expect } from '@fixtures/base.fixture';
import { helpers } from '@utils/helpers';
import { API_PATHS, GTM_EVENT, TIMEOUTS } from '@utils/constants';
import messages from '@resources/en-us.json';
import { NetworkUtils } from '@utils/network-utils';
import { MembershipInquiryPage } from '@pages/modules/MembershipInquiryPage';
import { ProspectRequest, ProspectResponse, SearchLocationsResponse } from '@type/api-types';
import environmentManager from '@config/environment';

const { Given, When, Then, } = createBdd(test, { tags: '@MembershipInquiry' });

When(/^The user searches an invalid location "(.*)" in the Membership Inquiry location search$/, async ({ membershipInquiryPage }, location: string) => {
  await membershipInquiryPage.locationSearch.searchLocation(location);
});

Then(/^The error message "(.*)" is displayed in the Membership Inquiry location search$/, async ({ membershipInquiryPage }, expectedErrorMessage: string) => {
  const actualErrorMessage = await membershipInquiryPage.locationSearch.getErrorMessage();
  expect(actualErrorMessage).toContain(expectedErrorMessage);
});

When(/^The user searches for a location "(.*)" with no nearby gyms in the Membership Inquiry location search$/, async ({ membershipInquiryPage }, location: string) => {
  await membershipInquiryPage.locationSearch.searchLocation(location);
});

When(/^The user attempts to search for the location "(.*)" in the Membership Inquiry and the server fails to respond$/, async ({ membershipInquiryPage }, location: string) => {
  await membershipInquiryPage.locationSearch.searchLocation(location);
});

Then(/^The message "(.*)" is displayed in the Membership Inquiry$/, async ({ membershipInquiryPage }, expectedMessage: string) => {
  await expect(membershipInquiryPage.locationSearch.noLocationsFoundIcon).toBeVisible();
  const actualMessage = await membershipInquiryPage.locationSearch.getNoNearbyGymFoundMessage();
  expect(actualMessage).toContain(expectedMessage);
});

When(/^The user searches for the location "(.*)" in the Membership Inquiry location search$/, async ({ page, membershipInquiryPage, scenarioContext }, location: string) => {
  const {
    statusCodePromise: searchLocationsStatusCodePromise,
    responseBodyPromise: searchLocationsResponsePromise,
    requestHeadersPromise: searchLocationsRequestHeadersPromise
  } = NetworkUtils.waitForStatusCodeHeadersAndBody<SearchLocationsResponse>(page, API_PATHS.SEARCH_LOCATIONS_REQUEST);

  await membershipInquiryPage.locationSearch.searchLocation(location);

  const [
    searchLocationsStatusCode,
    responseBody,
    searchLocationsRequestHeaders,
  ] = await Promise.all([
    searchLocationsStatusCodePromise,
    searchLocationsResponsePromise,
    searchLocationsRequestHeadersPromise,
  ]);

  expect(searchLocationsStatusCode).toBe(200);
  expect(searchLocationsRequestHeaders['referer']).toContain(NetworkUtils.getRefererDomain());
  scenarioContext.searchLocationsResponseBody = responseBody;
});

Then(/^The system displays Membership Inquiry gym results sorted by distance$/, async ({ membershipInquiryPage }) => {
  const distances = await membershipInquiryPage.locationSearch.getAllGymDistanceValues();
  const sortedDistances = [...distances].sort((a, b) => a - b);
  expect(distances).toEqual(sortedDistances);
});

Then(/^Only (\d+) results are shown in the Membership Inquiry gym search results$/, async ({ membershipInquiryPage }, expectedGymCount: number) => {
  const actualGymCount = await membershipInquiryPage.locationSearch.getNearbyGymsCount();
  expect(actualGymCount).toBe(expectedGymCount);
});

Then(/^The gym search results for location "(.*)" are displayed in Membership Inquiry$/, async ({ membershipInquiryPage }, location: string) => {
  const addresses: string[] = await membershipInquiryPage.locationSearch.getAllGymAddresses();
  const isLocationFound = addresses.some(addr => addr.includes(location.trim()));
  expect(isLocationFound).toBe(true);
});

Then(/^The gym search results for postal code "(.*)" are displayed in Membership Inquiry$/, async ({ membershipInquiryPage }, postalCode: string) => {
  const addresses: string[] = await membershipInquiryPage.locationSearch.getAllGymAddresses();
  const isPostalCodeFound = addresses.some(addr => addr.includes(postalCode.trim()));
  expect(isPostalCodeFound).toBe(true);
});

When(/^The user searches for the location with postal code "(.*)" in the Membership Inquiry location search$/, async ({ membershipInquiryPage }, postalCode: string) => {
  await membershipInquiryPage.locationSearch.searchLocation(postalCode);
});

Then(/^The "(.*)" button is displayed in the Membership Inquiry search results for the gym "(.*)"$/, async ({ membershipInquiryPage }, expectedButtonText: string, gymName: string) => {
  const buttonTexts = await membershipInquiryPage.locationSearch.getGymButtonsText(gymName);
  expect(buttonTexts.length).toBe(1);
  expect(buttonTexts[0]).toBe(expectedButtonText);
});

Given(/^The user selects the gym "(.*)" from the Membership Inquiry gym search results$/, async ({ membershipInquiryPage, scenarioContext }, gymName: string) => {
  if (!scenarioContext.searchLocationsResponseBody || !scenarioContext.pageName) {
    throw new Error('searchLocationsResponseBody or page name failed to be captured in previous step');
  }
  scenarioContext.expectedGymAddress = helpers.getGymAddressByName(scenarioContext.searchLocationsResponseBody, gymName);
  await membershipInquiryPage.locationSearch.clickButtonInSearchResult(gymName, "SELECT GYM");
});

When(/^The user submits the Membership Inquiry form( with empty fields)?$/, async ({ membershipInquiryPage }) => {
  await membershipInquiryPage.userForm.scrollIntoViewIfWebkit(membershipInquiryPage.userForm.iframeElement, membershipInquiryPage.userForm.submitBtn);
  await membershipInquiryPage.userForm.waitForVisible(membershipInquiryPage.userForm.submitBtn, TIMEOUTS.LONG);
  await membershipInquiryPage.userForm.clickSubmitButton();
});

Then(/^The error message "(.*)" is displayed for all input fields in the Membership Inquiry$/, async ({ membershipInquiryPage }, expectedErrorMessage: string) => {
  const fields = ['firstName', 'lastName', 'email', 'phoneNum'];
  for (const field of fields) {
    const isDisplayed = await membershipInquiryPage.userForm.isErrorMessageDisplayed(field, expectedErrorMessage);
    expect(isDisplayed).toBe(true);
  }
  await membershipInquiryPage.userForm.takeElementScreenshotIfWebkit(membershipInquiryPage.userForm.iframeElement);
});

Then(/^The error message "(.*)" is displayed in the Membership Inquiry user form$/, async ({ membershipInquiryPage }, expectedErrorMessage: string) => {
  const actualErrorMessage = await membershipInquiryPage.userForm.getErrorMessage();
  expect(actualErrorMessage).toContain(expectedErrorMessage);
});

When(/^The user enters "(.*)" in the first name field in the Membership Inquiry$/, async ({ membershipInquiryPage }, firstName: string) => {
  await membershipInquiryPage.userForm.type(membershipInquiryPage.userForm.firstName, firstName);
});

When(/^The user enters "(.*)" in the last name field in the Membership Inquiry$/, async ({ membershipInquiryPage }, lastName: string) => {
  await membershipInquiryPage.userForm.type(membershipInquiryPage.userForm.lastName, lastName);
});

When(/^The user enters "(.*)" in the email field in the Membership Inquiry$/, async ({ membershipInquiryPage }, email: string) => {
  await membershipInquiryPage.userForm.overrideLocationAndDisableCaptcha();
  await membershipInquiryPage.userForm.type(membershipInquiryPage.userForm.email, email);
});

Then(/^The error message "(.*)" is displayed for the email field in the Membership Inquiry$/, async ({ membershipInquiryPage }, expectedErrorMessage: string) => {
  const isDisplayed = await membershipInquiryPage.userForm.isErrorMessageDisplayed("email", expectedErrorMessage);
  expect(isDisplayed).toBe(true);
  await membershipInquiryPage.userForm.takeElementScreenshotIfWebkit(membershipInquiryPage.userForm.iframeElement);
});

When(/^The user enters "(.*)" in the phone number field in the Membership Inquiry$/, async ({ membershipInquiryPage }, phoneNumber: string) => {
  await membershipInquiryPage.userForm.overrideLocationAndDisableCaptcha();
  await membershipInquiryPage.userForm.type(membershipInquiryPage.userForm.phone, phoneNumber);
});

Then(/^The error message "(.*)" is displayed for the phone number field in the Membership Inquiry$/, async ({ membershipInquiryPage }, expectedErrorMessage: string) => {
  const isDisplayed = await membershipInquiryPage.userForm.isErrorMessageDisplayed("phoneNum", expectedErrorMessage);
  expect(isDisplayed).toBe(true);
  await membershipInquiryPage.userForm.takeElementScreenshotIfWebkit(membershipInquiryPage.userForm.iframeElement);
});

When(/^The user enters more than 30 characters in the "(.*)" field in the Membership Inquiry$/, async ({ membershipInquiryPage }, fieldName: string) => {
  switch (fieldName.toLowerCase()) {
    case 'first name':
      await membershipInquiryPage.userForm.type(membershipInquiryPage.userForm.firstName, helpers.generateRandomString(31));
      break;
    case 'last name':
      await membershipInquiryPage.userForm.type(membershipInquiryPage.userForm.lastName, helpers.generateRandomString(31));
      break;
    default:
      throw new Error(`Unhandled field name "${fieldName}" in step definition`);
  }
});

Then(/^The error message "(.*)" is displayed for the first name and last name fields in the Membership Inquiry$/, async ({ membershipInquiryPage }, expectedErrorMessage: string) => {
  const fields = ['firstName', 'lastName'];
  for (const field of fields) {
    const isDisplayed = await membershipInquiryPage.userForm.isErrorMessageDisplayed(field, expectedErrorMessage);
    expect(isDisplayed).toBe(true);
  }
  await membershipInquiryPage.userForm.takeElementScreenshotIfWebkit(membershipInquiryPage.userForm.iframeElement);
});

When(/^The user fills the form with valid data in the Membership Inquiry$/, async ({ membershipInquiryPage }) => {
  await membershipInquiryPage.userForm.overrideLocationAndDisableCaptcha();

  const formData = {
    firstName: helpers.generateRandomString(6),
    lastName: helpers.generateRandomString(6),
    email: 'test@example.com',
    phone: '+16515551234',
    zipCode: '12345'
  };

  await membershipInquiryPage.userForm.fillAndSubmitForm(formData, false);
});

When(/^The user refreshes the page in the Membership Inquiry$/, async ({ page }) => {
  await page.reload();
});

Then(/^The form fields are reset to their initial state in the Membership Inquiry$/, async ({ membershipInquiryPage }) => {
  await expect(membershipInquiryPage.userForm.firstName).toHaveValue('');
  await expect(membershipInquiryPage.userForm.lastName).toHaveValue('');
  await expect(membershipInquiryPage.userForm.email).toHaveValue('');
  await expect(membershipInquiryPage.userForm.phone).toHaveValue('+1');
});

Then(/^The privacy notice is displayed for the "(.*)" region user in the Membership Inquiry$/, async ({ membershipInquiryPage }, location: string) => {
  const isWebkit = membershipInquiryPage.userForm.getBrowserName() === 'webkit';

  switch (location.toLowerCase()) {
    case 'california':
      await (isWebkit
        ? membershipInquiryPage.userForm.scrollIntoViewIfWebkit(membershipInquiryPage.userForm.iframeElement, membershipInquiryPage.userForm.californiaResidentNotice)
        : membershipInquiryPage.userForm.scrollIntoView(membershipInquiryPage.userForm.californiaResidentNotice));
      await expect(membershipInquiryPage.userForm.californiaResidentNotice).toBeVisible();
      break;
    case 'washington':
      await (isWebkit
        ? membershipInquiryPage.userForm.scrollIntoViewIfWebkit(membershipInquiryPage.userForm.iframeElement, membershipInquiryPage.userForm.washingtonEmailConsent)
        : membershipInquiryPage.userForm.scrollIntoView(membershipInquiryPage.userForm.washingtonEmailConsent));
      await expect(membershipInquiryPage.userForm.washingtonEmailConsent).toBeVisible();
      await expect(membershipInquiryPage.userForm.washingtonTextConsent).toBeVisible();
      const actualWashingtonEmailConsent = await membershipInquiryPage.userForm.getText(membershipInquiryPage.userForm.washingtonEmailConsent);
      expect(actualWashingtonEmailConsent).toBe(messages.washingtonEmailConsent);
      const actualWashingtonTextConsent = await membershipInquiryPage.userForm.getText(membershipInquiryPage.userForm.washingtonTextConsent);
      expect(actualWashingtonTextConsent).toBe(messages.washingtonTextConsent);
      await expect(membershipInquiryPage.userForm.washingtonTextConsentCheckbox).toBeChecked();
      await expect(membershipInquiryPage.userForm.washingtonEmailConsentCheckbox).toBeChecked();
      break;
    case 'other states':
      await (isWebkit
        ? membershipInquiryPage.userForm.scrollIntoViewIfWebkit(membershipInquiryPage.userForm.iframeElement, membershipInquiryPage.userForm.privacyNotice)
        : membershipInquiryPage.userForm.scrollIntoView(membershipInquiryPage.userForm.privacyNotice));
      await expect(membershipInquiryPage.userForm.privacyNotice).toBeVisible();
      const actualPrivacyNotice = await membershipInquiryPage.userForm.getText(membershipInquiryPage.userForm.privacyNotice);
      expect(actualPrivacyNotice).toBe(messages.privacyNotice);
      await expect(membershipInquiryPage.userForm.washingtonEmailConsent).not.toBeVisible();
      await expect(membershipInquiryPage.userForm.washingtonTextConsent).not.toBeVisible();
      await expect(membershipInquiryPage.userForm.californiaResidentNotice).not.toBeVisible();
      break;
    default:
      throw new Error(`Unhandled location "${location}" in step definition`);
  }
});

When(/^The user clicks the "(.*)" link in the Membership Inquiry$/, async ({ context, membershipInquiryPage, scenarioContext }, linkName: string) => {
  let locator;

  switch (linkName.toLowerCase()) {
    case 'terms & conditions':
      locator = membershipInquiryPage.userForm.termsAndConditionsLink;
      await membershipInquiryPage.userForm.waitForVisible(locator);
      await membershipInquiryPage.userForm.scrollIntoViewIfWebkit(membershipInquiryPage.userForm.iframeElement, locator);
      break;
    case 'privacy notice':
      locator = membershipInquiryPage.userForm.privacyNoticeLink;
      await membershipInquiryPage.userForm.waitForVisible(locator);
      await membershipInquiryPage.userForm.scrollIntoViewIfWebkit(membershipInquiryPage.userForm.iframeElement, locator);
      break;
    case 'text messaging terms':
      locator = membershipInquiryPage.userForm.textMessagingTermsLink;
      await membershipInquiryPage.userForm.waitForVisible(locator);
      await membershipInquiryPage.userForm.scrollIntoViewIfWebkit(membershipInquiryPage.userForm.iframeElement, locator);
      break;
    case 'california residents notice':
      locator = membershipInquiryPage.userForm.californiaResidentNotice;
      await membershipInquiryPage.userForm.waitForVisible(locator);
      await membershipInquiryPage.userForm.scrollIntoViewIfWebkit(membershipInquiryPage.userForm.iframeElement, locator);
      break;
    default:
      throw new Error(`Unhandled page: "${linkName}" in step definition`);
  }

  await membershipInquiryPage.userForm.waitForVisible(locator, TIMEOUTS.SHORT);
  const [newPage] = await Promise.all([
    context.waitForEvent('page'),
    locator.click(),
  ]);
  await newPage.waitForLoadState();
  scenarioContext.newTab = newPage;
});

Then(/^The link is opened in a new tab and the page is scrolled to the California Residents section in the Membership Inquiry$/, async ({ scenarioContext }) => {
  const membershipInquiryCaliforniaNoticeTab = new MembershipInquiryPage(scenarioContext.newTab!);
  await scenarioContext.newTab!.waitForTimeout(TIMEOUTS.SHORT);
  await expect(membershipInquiryCaliforniaNoticeTab.userForm.californiaResidentsSection,
    'Expected "California Residents" section to be in viewport after opening link')
    .toBeInViewport();
  const newTabUrl = scenarioContext.newTab!.url();
  expect(helpers.isCorrectEnvironmentUrl(newTabUrl)).toBeTruthy();
});

Then(/^The link is opened in a new tab in the Membership Inquiry$/, async ({ context, scenarioContext }) => {
  const pages = context.pages();
  expect(pages.length).toBe(2);
  const newTabUrl = scenarioContext.newTab!.url();
  expect(helpers.isCorrectEnvironmentUrl(newTabUrl)).toBeTruthy();
});

When(/^The user enters "(.*)" in the zip code field in the Membership Inquiry$/, async ({ membershipInquiryPage }, zipCode: string) => {
  await membershipInquiryPage.userForm.overrideLocationAndDisableCaptcha();
  await membershipInquiryPage.userForm.type(membershipInquiryPage.userForm.zipCode, zipCode);
});

Then(/^The error message "(.*)" is displayed for the zip code field in the Membership Inquiry$/, async ({ membershipInquiryPage }, expectedErrorMessage: string) => {
  const isDisplayed = await membershipInquiryPage.userForm.isErrorMessageDisplayed("zipCode", expectedErrorMessage);
  expect(isDisplayed).toBe(true);
  await membershipInquiryPage.userForm.takeElementScreenshotIfWebkit(membershipInquiryPage.userForm.iframeElement);
});

When(/^The user leaves the date selection empty in the Membership Inquiry schedule picker$/, async ({ membershipInquiryPage, scenarioContext }) => {
  if (!scenarioContext.pageName) {
    throw new Error('Page name value not stored from previous step');
  }
  await membershipInquiryPage.bookATour.clickScheduleButton(scenarioContext.pageName.toLowerCase());
});

Then(/^The error message "(.*)" is displayed for the date selection field in the Membership Inquiry$/, async ({ membershipInquiryPage }, expectedErrorMessage: string) => {
  await membershipInquiryPage.bookATour.waitForVisible(membershipInquiryPage.bookATour.dateRequiredFieldMessage);
  const actualErrorMessage = await membershipInquiryPage.bookATour.getText(membershipInquiryPage.bookATour.dateRequiredFieldMessage);
  expect(actualErrorMessage).toContain(expectedErrorMessage);
});

When(/^The user selects the date in the Membership Inquiry schedule picker$/, async ({ membershipInquiryPage }) => {
  await membershipInquiryPage.bookATour.waitForVisible(membershipInquiryPage.bookATour.datePicker.first(), TIMEOUTS.LONG);
  const availableDates = await membershipInquiryPage.bookATour.getAllAvailableDates();
  if (!availableDates.length) throw new Error('No available dates found');
  const randomDate = helpers.getRandomElement(availableDates);
  await membershipInquiryPage.bookATour.selectDate(randomDate);
});

When(/^The user leaves the time selection empty in the Membership Inquiry schedule picker$/, async ({ membershipInquiryPage, scenarioContext }) => {
  if (!scenarioContext.pageName) {
    throw new Error('Page name value not stored from previous step');
  }
  await membershipInquiryPage.bookATour.clickScheduleButton(scenarioContext.pageName.toLowerCase());
});

Then(/^The error message "(.*)" is displayed for the time selection field in the Membership Inquiry$/, async ({ membershipInquiryPage }, expectedErrorMessage: string) => {
  await membershipInquiryPage.bookATour.waitForVisible(membershipInquiryPage.bookATour.timeRequiredFieldMessage);
  const actualErrorMessage = await membershipInquiryPage.bookATour.getText(membershipInquiryPage.bookATour.timeRequiredFieldMessage);
  expect(actualErrorMessage).toContain(expectedErrorMessage);
});

Then(/^The time slot message "(.*)" is displayed in the Membership Inquiry schedule picker$/, async ({ membershipInquiryPage }, expectedMessage: string) => {
  await membershipInquiryPage.bookATour.waitForVisible(membershipInquiryPage.bookATour.timeSlotMessage, TIMEOUTS.LONG);
  await membershipInquiryPage.bookATour.scrollIntoView(membershipInquiryPage.bookATour.timeSlotMessage);
  const actualMessage = await membershipInquiryPage.bookATour.getText(membershipInquiryPage.bookATour.timeSlotMessage);
  expect(actualMessage).toContain(expectedMessage);
});

When(/^The user submits the Membership Inquiry form with valid data$/, async ({ page, membershipInquiryPage, scenarioContext }) => {
  await membershipInquiryPage.userForm.waitForVisible(membershipInquiryPage.userForm.gymAddressLine1, TIMEOUTS.SHORT);
  const actualGymAddressLine1 = await membershipInquiryPage.userForm.getText(membershipInquiryPage.userForm.gymAddressLine1);
  const actualGymAddressLine2 = await membershipInquiryPage.userForm.getText(membershipInquiryPage.userForm.gymAddressLine2);

  if (!scenarioContext.expectedGymAddress || !scenarioContext.pageName) {
    throw new Error('Expected gym address  and page name was not set by previous step');
  }
  expect(actualGymAddressLine1).toBe(scenarioContext.expectedGymAddress.address1);
  const expectedAddressLine2 = `${scenarioContext.expectedGymAddress.city}, ${scenarioContext.expectedGymAddress.state} ${scenarioContext.expectedGymAddress.postal_code}`;
  expect(actualGymAddressLine2).toBe(expectedAddressLine2);

  await membershipInquiryPage.userForm.overrideLocationAndDisableCaptcha();
  const clubId = await membershipInquiryPage.bookATour.getClubIdFromCurrentUrl(page);
  scenarioContext.selectedGymName = await membershipInquiryPage.userForm.getText(membershipInquiryPage.userForm.selectedGymName);

  const {
    statusCodePromise: schedulingAvailabilitiesStatusCodePromise,
    requestHeadersPromise: schedulingAvailabilitiesRequestHeadersPromise
  } = NetworkUtils.waitForStatusCodeAndHeaders(page, API_PATHS.SCHEDULING_AVAILABILITIES_REQUEST(clubId));

  const {
    statusCodePromise: prospectStatusCodePromise,
    responseBodyPromise: prospectResponsePromise,
    requestHeadersPromise: prospectRequestHeadersPromise
  } = NetworkUtils.waitForStatusCodeHeadersAndBody<ProspectResponse>(page, API_PATHS.PROSPECTS_REQUEST);

  const gtmEventFiredPromise = NetworkUtils.isGTMEventFired(page, GTM_EVENT.FORM_SUCCESS);

  const isBookATourVariantFiredPromise = NetworkUtils.isBookATourVariantFired(page, scenarioContext.pageName, TIMEOUTS.LONG);

  const prospectRequestBodyPromise = NetworkUtils.getRequestBody<ProspectRequest>(
    page,
    API_PATHS.PROSPECTS_REQUEST,
    TIMEOUTS.LONG
  );

  const formData = {
    firstName: helpers.generateRandomString(6),
    lastName: helpers.generateRandomString(6),
    email: 'test@example.com',
    phone: '+16515551234',
    zipCode: '55125'
  };

  await membershipInquiryPage.userForm.fillAndSubmitForm(formData);

  const [
    prospectStatusCode,
    prospectResponseBody,
    prospectRequestHeaders,
    isFormSuccessFired,
    schedulingAvailabilitiesStatusCode,
    schedulingAvailabilitiesRequestHeaders,
    isBookATourVariantFired,
    prospectRequestBody
  ] = await Promise.all([
    prospectStatusCodePromise,
    prospectResponsePromise,
    prospectRequestHeadersPromise,
    gtmEventFiredPromise,
    schedulingAvailabilitiesStatusCodePromise,
    schedulingAvailabilitiesRequestHeadersPromise,
    isBookATourVariantFiredPromise,
    prospectRequestBodyPromise
  ]);

  const expectedWorkFlowName = helpers.getWorkFlowName(scenarioContext.pageName);
  const expectedLeadSourceCodes = helpers.getLeadSourceCode(scenarioContext.pageName);

  expect(prospectStatusCode).toBe(201);
  expect(prospectRequestHeaders['referer']).toContain(NetworkUtils.getRefererDomain());
  expect(prospectResponseBody.prospect.externalSystemId.id).not.toBeNull();
  expect(prospectResponseBody.prospect.firstName).toBe(formData.firstName);
  expect(prospectResponseBody.prospect.lastName).toBe(formData.lastName);
  expect(prospectResponseBody.prospect.email).toBe(formData.email);
  expect(prospectResponseBody.prospect.mobilePhone).toBe(formData.phone);
  expect(isFormSuccessFired).toBeTruthy();
  expect(isBookATourVariantFired).toBeTruthy();
  expect(schedulingAvailabilitiesStatusCode).toBe(200);
  expect(schedulingAvailabilitiesRequestHeaders['referer']).toContain(NetworkUtils.getRefererDomain());
  expect(prospectRequestBody.workflowName).toBe(expectedWorkFlowName);
  expect(expectedLeadSourceCodes).toContain(prospectRequestBody.prospectData.originSource);
});

When(/^The user selects a date and time in the Membership Inquiry schedule picker$/, async ({ page, membershipInquiryPage, scenarioContext }) => {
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

    await membershipInquiryPage.bookATour.waitForVisible(membershipInquiryPage.bookATour.datePicker.first(), TIMEOUTS.MEDIUM);

    //Random Date Selection
    const availableDates = await membershipInquiryPage.bookATour.getAllAvailableDates();
    if (!availableDates.length) throw new Error('No available dates found');
    const randomDate = helpers.getRandomElement(availableDates);
    await membershipInquiryPage.bookATour.selectDate(randomDate);

    //Random Time Selection
    const availableTimes = await membershipInquiryPage.bookATour.getAllAvailableTimes();
    if (!availableTimes.length) throw new Error('No available times found');
    const randomTime = helpers.getRandomElement(availableTimes);
    await membershipInquiryPage.bookATour.selectTime(randomTime);

    scenarioContext.scheduledDate = await membershipInquiryPage.bookATour.getText(randomDate);
    scenarioContext.scheduledTime = await membershipInquiryPage.bookATour.getText(randomTime);

    if (!scenarioContext.pageName) {
      throw new Error('Page name value not stored from previous step');
    }

    const referralCodePromise = NetworkUtils.getReferralCode(page);
    await membershipInquiryPage.bookATour.clickScheduleButton(
      scenarioContext.pageName.toLowerCase()
    );

    const [confirmAppointmentStatusCode, confirmAppointmentRequestHeaders, isTourAppointmentScheduledFired, referralCode] = await Promise.all([
      confirmAppointmentStatusCodePromise,
      confirmAppointmentRequestHeadersPromise,
      gtmEventFiredPromise,
      referralCodePromise
    ]);

    const slotErrorVisible = await membershipInquiryPage.bookATour.isErrorMessageVisible(messages.slotConflictMessage);

    if (!slotErrorVisible && confirmAppointmentStatusCode === 200) {
      scenarioContext.referralCode = referralCode;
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

Then(/^The Membership Inquiry booking confirmation message and appointment details is displayed$/, async ({ membershipInquiryPage, scenarioContext }) => {
  await membershipInquiryPage.bookATour.waitForVisible(membershipInquiryPage.bookATour.seeYouSoonLabel, TIMEOUTS.MEDIUM);

  if (!scenarioContext.selectedGymName || !scenarioContext.scheduledDate || !scenarioContext.scheduledTime || !scenarioContext.pageName) {
    throw new Error('Booking details (gym name, date, or time) and page name failed to be captured in previous steps');
  }

  const actualBookingMessage = await membershipInquiryPage.bookATour.getText(membershipInquiryPage.bookATour.bookingConfirmationMessage);
  const expectedBookingMessage = helpers.getBookingConfirmationMessage(scenarioContext.pageName);
  expect(actualBookingMessage).toBe(expectedBookingMessage);

  const actualBookedGymName = await membershipInquiryPage.bookATour.getText(membershipInquiryPage.bookATour.bookedGymName);
  expect(actualBookedGymName).toBe(scenarioContext.selectedGymName);

  const expectedAppointmentDetails = helpers.formatAppointmentDetails(scenarioContext.scheduledDate, scenarioContext.scheduledTime);
  const actualAppointmentDetails = await membershipInquiryPage.bookATour.getText(membershipInquiryPage.bookATour.appointmentDetails);
  expect(actualAppointmentDetails).toBe(expectedAppointmentDetails);
});

Then(/^The Add to Calendar button is visible in the Membership Inquiry confirmation screen$/, async ({ membershipInquiryPage }) => {
  await expect(membershipInquiryPage.bookATour.addToCalendarBtn).toBeVisible();
  await membershipInquiryPage.bookATour.addToCalendarBtn.click();
  await expect(membershipInquiryPage.bookATour.addToCalendarAppleBtn).toBeVisible();
  await expect(membershipInquiryPage.bookATour.addToCalendarGoogleBtn).toBeVisible();
  await expect(membershipInquiryPage.bookATour.addToCalendarOutlookBtn).toBeVisible();
});

Then(/^Clicking Google option in the Membership Inquiry confirmation screen opens the calendar in new tab$/, async ({ context, membershipInquiryPage }) => {
  const [newPage] = await Promise.all([
    context.waitForEvent('page'),
    membershipInquiryPage.bookATour.addToCalendarGoogleBtn.click(),
  ]);
  await newPage.waitForLoadState('domcontentloaded');
  const pages = context.pages();
  expect(pages.length).toBe(2);
});

Then(/^Invite a friend section is displayed in the Membership Inquiry confirmation screen$/, async ({ membershipInquiryPage }) => {
  await expect(membershipInquiryPage.bookATour.inviteAFriendSection).toBeVisible();
});

When(/^The user clicks the Membership Inquiry button$/, async ({ membershipInquiryPage }) => {
  await membershipInquiryPage.localGym.clickMembershipInquiry();
});

Then(/^The user should be redirected to the Membership Inquiry form for that gym$/, async ({ page, membershipInquiryPage }) => {
  await membershipInquiryPage.userForm.iframeElement.waitFor({ state: 'attached', timeout: TIMEOUTS.MEDIUM });
  await membershipInquiryPage.userForm.scrollIntoView(membershipInquiryPage.userForm.iframeElement);
  await expect(membershipInquiryPage.userForm.firstName).toBeVisible();
  const currentUrl = page.url();
  expect(currentUrl).toContain('/membership-inquiry');
});

Then(/^The Send Trial Pass button is displayed in the Membership Inquiry confirmation screen$/, async ({ membershipInquiryPage }) => {
  await expect(membershipInquiryPage.bookATour.sendTrialPassBtn).toBeEnabled();
  await membershipInquiryPage.bookATour.clickSendTrialPass();
});

Then(/^A trial pass URL should be generated by the system$/, async ({ scenarioContext }) => {
  if (!scenarioContext.referralCode) {
    throw new Error("Referral Code is not captured in previous step");
  }
  expect(scenarioContext.referralCode).toBeTruthy();
});

Then(/^The user should be able to open the trial pass URL$/, async ({ context, scenarioContext }) => {
  if (!scenarioContext.referralCode) {
    throw new Error("Referral Code is not captured in previous step");
  }
  const referralUrl = environmentManager.get('BASE_URL') + '/invite/?h=' + scenarioContext.referralCode;
  const newPage = await context.newPage();
  await newPage.goto(referralUrl);
  await newPage.waitForTimeout(TIMEOUTS.SHORT);
});