@BookATourStandalone
Feature: bookATourStandalone

  Background: Navigate to page
    Given The user is on "Book A Tour Standalone" page

  #Location Search
  @Regression @AFW-1575 @TC-26011
  Scenario: Display error message when the user searches an invalid location in the location search in Book A Tour Standalone
    When The user searches an invalid location "Antique" in the Book A Tour Standalone location search
    Then The error message "Invalid search. Please enter a valid zip code, city, country, or province/state. Ensure your input is correctly formatted and try again!" is displayed in the Book A Tour Standalone location search

  @Regression @AFW-1575 @TC-26012
  Scenario: Display message when no nearby gyms are found in the searched location in Book A Tour Standalone
    When The user searches for a location "Nevada" with no nearby gyms in the Book A Tour Standalone location search
    Then The message "No locations found within 50 miles of Nevada. Please try searching a different city." is displayed in the Book A Tour Standalone

  @Regression @AFW-1575 @TC-26013
  Scenario: Display server-side error message when the search locations API is blocked in Book A Tour Standalone
    Given The "search locations" API is blocked
    When The user attempts to search for the location "Woodbury, MN" in the Book A Tour Standalone and the server fails to respond
    Then The error message "Whoops! Something went wrong processing the submission on our end. Please try again in a moment." is displayed in the Book A Tour Standalone location search

  @Regression @AFW-1575 @TC-26014
  Scenario: Gym search results are displayed sorted by distance and limited to 10 results in Book A Tour Standalone
    When The user searches for the location "Woodbury, MN" in the Book A Tour Standalone location search
    Then The system displays Book a Tour Standalone gym results sorted by distance
    And Only 10 results are shown in the Book a Tour Standalone gym search results

  @Regression @AFW-1575 @TC-26015
  Scenario: Display search results when the user searches a valid location by city and state in Book A Tour Standalone
    When The user searches for the location "Woodbury, MN" in the Book A Tour Standalone location search
    Then The gym search results for location "Woodbury, MN" are displayed in Book A Tour Standalone

  @Regression @AFW-1575 @TC-26016
  Scenario: Display search results when the user searches a valid location by postal code in Book A Tour Standalone
    When The user searches for the location with postal code "55128" in the Book A Tour Standalone location search
    Then The gym search results for postal code "55128" are displayed in Book A Tour Standalone

  @Regression @AFW-1575 @TC-26017
  Scenario: Select Gym button is displayed in search results in Book A Tour Standalone
    When The user searches for the location "Woodbury, MN" in the Book A Tour Standalone location search
    Then The "SELECT GYM" button is displayed in the Book A Tour Standalone search results for the gym "Oakdale"

  #User Form
  @Regression @AFW-1575 @TC-26018
  Scenario: Displays error message when user submits form with empty fields in Book A Tour Standalone
    Given The user searches for the location "Woodbury, MN" in the Book A Tour Standalone location search
    And The user selects the gym "Oakdale" from the Book A Tour Standalone gym search results
    And The user submits the form with empty fields in the Book A Tour Standalone
    Then The error message "This Field is required" is displayed for all input fields in the Book A Tour Standalone

  @Regression @AFW-1575 @TC-26019
  Scenario: Displays error message for non-alphabetic characters in first name and last name fields in Book A Tour Standalone
    Given The user searches for the location "Woodbury, MN" in the Book A Tour Standalone location search
    And The user selects the gym "Oakdale" from the Book A Tour Standalone gym search results
    When The user enters "123$" in the first name field in the Book A Tour Standalone
    And The user enters "Test456" in the last name field in the Book A Tour Standalone
    And The user submits the form in the Book A Tour Standalone
    Then The error message "Only alphabets are allowed" is displayed for the first name and last name fields in the Book A Tour Standalone

  @Regression @AFW-1575 @TC-26020
  Scenario: Displays error message when the email format is invalid in Book A Tour Standalone
    Given The user searches for the location "Woodbury, MN" in the Book A Tour Standalone location search
    And The user selects the gym "Oakdale" from the Book A Tour Standalone gym search results
    When The user enters "john.doe@example" in the email field in the Book A Tour Standalone
    And The user submits the form in the Book A Tour Standalone
    Then The error message "Email is invalid" is displayed for the email field in the Book A Tour Standalone

  @Regression @AFW-1575 @TC-26021
  Scenario: Displays error message when the phone number format is invalid in Book A Tour Standalone
    Given The user searches for the location "Woodbury, MN" in the Book A Tour Standalone location search
    And The user selects the gym "Oakdale" from the Book A Tour Standalone gym search results
    When The user enters "12345" in the phone number field in the Book A Tour Standalone
    And The user submits the form in the Book A Tour Standalone
    Then The error message "Phone is invalid" is displayed for the phone number field in the Book A Tour Standalone

  @Regression @AFW-1575 @TC-26022
  Scenario: Displays error message for first name and last name fields when the character limit is exceeded in Book A Tour Standalone
    Given The user searches for the location "Woodbury, MN" in the Book A Tour Standalone location search
    And The user selects the gym "Oakdale" from the Book A Tour Standalone gym search results
    When The user enters more than 30 characters in the "first name" field in the Book A Tour Standalone
    And The user enters more than 30 characters in the "last name" field in the Book A Tour Standalone
    And The user submits the form in the Book A Tour Standalone
    Then The error message "Maximum length is 30 characters" is displayed for the first name and last name fields in the Book A Tour Standalone

  @Regression @AFW-1575 @TC-26023
  Scenario: Displays server side error message when the form submission API is blocked in Book A Tour Standalone
    Given The user searches for the location "Woodbury, MN" in the Book A Tour Standalone location search
    And The user selects the gym "Oakdale" from the Book A Tour Standalone gym search results
    And The "form submission" API is blocked
    When The user selects a date from the schedule picker in the Book A Tour Standalone
    And The user selects a time from the schedule picker in the Book A Tour Standalone
    And The user fills the form with valid data in the Book A Tour Standalone
    And The user submits the form in the Book A Tour Standalone
    Then The error message "Whoops! Something went wrong processing your booking. Please try again." is displayed in the Book A Tour Standalone user form

  @Regression @AFW-1575 @TC-26024
  Scenario: Verify that the form resets when page is refreshed in Book A Tour Standalone
    Given The user searches for the location "Woodbury, MN" in the Book A Tour Standalone location search
    And The user selects the gym "Oakdale" from the Book A Tour Standalone gym search results
    And The user fills the form with valid data in the Book A Tour Standalone
    When The user refreshes the page in the Book A Tour Standalone
    Then The form fields are reset to their initial state in the Book A Tour Standalone

  @Regression @AFW-1575 @TC-26027 @TC-26026 @TC-26025
  Scenario Outline: Verify the privacy notice on user form for different locations in Book A Tour Standalone
    Given The user searches for the location "<GymLocation>" in the Book A Tour Standalone location search
    And The user selects the gym "<Gym>" from the Book A Tour Standalone gym search results
    Then The privacy notice is displayed for the "<Location>" region user in the Book A Tour Standalone

    # title-format: Verify the privacy notice on user form for <Location> region in Book A Tour Standalone
    Examples:
      | GymLocation  | Gym                 | Location     |
      | Glendale, CA | Glendale            | California   |
      | Seattle, WA  | Seattle (E Madison) | Washington   |
      | Woodbury, MN | Woodbury (Test2)    | Other States |

  @Regression @AFW-1575 @TC-26028
  Scenario: Verify clicking California Residents link opens a new tab and scrolls to the section in Book A Tour Standalone
    Given The user searches for the location "Glendale, CA" in the Book A Tour Standalone location search
    And The user selects the gym "Glendale, CA" from the Book A Tour Standalone gym search results
    And The user clicks the "California Residents Notice" link in the Book A Tour Standalone
    Then The link is opened in a new tab and the page is scrolled to the California Residents section in the Book A Tour Standalone

  @Regression @AFW-1575 @TC-26031 @TC-26030 @TC-26029
  Scenario Outline: Verify clicking links in user form opens a new tab in Book A Tour Standalone
    Given The user searches for the location "Woodbury, MN" in the Book A Tour Standalone location search
    And The user selects the gym "Oakdale" from the Book A Tour Standalone gym search results
    And The user clicks the "<Link>" link in the Book A Tour Standalone
    Then The link is opened in a new tab in the Book A Tour Standalone

    # title-format: Verify clicking the <Link> link in user form opens a new tab in Book A Tour Standalone
    Examples:
      | Link                 |
      | Terms & Conditions   |
      | Privacy Notice       |
      | Text Messaging Terms |

  #Book-A-Tour-Addon
  @Regression @AFW-1575 @TC-26032
  Scenario: Displays error message when the user leaves the date selection empty in schedule picker
    Given The user searches for the location "Woodbury, MN" in the Book A Tour Standalone location search
    And The user selects the gym "Oakdale" from the Book A Tour Standalone gym search results
    And The user fills the form with valid data in the Book A Tour Standalone
    And The user submits the form in the Book A Tour Standalone
    Then The error message "This value is required." is displayed for the date selection field in Book A Tour Standalone

  @Regression @AFW-1575 @TC-26033
  Scenario: Displays error message when the user leaves the time selection empty in schedule picker
    Given The user searches for the location "Woodbury, MN" in the Book A Tour Standalone location search
    And The user selects the gym "Oakdale" from the Book A Tour Standalone gym search results
    And The user fills the form with valid data in the Book A Tour Standalone
    When The user selects a date from the schedule picker in the Book A Tour Standalone
    And The user submits the form in the Book A Tour Standalone
    Then The error message "This value is required." is displayed for the time selection field in Book A Tour Standalone

  @Regression @AFW-1575 @TC-26034
  Scenario: Time slot message is displayed when no date is selected
    Given The user searches for the location "Woodbury, MN" in the Book A Tour Standalone location search
    When The user selects the gym "Oakdale" from the Book A Tour Standalone gym search results
    Then The schedule picker displays the message "Select a date to view available time slots." in Book A Tour Standalone

  @Regression @AFW-1575 @TC-26035
  Scenario: Successfully complete a gym tour booking from location search to confirmation in Book A Tour Standalone
    Given The user searches for the location "Woodbury, MN" in the Book A Tour Standalone location search
    When The user selects the gym "Oakdale" from the Book A Tour Standalone gym search results
    And The user selects a date, time and submits the form with valid data in the Book A Tour Standalone
    Then The booking confirmation message and appointment details is displayed
    And The Add to Calendar button is visible in the Book a Tour Standalone confirmation screen
    And Clicking Google option in the Book a Tour Standalone confirmation screen opens the calendar in new tab

  @Regression @AFW-1575 @TC-26036
  Scenario: Redirect to Book a tour Standalone page from Local Gym page
    Given The user is on "Local Gym" page
    When The user clicks the Schedule an Appointment button
    Then The user should be redirected to the Book a tour Standalone page for that gym
