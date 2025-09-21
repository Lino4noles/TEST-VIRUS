export const TIMEOUTS = {
  SHORT: 15000,
  MEDIUM: 30000,
  LONG: 120000,
  EXTRA_LONG: 240000,
} as const;

export const PATHS = {
  BOOK_TOUR_STANDALONE: '/schedule-an-appointment-online',
  TRY_US_FREE: '/try-us-free',
  FIND_GYM: '/find-gym',
  APPLE_FITNESS_FREE_TRIAL_OFFER: '/apple-fitness-offer',
  LOCAL_GYM: '/locations/woodbury-minnesota-9993999',
  APPLE_FITNESS_PLUS_SUBSCRIBER: '/apple-fitness-plus-subscriber',
  MEMBERSHIP_INQUIRY: '/membership-inquiry'
} as const;

export const API_PATHS = {
  SEARCH_LOCATIONS_REQUEST: '/api/search-locations',
  CLUB_PROFILE_REQUEST: '/api/clubs',
  PROSPECTS_REQUEST: '/api/prospects',
  CONFIRM_APPOINTMENT_REQUEST: '/api/scheduling/book-appointment',
  SCHEDULING_AVAILABILITIES_REQUEST: (clubId: string | number) =>
    `/api/scheduling/${clubId}/availabilities`,
  REFERRALS_REQUEST: '/referrals'
} as const;

export const GTM_EVENT = {
  FORM_SUCCESS: 'form_success',
  TOUR_APPOINTMENT_SCHEDULED: 'tour_appointment_scheduled',
  FORM_LOADED: 'form_loaded'
} as const;

export const LOCAL_OFFER_ROUTES = {
  OPEN: {
    join_get_30_days_free: '/offer/local/30-days-free',
    free_training_session: '/offer/local/training-session',
    fifty_dollars_off_training: '/offer/local/50-off-training',
    seven_day_group_training_pass: '/offer/local/7-day-group-training-pass',
    join_get_rest_of_year_free: '/offer/local/join-get-rest-year-free',
    free_7_day_pass: '/offer/local/free-7-day-pass',
    twenty_one_day_reboot: '/offer/local/21-day-reboot',
    free_month_training: '/offer/local/1-month-training',
    join_get_summer_free: '/offer/local/join-get-summer-free',
    six_week_challenge: '/offer/local/6-week-challenge',
    free_training_experience: '/offer/local/free-training-experience',
    join_for_1_dollar: '/offer/local/join-for-1-dollar',
  },
  PRESALE: {
    zero_dollar_enrollment: '/offer/local/0-enrollment',
    founders_rate: '/offer/local/founders-rate',
    free_training_experience: '/offer/local/free-training-experience',
    join_for_1_dollar: '/offer/local/join-for-1-dollar',
  },
} as const;