@TryUsFree
Feature: TryUsFree
  As a potential gym member,
  I want to easily search for a gym location, submit my details, and schedule a visit
  So that I can book a free trial session at a nearby gym

  Background: Navigate to page
    Given The user is on "Try us Free" page

  #Location Search
  @Regression @AFW-1330 @TC-23284
  Scenario: Display error message when the user searches an invalid location in the location search
    When The user searches an invalid location "Antique" in the location search
    Then The error message "Invalid search. Please enter a valid zip code, city, country, or province/state. Ensure your input is correctly formatted and try again!" is displayed in the location search

  @Regression @AFW-1330 @TC-23285
  Scenario: Display message when no nearby gyms are found in the searched location
    When The user searches for a location "Nevada" with no nearby gyms
    Then The message "No locations found within 50 miles of Nevada. Please try searching a different city." is displayed

  @Regression @AFW-1330 @TC-23286
  Scenario: Display server-side error message when the search locations API is blocked
    Given The "search locations" API is blocked
    When The user attempts to search for the location "Woodbury, MN" and the server fails to respond
    Then The error message "Whoops! Something went wrong processing the submission on our end. Please try again in a moment." is displayed in the location search

  @Regression @AFW-1330 @TC-23287
  Scenario: Gym search results are displayed sorted by distance and limited to 10 results
    When The user searches for the location "Woodbury, MN" in the location search
    Then The system displays gym results sorted by distance
    And Only 10 results are shown in the gym search results

  @Regression @AFW-1330 @TC-23288
  Scenario: Display search results when the user searches a valid location by city and state
    When The user searches for the location "Woodbury, MN" in the location search
    Then The gym search results for location "Woodbury, MN" are displayed

  @Regression @AFW-1330 @TC-23289
  Scenario: Display search results when the user searches a valid location by postal code
    When The user searches for the location with postal code "55128" in the location search
    Then The gym search results for postal code "55128" are displayed

  #User Form
  @Regression @AFW-1330 @TC-23290
  Scenario: Local Residence Modal appears when user clicks Why This Matters link
    Given The user searches for the location "Woodbury, MN" in the location search
    And The user selects the gym "Oakdale" from the gym search results
    When The user clicks on the "Why This Matters" link
    Then The Local Residence Modal is displayed

  @Regression @AFW-1330 @TC-23292 @TC-23291
  Scenario Outline: Clicking I Understand and Cross button in Local Residence Modal closes the modal
    Given The user searches for the location "Woodbury, MN" in the location search
    And The user selects the gym "Oakdale" from the gym search results
    When The user clicks on the "Why This Matters" link
    And The user clicks on the "<Button>" button in the Local Residence Modal
    Then The Local Residence Modal is closed

    # title-format: Clicking <Button> in Local Residence Modal closes the modal
    Examples:
      | Button       |
      | I UNDERSTAND |
      | CROSS        |

  @Regression @AFW-1330 @TC-23293
  Scenario: Displays error message when user submits form with empty fields
    Given The user searches for the location "Woodbury, MN" in the location search
    And The user selects the gym "Oakdale" from the gym search results
    When The local resident checkbox is unchecked
    And The user submits the form with empty fields
    Then The error message "This Field is required" is displayed for all input fields

  @Regression @AFW-1330 @TC-23294
  Scenario: Displays error message for non-alphabetic characters in first name and last name fields
    Given The user searches for the location "Woodbury, MN" in the location search
    And The user selects the gym "Oakdale" from the gym search results
    When The user enters "123$" in the first name field
    And The user enters "Test456" in the last name field
    And The user submits the form
    Then The error message "Only alphabets are allowed" is displayed for the first name and last name fields

  @Regression @AFW-1330 @TC-23295
  Scenario: Displays error message when the email format is invalid
    Given The user searches for the location "Woodbury, MN" in the location search
    And The user selects the gym "Oakdale" from the gym search results
    When The user enters "john.doe@example" in the email field
    And The user submits the form
    Then The error message "Email is invalid" is displayed for the email field

  @Regression @AFW-1330 @TC-23296
  Scenario: Displays error message when the phone number format is invalid
    Given The user searches for the location "Woodbury, MN" in the location search
    And The user selects the gym "Oakdale" from the gym search results
    When The user enters "12345" in the phone number field
    And The user submits the form
    Then The error message "Phone is invalid" is displayed for the phone number field

  @Regression @AFW-1330 @TC-23473 @TC-23474 @TC-23475
  Scenario Outline: Displays error message when the zip code format is invalid
    Given The user searches for the location "Woodbury, MN" in the location search
    And The user selects the gym "Oakdale" from the gym search results
    When The user enters "<ZipCode>" in the zip code field
    And The user submits the form
    Then The error message "Invalid Zip code" is displayed for the zip code field

    # title-format: Displays error message when the zip code <ZipCode> is given
    Examples:
      | ZipCode     |
      | AB123       |
      | 123         |
      | 12345-99999 |

  @Regression @AFW-1330 @TC-23298
  Scenario: Displays error message for first name and last name fields when the character limit is exceeded
    Given The user searches for the location "Woodbury, MN" in the location search
    And The user selects the gym "Oakdale" from the gym search results
    When The user enters more than 30 characters in the "first name" field
    And The user enters more than 30 characters in the "last name" field
    And The user submits the form
    Then The error message "Maximum length is 30 characters" is displayed for the first name and last name fields

  @Regression @AFW-1330 @TC-23299
  Scenario: Displays server side error message when the form submission API is blocked
    Given The user searches for the location "Woodbury, MN" in the location search
    And The user selects the gym "Oakdale" from the gym search results
    And The "form submission" API is blocked
    And The user fills the form with valid data
    When The user submits the form
    Then The error message "Whoops! Something went wrong processing your booking. Please try again." is displayed in the user form

  @Regression @AFW-1330 @TC-23300
  Scenario: Verify that the form resets when page is refreshed
    Given The user searches for the location "Woodbury, MN" in the location search
    And The user selects the gym "Oakdale" from the gym search results
    And The user fills the form with valid data
    When The user refreshes the page
    Then The form fields are reset to their initial state

  @Regression @AFW-1330 @TC-23303 @TC-23302 @TC-23301
  Scenario Outline: Verify the privacy notice on user form for different locations
    Given The user searches for the location "<GymLocation>" in the location search
    When The user selects the gym "<Gym>" from the gym search results
    Then The privacy notice is displayed for the "<Location>" region user

    # title-format: Verify the privacy notice on user form for <Location> region
    Examples:
      | GymLocation  | Gym                 | Location     |
      | Glendale, CA | Glendale            | California   |
      | Seattle, WA  | Seattle (E Madison) | Washington   |
      | Woodbury, MN | Woodbury (Test2)    | Other States |

  @Regression @AFW-1330 @TC-23455
  Scenario: Verify clicking California Residents link opens a new tab and scrolls to the section
    Given The user searches for the location "Glendale, CA" in the location search
    When The user selects the gym "Glendale" from the gym search results
    And The user clicks the "California Residents Notice" link
    Then The link is opened in a new tab and the page is scrolled to the California Residents section

  @Regression @AFW-1330 @TC-23456 @TC-23457 @TC-23458
  Scenario Outline: Verify clicking links in user form opens a new tab
    Given The user searches for the location "Woodbury, MN" in the location search
    When The user selects the gym "Oakdale" from the gym search results
    And The user clicks the "<Link>" link
    Then The link is opened in a new tab

    # title-format: Verify clicking the <Link> link in user form opens a new tab
    Examples:
      | Link                 |
      | Terms & Conditions   |
      | Privacy Notice       |
      | Text Messaging Terms |

  #Book-A-Tour-Addon
  @Regression @AFW-1330 @TC-23304
  Scenario: Displays error message when the user leaves the date selection empty in schedule picker
    Given The user searches for the location "Woodbury, MN" in the location search
    And The user selects the gym "Oakdale" from the gym search results
    And The user fills the form with valid data
    And The user submits the form
    When The user leaves the date selection empty in the schedule picker
    Then The error message "This value is required." is displayed for the date selection field

  @Regression @AFW-1330 @TC-23305
  Scenario: Displays error message when the user leaves the time selection empty in schedule picker
    Given The user searches for the location "Woodbury, MN" in the location search
    And The user selects the gym "Oakdale" from the gym search results
    And The user fills the form with valid data
    And The user submits the form
    When The user selects the date in the schedule picker
    And The user leaves the time selection empty in the schedule picker
    Then The error message "This value is required." is displayed for the time selection field

  @Regression @AFW-1330 @TC-23306
  Scenario: Time slot message is displayed when no date is selected
    Given The user searches for the location "Woodbury, MN" in the location search
    And The user selects the gym "Oakdale" from the gym search results
    And The user fills the form with valid data
    When The user submits the form
    Then The time slot message "Select a date to view available time slots." is displayed

  @Regression @AFW-1330 @TC-23307
  Scenario: Successfully complete a gym tour booking from location search to confirmation
    Given The user searches for the location "Woodbury, MN" in the location search
    And The user selects the gym "Oakdale" from the gym search results
    When The user submits the form with valid data
    And The user selects a date and time in the schedule picker
    Then The booking confirmation message and appointment details is displayed
    And Invite a friend section is "displayed"
    And The Add to Calendar button is visible
    And Clicking Google option opens the calendar in new tab

  @Regression @AFW-1330 @TC-25160
  Scenario: Redirect to Try Us Free page from Local Gym page
    Given The user is on "Local Gym" page
    When The user clicks the Try Us Free button in the navbar
    Then The user should be redirected to the Try Us Free form for that gym

