export interface ProspectResponse {
  prospect: {
    externalSystemId: {
      id: string;
      vendorName?: string;
    };
    firstName: string;
    lastName: string;
    email: string;
    mobilePhone: string;
  };
}

export interface GymAddress {
  address1: string;
  city: string;
  state: string;
  country: string;
  state_abbr: string;
  country_abbr: string;
  postal_code: string;
}

export interface GymLocation {
  id: string;
  name: string;
  status: string;
  address: GymAddress;
  latitude: number;
  longitude: number;
  location_number: string;
  phone_number: string;
}

export interface SearchLocationsResponse {
  items: GymLocation[];
}

export interface ProspectRequest {
  workflowName: string;
  prospectData: {
    originSource: string;
    userOrigin?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    mobilePhone?: string;
    homePhone?: string;
    addressData?: {
      city?: string;
      stateProvince?: string;
      country?: string;
      zip?: string;
      address?: string;
      address2?: string;
    };
    leadProperties?: {
      location_id?: string;
      channelmix_conv_id?: string;
    };
    isLocalResident?: boolean;
    note?: string;
  };
  websiteHomeUrl?: string;
  cultureCode?: string;
  sendConfirmationEmails?: boolean;
}

export interface ReferralResponse {
  redeemUrl: string;
  code: string;
}