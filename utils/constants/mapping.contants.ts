import messages from '@resources/en-us.json'

export const BOOKING_MESSAGES: Record<string, string> = {
  "try us free": messages.bookingConfirmationMessage.tryUsFree,
  "try us free apple fitness free trial": messages.bookingConfirmationMessage.appleFitnessPlusFreeTrial,
  "try us free apple fitness plus subscriber": messages.bookingConfirmationMessage.appleFitnessPlusSubscriber,
  "book a tour standalone": messages.bookingConfirmationMessage.bookATourStandalone,
  "local offer": messages.bookingConfirmationMessage.tryUsFree,
  "membership inquiry": messages.bookingConfirmationMessage.membershipInquiry
};

export const VARIANT_MAP: Record<string, string> = {
  "try us free": "addon",
  "try us free apple fitness free trial": "fitnessPlusNew",
  "try us free apple fitness plus subscriber": "fitnessPlus",
  "book a tour standalone": "standalone",
  "local offer": "addon",
  "membership inquiry": "addon"
};

export const WORKFLOW_NAME_MAP: Record<string, string> = {
  "try us free": "contact-nday",
  "try us free apple fitness free trial": "nday-fplus-prospect",
  "try us free apple fitness plus subscriber": "fplus-offer-prospect",
  "book a tour standalone": "contact-nday",
  "membership inquiry": "membership-inquiry",
};


export const LEAD_SOURCE_CODE_MAP: Record<string, string[]> = {
  "try us free": ["Web-1day-1", "Web-7day-7"],
  "try us free apple fitness free trial": ["Web-1day-FitnessPlus", "Web-7day-FitnessPlus"],
  "try us free apple fitness plus subscriber": ["Web-FitnessPlusSubscriber"],
  "book a tour standalone": ["Web-VisitScheduled"],
  "membership inquiry": ["Web-PreMembership"]
};

export const LOCAL_OFFER_WORKFLOW_MAP: Record<string, string> = {
  join_get_30_days_free: "local-offer-join-and-get-thirty-days-free",
  free_training_session: "local-offer-free-training-session",
  free_month_training: "local-offer-free-month-training",
  fifty_dollars_off_training: "local-offer-fifty-dollars-off-training",
  seven_day_group_training_pass: "local-offer-seven-day-group-training",
  free_training_experience: "local-offer-free-training-experience",
  free_7_day_pass: "local-offer-free-seven-day-pass",
  twenty_one_day_reboot: "local-offer-twenty-one-day-reboot",
  six_week_challenge: "local-offer-six-week-challenge",
  join_get_rest_of_year_free: "local-offer-join-and-get-rest-of-year-free",
  zero_dollar_enrollment: "local-offer-zero-dollars-enrollment",
  founders_rate: "local-offer-founders-rate",
  join_get_summer_free: "local-offer-join-and-get-summer-free",
  join_for_1_dollar: "local-offer-join-for-one-dollar"
};

export const LOCAL_OFFER_LEAD_SOURCE_MAP: Record<string, string[]> = {
  join_get_30_days_free: ["Website-Local-30DayFree"],
  free_training_session: ["Website-Local-TrainingSession"],
  free_month_training: ["Website-Local-OneMonthTraining"],
  fifty_dollars_off_training: ["Website-Local-50OffTraining"],
  seven_day_group_training_pass: ["Website-Local-7DayGroupTraining"],
  free_training_experience: ["Website-Local-TrainingExperience"],
  free_7_day_pass: ["Website-Local-7DayPass"],
  twenty_one_day_reboot: ["Website-Local-21DayReboot"],
  six_week_challenge: ["Website-Local-6WeekChallenge"],
  join_get_rest_of_year_free: ["Website-Local-JoinGetRestOfYear"],
  zero_dollar_enrollment: ["Website-Local-RAMP-0Enrollment"],
  founders_rate: ["Website-Local-RAMP-FoundersRate"],
  join_get_summer_free: ["Website-Local-JoinGetSummerFree"],
  join_for_1_dollar: ["Website-Local-Joinfor1dollar"],
};
