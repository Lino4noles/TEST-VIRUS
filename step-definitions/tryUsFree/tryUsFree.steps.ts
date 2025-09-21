import { createBdd } from 'playwright-bdd';
import { test, expect } from '@fixtures/base.fixture';
import { Helpers } from '@utils/helpers';
import { API_PATHS, TIMEOUTS, GTM_EVENT } from '@utils/constants';
import messages from '@resources/en-us.json';
import { NetworkUtils } from '@utils/network-utils';
import { ProspectRequest, ProspectResponse, SearchLocationsResponse } from '@type/api-types';
import { TryUsFreePage } from '@pages/modules/TryUsFreePage';

const { Given, When, Then, } = createBdd(test, { tags: '@TryUsFree or @TryUsFreeAppleFitnessFreeTrial or @TryUsFreeAppleFitnessPlusSubscriber' });

When(/^The user searches an invalid location "(.*)" in the location search$/, async ({ tryUsFreePage }, location: string) => {
  await tryUsFreePage.locationSearch.searchLocation(location);
});

Then(/^The error message "(.*)" is displayed in the location search$/, async ({ tryUsFreePage }, expectedErrorMessage: string) => {
  const actualErrorMessage = await tryUsFreePage.locationSearch.getErrorMessage();
  expect(actualErrorMessage).toContain(expectedErrorMessage);
});

When(/^The user searches for a location "(.*)" with no nearby gyms$/, async ({ tryUsFreePage }, location: string) => {
  await tryUsFreePage.locationSearch.searchLocation(location);
});

When(/^The user attempts to search for the location "(.*)" and the server fails to respond$/, async ({ tryUsFreePage }, location: string) => {
  await tryUsFreePage.locationSearch.searchLocation(location);
});

Then(/^The message "(.*)" is displayed$/, async ({ tryUsFreePage }, expectedMessage: string) => {
  await expect(tryUsFreePage.locationSearch.noLocationsFoundIcon).toBeVisible();
  const actualMessage = await tryUsFreePage.locationSearch.getNoNearbyGymFoundMessage();
  expect(actualMessage).toContain(expectedMessage);
});

When(/^The user searches for the location "(.*)" in the location search$/, async ({ page, tryUsFreePage, scenarioContext }, location: string) => {
  const {
    statusCodePromise: searchLocationsStatusCodePromise,
    responseBodyPromise: searchLocationsResponsePromise,
    requestHeadersPromise: searchLocationsRequestHeadersPromise
  } = NetworkUtils.waitForStatusCodeHeadersAndBody<SearchLocationsResponse>(page, API_PATHS.SEARCH_LOCATIONS_REQUEST);

  await tryUsFreePage.locationSearch.searchLocation(location);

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

Then(/^The system displays gym results sorted by distance$/, async ({ tryUsFreePage }) => {
  const distances = await tryUsFreePage.locationSearch.getAllGymDistanceValues();
  const sortedDistances = [...distances].sort((a, b) => a - b);
  expect(distances).toEqual(sortedDistances);
});

Then(/^Only (\d+) results are shown in the gym search results$/, async ({ tryUsFreePage }, expectedGymCount: number) => {
  const actualGymCount = await tryUsFreePage.locationSearch.getNearbyGymsCount();
  expect(actualGymCount).toBe(expectedGymCount);
});

Then(/^The gym search results for location "(.*)" are displayed$/, async ({ tryUsFreePage }, location: string) => {
  const addresses: string[] = await tryUsFreePage.locationSearch.getAllGymAddresses();
  const isLocationFound = addresses.some(addr => addr.includes(location.trim()));
  expect(isLocationFound).toBe(true);
});

Then(/^The gym search results for postal code "(.*)" are displayed$/, async ({ tryUsFreePage }, postalCode: string) => {
  const addresses: string[] = await tryUsFreePage.locationSearch.getAllGymAddresses();
  const isPostalCodeFound = addresses.some(addr => addr.includes(postalCode.trim()));
  expect(isPostalCodeFound).toBe(true);
});

When(/^The user searches for the location with postal code "(.*)" in the location search$/, async ({ tryUsFreePage }, postalCode: string) => {
  await tryUsFreePage.locationSearch.searchLocation(postalCode);
});

Given(/^The user selects the gym "(.*)" from the gym search results$/, async ({ page, tryUsFreePage, scenarioContext }, gymName: string) => {
  if (!scenarioContext.searchLocationsResponseBody || !scenarioContext.pageName) {
    throw new Error('searchLocationsResponseBody or page name failed to be captured in previous step');
  }
  scenarioContext.expectedGymAddress = Helpers.getGymAddressByName(scenarioContext.searchLocationsResponseBody, gymName);

  if (scenarioContext.pageName === 'try us free') {
    const {
      statusCodePromise: clubsStatusCodePromise,
      requestHeadersPromise: clubsRequestHeadersPromise
    } = NetworkUtils.waitForStatusCodeAndHeaders(
      page,
      API_PATHS.CLUB_PROFILE_REQUEST
    );

    await tryUsFreePage.locationSearch.clickButtonInSearchResult(gymName, "SELECT GYM");

    const [clubsStatusCode, clubsRequestHeaders] =
      await Promise.all([clubsStatusCodePromise, clubsRequestHeadersPromise]);

    expect(clubsStatusCode).toBe(200);
    expect(clubsRequestHeaders['referer']).toContain(NetworkUtils.getRefererDomain());
  }
  else {
    await tryUsFreePage.locationSearch.clickButtonInSearchResult(gymName, "SELECT GYM");
  }
});

When(/^The user clicks on the "Why This Matters" link$/, async ({ tryUsFreePage }) => {
  await tryUsFreePage.userForm.clickWhyThisMattersLink();
});

Then(/^The Local Residence Modal is displayed$/, async ({ tryUsFreePage }) => {
  const displayed = await tryUsFreePage.userForm.isDisplayed(tryUsFreePage.userForm.iUnderstandButton);
  expect(displayed).toBe(true);
});

When(/^The user clicks on the "(.*)" button in the Local Residence Modal$/, async ({ tryUsFreePage }, button: string) => {
  switch (button) {
    case 'I UNDERSTAND':
      await tryUsFreePage.userForm.closeLocalResidentModal(button);
      break;
    case 'CROSS':
      await tryUsFreePage.userForm.closeLocalResidentModal(button);
      break;
    default:
      throw new Error(`Unhandled button "${button}" in step definition`);
  }
});

Then(/^The Local Residence Modal is closed$/, async ({ tryUsFreePage }) => {
  const displayed = await tryUsFreePage.userForm.isDisplayed(tryUsFreePage.userForm.iUnderstandButton);
  expect(displayed).toBe(false);
});

Then(/^The error message "(.*)" is displayed for all input fields$/, async ({ tryUsFreePage }, expectedErrorMessage: string) => {
  const fields = ['firstName', 'lastName', 'email', 'phoneNum', 'zipCode', 'isLocalResident'];
  for (const field of fields) {
    const isDisplayed = await tryUsFreePage.userForm.isErrorMessageDisplayed(field, expectedErrorMessage);
    expect(isDisplayed).toBe(true);
  }
  await tryUsFreePage.userForm.takeElementScreenshotIfWebkit(tryUsFreePage.userForm.iframeElement);
});

Then(/^The error message "(.*)" is displayed in the user form$/, async ({ tryUsFreePage }, expectedErrorMessage: string) => {
  const actualErrorMessage = await tryUsFreePage.userForm.getErrorMessage();
  expect(actualErrorMessage).toContain(expectedErrorMessage);
});

When(/^The user submits the form( with empty fields)?$/, async ({ tryUsFreePage }) => {
  await tryUsFreePage.userForm.clickSubmitButton();
});

When(/^The user enters "(.*)" in the first name field$/, async ({ tryUsFreePage }, firstName: string) => {
  await tryUsFreePage.userForm.type(tryUsFreePage.userForm.firstName, firstName);
});

When(/^The user enters "(.*)" in the last name field$/, async ({ tryUsFreePage }, lastName: string) => {
  await tryUsFreePage.userForm.type(tryUsFreePage.userForm.lastName, lastName);
});

Then(/^The error message "(.*)" is displayed for the first name and last name fields$/, async ({ tryUsFreePage }, expectedErrorMessage: string) => {
  const fields = ['firstName', 'lastName'];
  for (const field of fields) {
    const isDisplayed = await tryUsFreePage.userForm.isErrorMessageDisplayed(field, expectedErrorMessage);
    expect(isDisplayed).toBe(true);
  }
  await tryUsFreePage.userForm.takeElementScreenshotIfWebkit(tryUsFreePage.userForm.iframeElement);
});

When(/^The local resident checkbox is unchecked$/, async ({ tryUsFreePage }) => {
  await tryUsFreePage.userForm.uncheckLocalResidentCheckbox();
});

When(/^The user enters "(.*)" in the email field$/, async ({ tryUsFreePage }, email: string) => {
  await tryUsFreePage.userForm.overrideLocationAndDisableCaptcha();
  await tryUsFreePage.userForm.type(tryUsFreePage.userForm.email, email);
});

Then(/^The error message "(.*)" is displayed for the email field$/, async ({ tryUsFreePage }, expectedErrorMessage: string) => {
  const isDisplayed = await tryUsFreePage.userForm.isErrorMessageDisplayed("email", expectedErrorMessage);
  expect(isDisplayed).toBe(true);
  await tryUsFreePage.userForm.takeElementScreenshotIfWebkit(tryUsFreePage.userForm.iframeElement);
});

When(/^The user enters "(.*)" in the phone number field$/, async ({ tryUsFreePage }, phoneNumber: string) => {
  await tryUsFreePage.userForm.overrideLocationAndDisableCaptcha();
  await tryUsFreePage.userForm.type(tryUsFreePage.userForm.phone, phoneNumber);
});

Then(/^The error message "(.*)" is displayed for the phone number field$/, async ({ tryUsFreePage }, expectedErrorMessage: string) => {
  const isDisplayed = await tryUsFreePage.userForm.isErrorMessageDisplayed("phoneNum", expectedErrorMessage);
  expect(isDisplayed).toBe(true);
  await tryUsFreePage.userForm.takeElementScreenshotIfWebkit(tryUsFreePage.userForm.iframeElement);
});

When(/^The user enters "(.*)" in the zip code field$/, async ({ tryUsFreePage }, zipCode: string) => {
  await tryUsFreePage.userForm.overrideLocationAndDisableCaptcha();
  await tryUsFreePage.userForm.type(tryUsFreePage.userForm.zipCode, zipCode);
});

Then(/^The error message "(.*)" is displayed for the zip code field$/, async ({ tryUsFreePage }, expectedErrorMessage: string) => {
  const isDisplayed = await tryUsFreePage.userForm.isErrorMessageDisplayed("zipCode", expectedErrorMessage);
  expect(isDisplayed).toBe(true);
  await tryUsFreePage.userForm.takeElementScreenshotIfWebkit(tryUsFreePage.userForm.iframeElement);
});

When(/^The user enters more than 30 characters in the "(.*)" field$/, async ({ tryUsFreePage }, fieldName: string) => {
  switch (fieldName.toLowerCase()) {
    case 'first name':
      await tryUsFreePage.userForm.type(tryUsFreePage.userForm.firstName, Helpers.generateRandomString(31));
      break;
    case 'last name':
      await tryUsFreePage.userForm.type(tryUsFreePage.userForm.lastName, Helpers.generateRandomString(31));
      break;
    default:
      throw new Error(`Unhandled field name "${fieldName}" in step definition`);
  }
});

When(/^The user fills the form with valid data$/, async ({ tryUsFreePage }) => {
  await tryUsFreePage.userForm.overrideLocationAndDisableCaptcha();

  const formData = {
    firstName: Helpers.generateRandomString(6),
    lastName: Helpers.generateRandomString(6),
    email: 'test@example.com',
    phone: '+16515551234',
    zipCode: '55125'
  };

  await tryUsFreePage.userForm.fillAndSubmitForm(formData, false);
});

When(/^The user refreshes the page$/, async ({ page }) => {
  await page.reload();
});

Then(/^The form fields are reset to their initial state$/, async ({ tryUsFreePage }) => {
  await expect(tryUsFreePage.userForm.firstName).toHaveValue('');
  await expect(tryUsFreePage.userForm.lastName).toHaveValue('');
  await expect(tryUsFreePage.userForm.email).toHaveValue('');
  await expect(tryUsFreePage.userForm.phone).toHaveValue('+1');
  await expect(tryUsFreePage.userForm.zipCode).toHaveValue('');
  await expect(tryUsFreePage.userForm.localResidentCheckbox).toBeChecked();
});

When(/^The user leaves the date selection empty in the schedule picker$/, async ({ tryUsFreePage, scenarioContext }) => {
  if (!scenarioContext.pageName) {
    throw new Error('Page name value not stored from previous step');
  }
  await tryUsFreePage.bookATour.clickScheduleButton(scenarioContext.pageName.toLowerCase());
});

Then(/^The error message "(.*)" is displayed for the date selection field$/, async ({ tryUsFreePage }, expectedErrorMessage: string) => {
  await tryUsFreePage.bookATour.waitForVisible(tryUsFreePage.bookATour.dateRequiredFieldMessage);
  const actualErrorMessage = await tryUsFreePage.bookATour.getText(tryUsFreePage.bookATour.dateRequiredFieldMessage);
  expect(actualErrorMessage).toContain(expectedErrorMessage);
});

When(/^The user selects the date in the schedule picker$/, async ({ tryUsFreePage }) => {
  await tryUsFreePage.bookATour.waitForVisible(tryUsFreePage.bookATour.datePicker.first(), TIMEOUTS.LONG);
  const availableDates = await tryUsFreePage.bookATour.getAllAvailableDates();
  if (!availableDates.length) throw new Error('No available dates found');
  const randomDate = Helpers.getRandomElement(availableDates);
  await tryUsFreePage.bookATour.selectDate(randomDate);
});

When(/^The user leaves the time selection empty in the schedule picker$/, async ({ tryUsFreePage, scenarioContext }) => {
  if (!scenarioContext.pageName) {
    throw new Error('Page name value not stored from previous step');
  }
  await tryUsFreePage.bookATour.clickScheduleButton(scenarioContext.pageName.toLowerCase());
});

Then(/^The error message "(.*)" is displayed for the time selection field$/, async ({ tryUsFreePage }, expectedErrorMessage: string) => {
  await tryUsFreePage.bookATour.waitForVisible(tryUsFreePage.bookATour.timeRequiredFieldMessage);
  const actualErrorMessage = await tryUsFreePage.bookATour.getText(tryUsFreePage.bookATour.timeRequiredFieldMessage);
  expect(actualErrorMessage).toContain(expectedErrorMessage);
});

Then(/^The time slot message "(.*)" is displayed$/, async ({ tryUsFreePage }, expectedMessage: string) => {
  await tryUsFreePage.bookATour.waitForVisible(tryUsFreePage.bookATour.timeSlotMessage, TIMEOUTS.LONG);
  await tryUsFreePage.bookATour.scrollIntoView(tryUsFreePage.bookATour.timeSlotMessage);
  const actualMessage = await tryUsFreePage.bookATour.getText(tryUsFreePage.bookATour.timeSlotMessage);
  expect(actualMessage).toContain(expectedMessage);
});

Then(/^The privacy notice is displayed for the "(.*)" region user$/, async ({ tryUsFreePage }, location: string) => {
  const isWebkit = tryUsFreePage.userForm.getBrowserName() === 'webkit';

  switch (location.toLowerCase()) {
    case 'california':
      await (isWebkit
        ? tryUsFreePage.userForm.scrollIntoViewIfWebkit(tryUsFreePage.userForm.iframeElement, tryUsFreePage.userForm.californiaResidentNotice)
        : tryUsFreePage.userForm.scrollIntoView(tryUsFreePage.userForm.californiaResidentNotice));
      await expect(tryUsFreePage.userForm.californiaResidentNotice).toBeVisible();
      break;
    case 'washington':
      await (isWebkit
        ? tryUsFreePage.userForm.scrollIntoViewIfWebkit(tryUsFreePage.userForm.iframeElement, tryUsFreePage.userForm.washingtonEmailConsent)
        : tryUsFreePage.userForm.scrollIntoView(tryUsFreePage.userForm.washingtonEmailConsent));
      await expect(tryUsFreePage.userForm.washingtonEmailConsent).toBeVisible();
      await expect(tryUsFreePage.userForm.washingtonTextConsent).toBeVisible();
      const actualWashingtonEmailConsent = await tryUsFreePage.userForm.getText(tryUsFreePage.userForm.washingtonEmailConsent);
      expect(actualWashingtonEmailConsent).toBe(messages.washingtonEmailConsent);
      const actualWashingtonTextConsent = await tryUsFreePage.userForm.getText(tryUsFreePage.userForm.washingtonTextConsent);
      expect(actualWashingtonTextConsent).toBe(messages.washingtonTextConsent);
      await expect(tryUsFreePage.userForm.washingtonTextConsentCheckbox).toBeChecked();
      await expect(tryUsFreePage.userForm.washingtonEmailConsentCheckbox).toBeChecked();
      break;
    case 'other states':
      await (isWebkit
        ? tryUsFreePage.userForm.scrollIntoViewIfWebkit(tryUsFreePage.userForm.iframeElement, tryUsFreePage.userForm.privacyNotice)
        : tryUsFreePage.userForm.scrollIntoView(tryUsFreePage.userForm.privacyNotice));
      await expect(tryUsFreePage.userForm.privacyNotice).toBeVisible();
      const actualPrivacyNotice = await tryUsFreePage.userForm.getText(tryUsFreePage.userForm.privacyNotice);
      expect(actualPrivacyNotice).toBe(messages.privacyNotice);
      await expect(tryUsFreePage.userForm.washingtonEmailConsent).not.toBeVisible();
      await expect(tryUsFreePage.userForm.washingtonTextConsent).not.toBeVisible();
      await expect(tryUsFreePage.userForm.californiaResidentNotice).not.toBeVisible();
      break;
    default:
      throw new Error(`Unhandled location "${location}" in step definition`);
  }
});

When(/^The user submits the form with valid data$/, async ({ page, tryUsFreePage, scenarioContext }) => {
  await tryUsFreePage.userForm.waitForVisible(tryUsFreePage.userForm.gymAddressLine1, TIMEOUTS.SHORT);
  const actualGymAddressLine1 = await tryUsFreePage.userForm.getText(tryUsFreePage.userForm.gymAddressLine1);
  const actualGymAddressLine2 = await tryUsFreePage.userForm.getText(tryUsFreePage.userForm.gymAddressLine2);

  if (!scenarioContext.expectedGymAddress || !scenarioContext.pageName) {
    throw new Error('Expected gym address  and page name was not set by previous step');
  }
  expect(actualGymAddressLine1).toBe(scenarioContext.expectedGymAddress.address1);
  const expectedAddressLine2 = `${scenarioContext.expectedGymAddress.city}, ${scenarioContext.expectedGymAddress.state} ${scenarioContext.expectedGymAddress.postal_code}`;
  expect(actualGymAddressLine2).toBe(expectedAddressLine2);

  await tryUsFreePage.userForm.overrideLocationAndDisableCaptcha();
  const clubId = await tryUsFreePage.bookATour.getClubIdFromCurrentUrl(page);
  scenarioContext.selectedGymName = await tryUsFreePage.userForm.getText(tryUsFreePage.userForm.selectedGymName);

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
    firstName: Helpers.generateRandomString(6),
    lastName: Helpers.generateRandomString(6),
    email: 'test@example.com',
    phone: '+16515551234',
    zipCode: '55125'
  };

  await tryUsFreePage.userForm.fillAndSubmitForm(formData);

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

  const expectedWorkFlowName = Helpers.getWorkFlowName(scenarioContext.pageName);
  const expectedLeadSourceCodes = Helpers.getLeadSourceCode(scenarioContext.pageName);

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

When(/^The user selects a date and time in the schedule picker$/, async ({ page, tryUsFreePage, scenarioContext }) => {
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

    await tryUsFreePage.bookATour.waitForVisible(tryUsFreePage.bookATour.datePicker.first(), TIMEOUTS.MEDIUM);

    //Random Date Selection
    const availableDates = await tryUsFreePage.bookATour.getAllAvailableDates();
    if (!availableDates.length) throw new Error('No available dates found');
    const randomDate = Helpers.getRandomElement(availableDates);
    await tryUsFreePage.bookATour.selectDate(randomDate);

    //Random Time Selection
    const availableTimes = await tryUsFreePage.bookATour.getAllAvailableTimes();
    if (!availableTimes.length) throw new Error('No available times found');
    const randomTime = Helpers.getRandomElement(availableTimes);
    await tryUsFreePage.bookATour.selectTime(randomTime);

    scenarioContext.scheduledDate = await tryUsFreePage.bookATour.getText(randomDate);
    scenarioContext.scheduledTime = await tryUsFreePage.bookATour.getText(randomTime);

    if (!scenarioContext.pageName) {
      throw new Error('Page name value not stored from previous step');
    }

    await tryUsFreePage.bookATour.clickScheduleButton(
      scenarioContext.pageName.toLowerCase()
    );

    const [confirmAppointmentStatusCode, confirmAppointmentRequestHeaders, isTourAppointmentScheduledFired] = await Promise.all([
      confirmAppointmentStatusCodePromise,
      confirmAppointmentRequestHeadersPromise,
      gtmEventFiredPromise
    ]);

    const slotErrorVisible = await tryUsFreePage.bookATour.isErrorMessageVisible(messages.slotConflictMessage);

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


Then(/^The booking confirmation message and appointment details is displayed$/, async ({ tryUsFreePage, scenarioContext }) => {
  await tryUsFreePage.bookATour.waitForVisible(tryUsFreePage.bookATour.seeYouSoonLabel, TIMEOUTS.MEDIUM);

  if (!scenarioContext.selectedGymName || !scenarioContext.scheduledDate || !scenarioContext.scheduledTime || !scenarioContext.pageName) {
    throw new Error('Booking details (gym name, date, or time) and page name failed to be captured in previous steps');
  }

  const actualBookingMessage = await tryUsFreePage.bookATour.getText(tryUsFreePage.bookATour.bookingConfirmationMessage);
  const expectedBookingMessage = Helpers.getBookingConfirmationMessage(scenarioContext.pageName);
  expect(actualBookingMessage).toBe(expectedBookingMessage);

  const actualBookedGymName = await tryUsFreePage.bookATour.getText(tryUsFreePage.bookATour.bookedGymName);
  expect(actualBookedGymName).toBe(scenarioContext.selectedGymName);

  const expectedAppointmentDetails = Helpers.formatAppointmentDetails(scenarioContext.scheduledDate, scenarioContext.scheduledTime);
  const actualAppointmentDetails = await tryUsFreePage.bookATour.getText(tryUsFreePage.bookATour.appointmentDetails);
  expect(actualAppointmentDetails).toBe(expectedAppointmentDetails);
});

Then(/^The Add to Calendar button is visible$/, async ({ tryUsFreePage }) => {
  await expect(tryUsFreePage.bookATour.addToCalendarBtn).toBeVisible();
  await tryUsFreePage.bookATour.addToCalendarBtn.click();
  await expect(tryUsFreePage.bookATour.addToCalendarAppleBtn).toBeVisible();
  await expect(tryUsFreePage.bookATour.addToCalendarGoogleBtn).toBeVisible();
  await expect(tryUsFreePage.bookATour.addToCalendarOutlookBtn).toBeVisible();
});

Then(/^The link is opened in a new tab and the page is scrolled to the California Residents section$/, async ({ scenarioContext }) => {
  const tryUsFreePageCaliforniaNoticeTab = new TryUsFreePage(scenarioContext.newTab!);
  await scenarioContext.newTab!.waitForTimeout(TIMEOUTS.SHORT);
  await expect(tryUsFreePageCaliforniaNoticeTab.userForm.californiaResidentsSection,
    'Expected "California Residents" section to be in viewport after opening link')
    .toBeInViewport();
  const newTabUrl = scenarioContext.newTab!.url();
  expect(Helpers.isCorrectEnvironmentUrl(newTabUrl)).toBeTruthy();
});

When(/^The user clicks the "(.*)" link$/, async ({ context, tryUsFreePage, scenarioContext }, linkName: string) => {
  let locator;

  switch (linkName.toLowerCase()) {
    case 'terms & conditions':
      locator = tryUsFreePage.userForm.termsAndConditionsLink;
      await tryUsFreePage.userForm.scrollIntoViewIfWebkit(tryUsFreePage.userForm.iframeElement, locator);
      break;
    case 'privacy notice':
      locator = tryUsFreePage.userForm.privacyNoticeLink;
      await tryUsFreePage.userForm.scrollIntoViewIfWebkit(tryUsFreePage.userForm.iframeElement, locator);
      break;
    case 'text messaging terms':
      locator = tryUsFreePage.userForm.textMessagingTermsLink;
      await tryUsFreePage.userForm.scrollIntoViewIfWebkit(tryUsFreePage.userForm.iframeElement, locator);
      break;
    case 'california residents notice':
      locator = tryUsFreePage.userForm.californiaResidentNotice;
      await tryUsFreePage.userForm.scrollIntoViewIfWebkit(tryUsFreePage.userForm.iframeElement, locator);
      break;
    default:
      throw new Error(`Unhandled page: "${linkName}" in step definition`);
  }

  await tryUsFreePage.userForm.waitForVisible(locator, TIMEOUTS.SHORT);
  const [newPage] = await Promise.all([
    context.waitForEvent('page'),
    locator.click(),
  ]);
  await newPage.waitForLoadState();
  scenarioContext.newTab = newPage;
});

Then(/^The link is opened in a new tab$/, async ({ context, scenarioContext }) => {
  const pages = context.pages();
  expect(pages.length).toBe(2);
  const newTabUrl = scenarioContext.newTab!.url();
  expect(Helpers.isCorrectEnvironmentUrl(newTabUrl)).toBeTruthy();
});

Then(/^Clicking Google option opens the calendar in new tab$/, async ({ context, tryUsFreePage }) => {
  const [newPage] = await Promise.all([
    context.waitForEvent('page'),
    tryUsFreePage.bookATour.addToCalendarGoogleBtn.click(),
  ]);
  await newPage.waitForLoadState('domcontentloaded');
  const pages = context.pages();
  expect(pages.length).toBe(2);
});

Then(/^Invite a friend section is "(.*)"$/, async ({ tryUsFreePage }, displayState: string) => {
  if (displayState === 'displayed') {
    await expect(tryUsFreePage.bookATour.inviteAFriendSection).toBeVisible();
  } else {
    await expect(tryUsFreePage.bookATour.inviteAFriendSection).not.toBeVisible();
  }
});

Then(/^The "(.*)" button is displayed in the search results for the gym "(.*)"$/, async ({ tryUsFreePage }, expectedButtonText: string, gymName: string) => {
  const buttonTexts = await tryUsFreePage.locationSearch.getGymButtonsText(gymName);
  expect(buttonTexts.length).toBe(1);
  expect(buttonTexts[0]).toBe(expectedButtonText);
});

Then(/^The QR Code "(.*)" is displayed$/, async ({ tryUsFreePage }, qrCode: string) => {
  await expect(await tryUsFreePage.bookATour.isQRDisplayed(qrCode)).toBeTruthy();
  await expect(await tryUsFreePage.bookATour.isQRTextVisible(qrCode)).toBeTruthy();

  if (qrCode === 'Activate Your Fitness+ Offer') {
    await tryUsFreePage.bookATour.takeScreenshot();
  }
});

Then(/^The button "(.*)" is displayed$/, async ({ tryUsFreePage }, button: string) => {
  await expect(await tryUsFreePage.bookATour.isButtonDisplayed(button)).toBeTruthy();
  await tryUsFreePage.bookATour.takeScreenshot();
});

When(/^The user clicks the Try Us Free button in the navbar$/, async ({ tryUsFreePage }) => {
  await tryUsFreePage.localGym.click(tryUsFreePage.localGym.tryUsFreeNavbarBtn);
});

Then(/^The user should be redirected to the Try Us Free form for that gym$/, async ({ page, tryUsFreePage }) => {
  await tryUsFreePage.userForm.iframeElement.waitFor({ state: 'attached', timeout: TIMEOUTS.MEDIUM });
  await tryUsFreePage.userForm.scrollIntoView(tryUsFreePage.userForm.iframeElement);
  await expect(tryUsFreePage.userForm.firstName).toBeVisible();
  const currentUrl = page.url();
  expect(currentUrl).toContain('/try-us-free');
});

Then(/^The "(.*)" and "(.*)" buttons displayed in the search results for the gym "(.*)"$/, async ({ tryUsFreePage }, expectedButtonOneText: string, expectedButtonTwoText: string, gymName: string) => {
  const buttonTexts = await tryUsFreePage.locationSearch.getGymButtonsText(gymName);
  expect(buttonTexts.length).toBe(2);
  expect(buttonTexts).toEqual(expect.arrayContaining([expectedButtonOneText, expectedButtonTwoText]));
});

Given(/^The user clicks the JOIN IN GYM button for the gym "(.*)"$/, async ({ tryUsFreePage, scenarioContext }, gymName: string) => {
  if (!scenarioContext.searchLocationsResponseBody) {
    throw new Error('searchLocationsResponseBody failed to be captured in previous step');
  }
  scenarioContext.expectedGymAddress = Helpers.getGymAddressByName(scenarioContext.searchLocationsResponseBody, gymName);
  await tryUsFreePage.locationSearch.clickButtonInSearchResult(gymName, "JOIN IN GYM");
});

When(/^The user clicks the JOIN ONLINE button for the gym "(.*)"$/, async ({ context, tryUsFreePage, scenarioContext }, gymName: string) => {
  const [newPage] = await Promise.all([
    context.waitForEvent('page'),
    tryUsFreePage.locationSearch.clickButtonInSearchResult(gymName, "JOIN ONLINE"),
  ]);
  await newPage.waitForLoadState();
  scenarioContext.newTab = newPage;
});

Then(/^The Join Anytime Fitness page is opened in a new tab$/, async ({ scenarioContext, context }) => {
  const pages = context.pages();
  expect(pages.length).toBe(2);
  const currentUrl = scenarioContext.newTab!.url();
  expect(currentUrl).toContain('join.anytimefitness.com');
});
