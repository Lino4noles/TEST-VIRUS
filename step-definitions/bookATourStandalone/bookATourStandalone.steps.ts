import { createBdd } from 'playwright-bdd';
import { test, expect } from '@fixtures/base.fixture';
import { Helpers } from '@utils/helpers';
import { API_PATHS, GTM_EVENT, TIMEOUTS } from '@utils/constants';
import messages from '@resources/en-us.json';
import { NetworkUtils } from '@utils/network-utils';
import { ProspectRequest, ProspectResponse, SearchLocationsResponse } from '@type/api-types';
import { BookATourStandalonePage } from '@pages/modules/BookATourStandalonePage';

const { Given, When, Then, } = createBdd(test, { tags: '@BookATourStandalone' });

When(/^The user searches an invalid location "(.*)" in the Book A Tour Standalone location search$/, async ({ bookATourStandalonePage }, location: string) => {
  await bookATourStandalonePage.locationSearch.searchLocation(location);
});

Then(/^The error message "(.*)" is displayed in the Book A Tour Standalone location search$/, async ({ bookATourStandalonePage }, expectedErrorMessage: string) => {
  const actualErrorMessage = await bookATourStandalonePage.locationSearch.getErrorMessage();
  expect(actualErrorMessage).toContain(expectedErrorMessage);
});

When(/^The user searches for a location "(.*)" with no nearby gyms in the Book A Tour Standalone location search$/, async ({ bookATourStandalonePage }, location: string) => {
  await bookATourStandalonePage.locationSearch.searchLocation(location);
});

When(/^The user attempts to search for the location "(.*)" in the Book A Tour Standalone and the server fails to respond$/, async ({ bookATourStandalonePage }, location: string) => {
  await bookATourStandalonePage.locationSearch.searchLocation(location);
});

Then(/^The message "(.*)" is displayed in the Book A Tour Standalone$/, async ({ bookATourStandalonePage }, expectedMessage: string) => {
  await expect(bookATourStandalonePage.locationSearch.noLocationsFoundIcon).toBeVisible();
  const actualMessage = await bookATourStandalonePage.locationSearch.getNoNearbyGymFoundMessage();
  expect(actualMessage).toContain(expectedMessage);
});

When(/^The user searches for the location "(.*)" in the Book A Tour Standalone location search$/, async ({ page, bookATourStandalonePage, scenarioContext }, location: string) => {
  const {
    statusCodePromise: searchLocationsStatusCodePromise,
    responseBodyPromise: searchLocationsResponsePromise,
    requestHeadersPromise: searchLocationsRequestHeadersPromise
  } = NetworkUtils.waitForStatusCodeHeadersAndBody<SearchLocationsResponse>(page, API_PATHS.SEARCH_LOCATIONS_REQUEST);

  await bookATourStandalonePage.locationSearch.searchLocation(location);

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

Then(/^The system displays Book a Tour Standalone gym results sorted by distance$/, async ({ bookATourStandalonePage }) => {
  const distances = await bookATourStandalonePage.locationSearch.getAllGymDistanceValues();
  const sortedDistances = [...distances].sort((a, b) => a - b);
  expect(distances).toEqual(sortedDistances);
});

Then(/^Only (\d+) results are shown in the Book a Tour Standalone gym search results$/, async ({ bookATourStandalonePage }, expectedGymCount: number) => {
  const actualGymCount = await bookATourStandalonePage.locationSearch.getNearbyGymsCount();
  expect(actualGymCount).toBe(expectedGymCount);
});

Then(/^The gym search results for location "(.*)" are displayed in Book A Tour Standalone$/, async ({ bookATourStandalonePage }, location: string) => {
  const addresses: string[] = await bookATourStandalonePage.locationSearch.getAllGymAddresses();
  const isLocationFound = addresses.some(addr => addr.includes(location.trim()));
  expect(isLocationFound).toBe(true);
});

Then(/^The gym search results for postal code "(.*)" are displayed in Book A Tour Standalone$/, async ({ bookATourStandalonePage }, postalCode: string) => {
  const addresses: string[] = await bookATourStandalonePage.locationSearch.getAllGymAddresses();
  const isPostalCodeFound = addresses.some(addr => addr.includes(postalCode.trim()));
  expect(isPostalCodeFound).toBe(true);
});

When(/^The user searches for the location with postal code "(.*)" in the Book A Tour Standalone location search$/, async ({ bookATourStandalonePage }, postalCode: string) => {
  await bookATourStandalonePage.locationSearch.searchLocation(postalCode);
});

Then(/^The "(.*)" button is displayed in the Book A Tour Standalone search results for the gym "(.*)"$/, async ({ bookATourStandalonePage }, expectedButtonText: string, gymName: string) => {
  const buttonTexts = await bookATourStandalonePage.locationSearch.getGymButtonsText(gymName);
  expect(buttonTexts.length).toBe(1);
  expect(buttonTexts[0]).toBe(expectedButtonText);
});

Given(/^The user selects the gym "(.*)" from the Book A Tour Standalone gym search results$/, async ({ page, bookATourStandalonePage, scenarioContext }, gymName: string) => {
  if (!scenarioContext.searchLocationsResponseBody || !scenarioContext.pageName) {
    throw new Error('searchLocationsResponseBody or page name failed to be captured in previous step');
  }
  scenarioContext.expectedGymAddress = Helpers.getGymAddressByName(scenarioContext.searchLocationsResponseBody, gymName);
  const isBookATourVariantFiredPromise = NetworkUtils.isBookATourVariantFired(page, scenarioContext.pageName, TIMEOUTS.LONG);

  await bookATourStandalonePage.locationSearch.clickButtonInSearchResult(gymName, "SELECT GYM");
  const isBookATourVariantFired = await isBookATourVariantFiredPromise;
  expect(isBookATourVariantFired).toBeTruthy();
});

When(/^The user submits the form( with empty fields)? in the Book A Tour Standalone$/, async ({ bookATourStandalonePage }) => {
  await bookATourStandalonePage.userForm.scrollIntoViewIfWebkit(bookATourStandalonePage.userForm.iframeElement, bookATourStandalonePage.userForm.submitBtn);
  await bookATourStandalonePage.userForm.waitForVisible(bookATourStandalonePage.userForm.submitBtn, TIMEOUTS.LONG);
  await bookATourStandalonePage.userForm.clickSubmitButton();
});

Then(/^The error message "(.*)" is displayed for all input fields in the Book A Tour Standalone$/, async ({ bookATourStandalonePage }, expectedErrorMessage: string) => {
  const fields = ['firstName', 'lastName', 'email', 'phoneNum'];
  for (const field of fields) {
    const isDisplayed = await bookATourStandalonePage.userForm.isErrorMessageDisplayed(field, expectedErrorMessage);
    expect(isDisplayed).toBe(true);
  }
  await bookATourStandalonePage.userForm.takeElementScreenshotIfWebkit(bookATourStandalonePage.userForm.iframeElement);
});

Then(/^The error message "(.*)" is displayed in the Book A Tour Standalone user form$/, async ({ bookATourStandalonePage }, expectedErrorMessage: string) => {
  const actualErrorMessage = await bookATourStandalonePage.userForm.getErrorMessage();
  expect(actualErrorMessage).toContain(expectedErrorMessage);
});

When(/^The user enters "(.*)" in the first name field in the Book A Tour Standalone$/, async ({ bookATourStandalonePage }, firstName: string) => {
  await bookATourStandalonePage.userForm.type(bookATourStandalonePage.userForm.firstName, firstName);
});

When(/^The user enters "(.*)" in the last name field in the Book A Tour Standalone$/, async ({ bookATourStandalonePage }, lastName: string) => {
  await bookATourStandalonePage.userForm.type(bookATourStandalonePage.userForm.lastName, lastName);
});

When(/^The user enters "(.*)" in the email field in the Book A Tour Standalone$/, async ({ bookATourStandalonePage }, email: string) => {
  await bookATourStandalonePage.userForm.overrideLocationAndDisableCaptcha();
  await bookATourStandalonePage.userForm.type(bookATourStandalonePage.userForm.email, email);
});

Then(/^The error message "(.*)" is displayed for the email field in the Book A Tour Standalone$/, async ({ bookATourStandalonePage }, expectedErrorMessage: string) => {
  const isDisplayed = await bookATourStandalonePage.userForm.isErrorMessageDisplayed("email", expectedErrorMessage);
  expect(isDisplayed).toBe(true);
  await bookATourStandalonePage.userForm.takeElementScreenshotIfWebkit(bookATourStandalonePage.userForm.iframeElement);
});

When(/^The user enters "(.*)" in the phone number field in the Book A Tour Standalone$/, async ({ bookATourStandalonePage }, phoneNumber: string) => {
  await bookATourStandalonePage.userForm.overrideLocationAndDisableCaptcha();
  await bookATourStandalonePage.userForm.type(bookATourStandalonePage.userForm.phone, phoneNumber);
});

Then(/^The error message "(.*)" is displayed for the phone number field in the Book A Tour Standalone$/, async ({ bookATourStandalonePage }, expectedErrorMessage: string) => {
  const isDisplayed = await bookATourStandalonePage.userForm.isErrorMessageDisplayed("phoneNum", expectedErrorMessage);
  expect(isDisplayed).toBe(true);
  await bookATourStandalonePage.userForm.takeElementScreenshotIfWebkit(bookATourStandalonePage.userForm.iframeElement);
});

When(/^The user enters more than 30 characters in the "(.*)" field in the Book A Tour Standalone$/, async ({ bookATourStandalonePage }, fieldName: string) => {
  switch (fieldName.toLowerCase()) {
    case 'first name':
      await bookATourStandalonePage.userForm.type(bookATourStandalonePage.userForm.firstName, Helpers.generateRandomString(31));
      break;
    case 'last name':
      await bookATourStandalonePage.userForm.type(bookATourStandalonePage.userForm.lastName, Helpers.generateRandomString(31));
      break;
    default:
      throw new Error(`Unhandled field name "${fieldName}" in step definition`);
  }
});

Then(/^The error message "(.*)" is displayed for the first name and last name fields in the Book A Tour Standalone$/, async ({ bookATourStandalonePage }, expectedErrorMessage: string) => {
  const fields = ['firstName', 'lastName'];
  for (const field of fields) {
    const isDisplayed = await bookATourStandalonePage.userForm.isErrorMessageDisplayed(field, expectedErrorMessage);
    expect(isDisplayed).toBe(true);
  }
  await bookATourStandalonePage.userForm.takeElementScreenshotIfWebkit(bookATourStandalonePage.userForm.iframeElement);
});

When(/^The user fills the form with valid data in the Book A Tour Standalone$/, async ({ bookATourStandalonePage }) => {
  const formData = {
    firstName: Helpers.generateRandomString(6),
    lastName: Helpers.generateRandomString(6),
    email: 'test@example.com',
    phone: '+16515551234'
  };

  await bookATourStandalonePage.userForm.fillAndSubmitForm(formData, false);
});

When(/^The user selects a date from the schedule picker in the Book A Tour Standalone$/, async ({ bookATourStandalonePage }) => {
  await bookATourStandalonePage.userForm.overrideLocationAndDisableCaptcha();
  await bookATourStandalonePage.bookATour.waitForVisible(bookATourStandalonePage.bookATour.datePicker.first(), TIMEOUTS.LONG);
  const availableDates = await bookATourStandalonePage.bookATour.getAllAvailableDates();
  if (!availableDates.length) throw new Error('No available dates found');
  const randomDate = Helpers.getRandomElement(availableDates);
  await bookATourStandalonePage.bookATour.selectDate(randomDate);
});

When(/^The user selects a time from the schedule picker in the Book A Tour Standalone$/, async ({ bookATourStandalonePage }) => {
  await bookATourStandalonePage.bookATour.waitForVisible(bookATourStandalonePage.bookATour.timePicker.first(), TIMEOUTS.LONG);
  const availableTimes = await bookATourStandalonePage.bookATour.getAllAvailableTimes();
  if (!availableTimes.length) throw new Error('No available time slots found');
  const randomTime = Helpers.getRandomElement(availableTimes);
  await bookATourStandalonePage.bookATour.selectDate(randomTime);
});

When(/^The user refreshes the page in the Book A Tour Standalone$/, async ({ page }) => {
  await page.reload();
});

Then(/^The form fields are reset to their initial state in the Book A Tour Standalone$/, async ({ bookATourStandalonePage }) => {
  await expect(bookATourStandalonePage.userForm.firstName).toHaveValue('');
  await expect(bookATourStandalonePage.userForm.lastName).toHaveValue('');
  await expect(bookATourStandalonePage.userForm.email).toHaveValue('');
  await expect(bookATourStandalonePage.userForm.phone).toHaveValue('+1');
});

Then(/^The privacy notice is displayed for the "(.*)" region user in the Book A Tour Standalone$/, async ({ bookATourStandalonePage }, location: string) => {
  const isWebkit = bookATourStandalonePage.userForm.getBrowserName() === 'webkit';

  switch (location.toLowerCase()) {
    case 'california':
      await (isWebkit
        ? bookATourStandalonePage.userForm.scrollIntoViewIfWebkit(bookATourStandalonePage.userForm.iframeElement, bookATourStandalonePage.userForm.californiaResidentNotice)
        : bookATourStandalonePage.userForm.scrollIntoView(bookATourStandalonePage.userForm.californiaResidentNotice));
      await expect(bookATourStandalonePage.userForm.californiaResidentNotice).toBeVisible();
      break;
    case 'washington':
      await (isWebkit
        ? bookATourStandalonePage.userForm.scrollIntoViewIfWebkit(bookATourStandalonePage.userForm.iframeElement, bookATourStandalonePage.userForm.washingtonEmailConsent)
        : bookATourStandalonePage.userForm.scrollIntoView(bookATourStandalonePage.userForm.washingtonEmailConsent));
      await expect(bookATourStandalonePage.userForm.washingtonEmailConsent).toBeVisible();
      await expect(bookATourStandalonePage.userForm.washingtonTextConsent).toBeVisible();
      const actualWashingtonEmailConsent = await bookATourStandalonePage.userForm.getText(bookATourStandalonePage.userForm.washingtonEmailConsent);
      expect(actualWashingtonEmailConsent).toBe(messages.washingtonEmailConsent);
      const actualWashingtonTextConsent = await bookATourStandalonePage.userForm.getText(bookATourStandalonePage.userForm.washingtonTextConsent);
      expect(actualWashingtonTextConsent).toBe(messages.washingtonTextConsent);
      await expect(bookATourStandalonePage.userForm.washingtonTextConsentCheckbox).toBeChecked();
      await expect(bookATourStandalonePage.userForm.washingtonEmailConsentCheckbox).toBeChecked();
      break;
    case 'other states':
      await (isWebkit
        ? bookATourStandalonePage.userForm.scrollIntoViewIfWebkit(bookATourStandalonePage.userForm.iframeElement, bookATourStandalonePage.userForm.privacyNotice)
        : bookATourStandalonePage.userForm.scrollIntoView(bookATourStandalonePage.userForm.privacyNotice));
      await expect(bookATourStandalonePage.userForm.privacyNotice).toBeVisible();
      const actualPrivacyNotice = await bookATourStandalonePage.userForm.getText(bookATourStandalonePage.userForm.privacyNotice);
      expect(actualPrivacyNotice).toBe(messages.privacyNotice);
      await expect(bookATourStandalonePage.userForm.washingtonEmailConsent).not.toBeVisible();
      await expect(bookATourStandalonePage.userForm.washingtonTextConsent).not.toBeVisible();
      await expect(bookATourStandalonePage.userForm.californiaResidentNotice).not.toBeVisible();
      break;
    default:
      throw new Error(`Unhandled location "${location}" in step definition`);
  }
});

When(/^The user clicks the "(.*)" link in the Book A Tour Standalone$/, async ({ context, bookATourStandalonePage, scenarioContext }, linkName: string) => {
  let locator;

  switch (linkName.toLowerCase()) {
    case 'terms & conditions':
      locator = bookATourStandalonePage.userForm.termsAndConditionsLink;
      await bookATourStandalonePage.userForm.waitForVisible(locator);
      await bookATourStandalonePage.userForm.scrollIntoViewIfWebkit(bookATourStandalonePage.userForm.iframeElement, locator);
      break;
    case 'privacy notice':
      locator = bookATourStandalonePage.userForm.privacyNoticeLink;
      await bookATourStandalonePage.userForm.waitForVisible(locator);
      await bookATourStandalonePage.userForm.scrollIntoViewIfWebkit(bookATourStandalonePage.userForm.iframeElement, locator);
      break;
    case 'text messaging terms':
      locator = bookATourStandalonePage.userForm.textMessagingTermsLink;
      await bookATourStandalonePage.userForm.waitForVisible(locator);
      await bookATourStandalonePage.userForm.scrollIntoViewIfWebkit(bookATourStandalonePage.userForm.iframeElement, locator);
      break;
    case 'california residents notice':
      locator = bookATourStandalonePage.userForm.californiaResidentNotice;
      await bookATourStandalonePage.userForm.waitForVisible(locator);
      await bookATourStandalonePage.userForm.scrollIntoViewIfWebkit(bookATourStandalonePage.userForm.iframeElement, locator);
      break;
    default:
      throw new Error(`Unhandled page: "${linkName}" in step definition`);
  }

  await bookATourStandalonePage.userForm.waitForVisible(locator, TIMEOUTS.SHORT);
  const [newPage] = await Promise.all([
    context.waitForEvent('page'),
    locator.click(),
  ]);
  await newPage.waitForLoadState();
  scenarioContext.newTab = newPage;
});

Then(/^The link is opened in a new tab and the page is scrolled to the California Residents section in the Book A Tour Standalone$/, async ({ scenarioContext }) => {
  const bookATourStandaloneCaliforniaNoticeTab = new BookATourStandalonePage(scenarioContext.newTab!);
  await scenarioContext.newTab!.waitForTimeout(TIMEOUTS.SHORT);
  await expect(bookATourStandaloneCaliforniaNoticeTab.userForm.californiaResidentsSection,
    'Expected "California Residents" section to be in viewport after opening link')
    .toBeInViewport();
  const newTabUrl = scenarioContext.newTab!.url();
  expect(helpers.isCorrectEnvironmentUrl(newTabUrl)).toBeTruthy();
});

Then(/^The link is opened in a new tab in the Book A Tour Standalone$/, async ({ context, scenarioContext }) => {
  const pages = context.pages();
  expect(pages.length).toBe(2);
  const newTabUrl = scenarioContext.newTab!.url();
  expect(helpers.isCorrectEnvironmentUrl(newTabUrl)).toBeTruthy();
});

Then(/^The schedule picker displays the message "(.*)" in Book A Tour Standalone$/, async ({ bookATourStandalonePage }, expectedMessage: string) => {
  await bookATourStandalonePage.bookATour.timeSlotMessage.waitFor({ state: 'attached', timeout: TIMEOUTS.MEDIUM });
  const actualMessage = await bookATourStandalonePage.bookATour.getText(bookATourStandalonePage.bookATour.timeSlotMessage);
  expect(actualMessage).toContain(expectedMessage);
});

Then(/^The error message "(.*)" is displayed for the date selection field in Book A Tour Standalone$/, async ({ bookATourStandalonePage }, expectedErrorMessage: string) => {
  await bookATourStandalonePage.bookATour.waitForVisible(bookATourStandalonePage.bookATour.dateRequiredFieldMessage);
  const actualErrorMessage = await bookATourStandalonePage.bookATour.getText(bookATourStandalonePage.bookATour.dateRequiredFieldMessage);
  expect(actualErrorMessage).toContain(expectedErrorMessage);
});

Then(/^The error message "(.*)" is displayed for the time selection field in Book A Tour Standalone$/, async ({ bookATourStandalonePage }, expectedErrorMessage: string) => {
  await bookATourStandalonePage.bookATour.waitForVisible(bookATourStandalonePage.bookATour.timeRequiredFieldMessage);
  const actualErrorMessage = await bookATourStandalonePage.bookATour.getText(bookATourStandalonePage.bookATour.timeRequiredFieldMessage);
  expect(actualErrorMessage).toContain(expectedErrorMessage);
});

When(/^The user selects a date, time and submits the form with valid data in the Book A Tour Standalone$/, async ({ page, bookATourStandalonePage, scenarioContext }) => {
  const MAX_RETRIES = 3; // Retry in case of slot conflict when running tests in parallel
  let attempt = 0;
  let booked = false;

  //Gym Address Verification
  await bookATourStandalonePage.userForm.waitForVisible(bookATourStandalonePage.userForm.gymAddressLine1, TIMEOUTS.SHORT);
  const actualGymAddressLine1 = await bookATourStandalonePage.userForm.getText(bookATourStandalonePage.userForm.gymAddressLine1);
  const actualGymAddressLine2 = await bookATourStandalonePage.userForm.getText(bookATourStandalonePage.userForm.gymAddressLine2);

  if (!scenarioContext.expectedGymAddress || !scenarioContext.pageName) {
    throw new Error('Expected gym address  and page name was not set by previous step');
  }
  expect(actualGymAddressLine1).toBe(scenarioContext.expectedGymAddress.address1);
  const expectedAddressLine2 = `${scenarioContext.expectedGymAddress.city}, ${scenarioContext.expectedGymAddress.state} ${scenarioContext.expectedGymAddress.postal_code}`;
  expect(actualGymAddressLine2).toBe(expectedAddressLine2);

  await bookATourStandalonePage.userForm.overrideLocationAndDisableCaptcha();

  //Selects Date and Time
  //Date Selection
  while (!booked && attempt < MAX_RETRIES) {
    attempt++;
    await bookATourStandalonePage.bookATour.waitForVisible(bookATourStandalonePage.bookATour.datePicker.first(), TIMEOUTS.MEDIUM);
    const availableDates = await bookATourStandalonePage.bookATour.getAllAvailableDates();
    if (!availableDates.length) throw new Error('No available dates found');
    const randomDate = Helpers.getRandomElement(availableDates);
    await bookATourStandalonePage.bookATour.selectDate(randomDate);

    //Time Selection
    const availableTimes = await bookATourStandalonePage.bookATour.getAllAvailableTimes();
    if (!availableTimes.length) throw new Error('No available times found');
    const randomTime = Helpers.getRandomElement(availableTimes);
    await bookATourStandalonePage.bookATour.selectTime(randomTime);

    scenarioContext.scheduledDate = await bookATourStandalonePage.bookATour.getText(randomDate);
    scenarioContext.scheduledTime = await bookATourStandalonePage.bookATour.getText(randomTime);

    if (!scenarioContext.pageName) {
      throw new Error('Page name was not captured by previous step');
    }

    scenarioContext.selectedGymName = await bookATourStandalonePage.userForm.getText(bookATourStandalonePage.userForm.selectedGymName);

    //Network requests listeners
    const {
      statusCodePromise: prospectStatusCodePromise,
      responseBodyPromise: prospectResponsePromise,
      requestHeadersPromise: prospectRequestHeadersPromise
    } = NetworkUtils.waitForStatusCodeHeadersAndBody<ProspectResponse>(page, API_PATHS.PROSPECTS_REQUEST);

    const {
      statusCodePromise: confirmAppointmentStatusCodePromise,
      requestHeadersPromise: confirmAppointmentRequestHeadersPromise
    } = NetworkUtils.waitForStatusCodeAndHeaders(
      page,
      API_PATHS.CONFIRM_APPOINTMENT_REQUEST
    );

    const gtmEventFormSuccessFiredPromise = NetworkUtils.isGTMEventFired(page, GTM_EVENT.FORM_SUCCESS);
    const gtmEventTourAppointmentFiredPromise = NetworkUtils.isGTMEventFired(page, GTM_EVENT.TOUR_APPOINTMENT_SCHEDULED);

    const prospectRequestBodyPromise = NetworkUtils.getRequestBody<ProspectRequest>(
      page,
      API_PATHS.PROSPECTS_REQUEST,
      TIMEOUTS.LONG
    );

    //Form Submission
    const formData = {
      firstName: Helpers.generateRandomString(6),
      lastName: Helpers.generateRandomString(6),
      email: 'test@example.com',
      phone: '+16515551234'
    };

    await bookATourStandalonePage.userForm.fillAndSubmitForm(formData);
    const slotErrorVisible = await bookATourStandalonePage.bookATour.isErrorMessageVisible(messages.slotConflictMessage);

    //API request promises resolve and assertions
    const [
      prospectStatusCode,
      prospectResponseBody,
      prospectRequestHeaders,
      isFormSuccessFired,
      prospectRequestBody,
      isTourAppointmentScheduledFired,
      confirmAppointmentStatusCode,
      confirmAppointmentRequestHeaders
    ] = await Promise.all([
      prospectStatusCodePromise,
      prospectResponsePromise,
      prospectRequestHeadersPromise,
      gtmEventFormSuccessFiredPromise,
      prospectRequestBodyPromise,
      gtmEventTourAppointmentFiredPromise,
      confirmAppointmentStatusCodePromise,
      confirmAppointmentRequestHeadersPromise
    ]);

    const expectedWorkFlowName = Helpers.getWorkFlowName(scenarioContext.pageName);
    const expectedLeadSourceCodes = Helpers.getLeadSourceCode(scenarioContext.pageName);

    if (!slotErrorVisible && prospectStatusCode === 201) {
      //If no error then run all assertions
      expect(prospectRequestHeaders['referer']).toContain(NetworkUtils.getRefererDomain());
      expect(prospectResponseBody.prospect.externalSystemId.id).not.toBeNull();
      expect(prospectResponseBody.prospect.firstName).toBe(formData.firstName);
      expect(prospectResponseBody.prospect.lastName).toBe(formData.lastName);
      expect(prospectResponseBody.prospect.email).toBe(formData.email);
      expect(prospectResponseBody.prospect.mobilePhone).toBe(formData.phone);
      expect(prospectRequestBody.workflowName).toBe(expectedWorkFlowName);
      expect(expectedLeadSourceCodes).toContain(prospectRequestBody.prospectData.originSource);

      expect(confirmAppointmentStatusCode).toBe(200);
      expect(confirmAppointmentRequestHeaders['referer']).toContain(NetworkUtils.getRefererDomain());

      expect(isFormSuccessFired).toBeTruthy();
      expect(isTourAppointmentScheduledFired).toBeTruthy();
      booked = true;
    }
    else if (slotErrorVisible && attempt < MAX_RETRIES) {
      // If Slot conflict → refresh page and retry
      await page.reload({ waitUntil: 'domcontentloaded' });
    } else {
      throw new Error(
        'Failed to book a tour after multiple attempts due to slot conflict.'
      );
    }
  }
});

Then(/^The booking confirmation message and appointment details is displayed$/, async ({ bookATourStandalonePage, scenarioContext }) => {
  await bookATourStandalonePage.bookATour.waitForVisible(bookATourStandalonePage.bookATour.seeYouSoonLabel, TIMEOUTS.MEDIUM);

  if (!scenarioContext.selectedGymName || !scenarioContext.scheduledDate || !scenarioContext.scheduledTime || !scenarioContext.pageName) {
    throw new Error('Booking details (gym name, date, or time) and page name failed to be captured in previous steps');
  }

  const actualBookingMessage = await bookATourStandalonePage.bookATour.getText(bookATourStandalonePage.bookATour.bookingConfirmationMessage);
  const expectedBookingMessage = Helpers.getBookingConfirmationMessage(scenarioContext.pageName);
  expect(actualBookingMessage).toBe(expectedBookingMessage);

  const actualBookedGymName = await bookATourStandalonePage.bookATour.getText(bookATourStandalonePage.bookATour.bookedGymName);
  expect(actualBookedGymName).toBe(scenarioContext.selectedGymName);

  const expectedAppointmentDetails = Helpers.formatAppointmentDetails(scenarioContext.scheduledDate, scenarioContext.scheduledTime);
  const actualAppointmentDetails = await bookATourStandalonePage.bookATour.getText(bookATourStandalonePage.bookATour.appointmentDetails);
  expect(actualAppointmentDetails).toBe(expectedAppointmentDetails);
});

Then(/^The Add to Calendar button is visible in the Book a Tour Standalone confirmation screen$/, async ({ bookATourStandalonePage }) => {
  await expect(bookATourStandalonePage.bookATour.addToCalendarBtn).toBeVisible();
  await bookATourStandalonePage.bookATour.scrollIntoViewIfWebkit(bookATourStandalonePage.bookATour.iframeElement, bookATourStandalonePage.bookATour.addToCalendarBtn);
  await bookATourStandalonePage.bookATour.addToCalendarBtn.click();
  await expect(bookATourStandalonePage.bookATour.addToCalendarAppleBtn).toBeVisible();
  await expect(bookATourStandalonePage.bookATour.addToCalendarGoogleBtn).toBeVisible();
  await expect(bookATourStandalonePage.bookATour.addToCalendarOutlookBtn).toBeVisible();
});

Then(/^Clicking Google option in the Book a Tour Standalone confirmation screen opens the calendar in new tab$/, async ({ context, bookATourStandalonePage }) => {
  const [newPage] = await Promise.all([
    context.waitForEvent('page'),
    bookATourStandalonePage.bookATour.addToCalendarGoogleBtn.click(),
  ]);
  await newPage.waitForLoadState('domcontentloaded');
  const pages = context.pages();
  expect(pages.length).toBe(2);
});

When(/^The user clicks the Schedule an Appointment button$/, async ({ bookATourStandalonePage }) => {
  await bookATourStandalonePage.localGym.clickScheduleAnAppointment();
});

Then(/^The user should be redirected to the Book a tour Standalone page for that gym$/, async ({ page, bookATourStandalonePage }) => {
  await bookATourStandalonePage.userForm.iframeElement.waitFor({ state: 'attached', timeout: TIMEOUTS.MEDIUM });
  await bookATourStandalonePage.userForm.scrollIntoView(bookATourStandalonePage.userForm.iframeElement);
  await expect(bookATourStandalonePage.bookATour.datePicker.first()).toBeVisible();
  const currentUrl = page.url();
  expect(currentUrl).toContain('/schedule-an-appointment-online');
});