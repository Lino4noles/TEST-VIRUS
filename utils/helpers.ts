import { logger } from '@utils/logger';
import { Page } from '@playwright/test';
import { faker } from '@faker-js/faker';
import { SearchLocationsResponse, GymAddress } from '../types/api-types';
import { WEEKDAY_MAP, MONTH_MAP } from '@utils/constants/date.constants';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import {
  BOOKING_MESSAGES,
  VARIANT_MAP,
  WORKFLOW_NAME_MAP,
  LOCAL_OFFER_WORKFLOW_MAP,
  LEAD_SOURCE_CODE_MAP,
  LOCAL_OFFER_LEAD_SOURCE_MAP
} from "@utils/constants/mapping.contants";

export class Helpers {

  static normalizeText(text: string | null | undefined): string {
    if (!text) return '';
    return text.replace(/\s+/g, ' ').trim();
  }

  static getLocationNameFromISO(isoCode?: string): string {
    const isoToLocationNameMap: Record<string, string> = {
      'US-CA': 'california',
      'US-WA': 'washington',
      'US-CT': 'connecticut',
    };

    if (!isoCode) {
      throw new Error('ISO code is required');
    }

    const location = isoToLocationNameMap[isoCode.toUpperCase()];
    if (!location) {
      throw new Error(`No location mapping found for ISO code: ${isoCode}`);
    }
    logger.info(`Mapped ISO code "${isoCode}" to location "${location}"`);
    return location;
  }

  static async isMobileDevice(page: Page): Promise<boolean> {
    const userAgent = await page.evaluate(() => navigator.userAgent);
    return /Mobile|Android|iPhone|iPad/i.test(userAgent);
  }

  static generateRandomString(length: number): string {
    return faker.string.alpha({ length: length });
  }

  static generateRandomEmail(): string {
    return faker.internet.email();
  }

  static generateRandomUSPhone(maxRetries = 20): string | undefined {
    for (let i = 0; i < maxRetries; i++) {
      const raw = faker.phone.number({ style: "national" });
      const parsed = parsePhoneNumberFromString(raw, "US");
      if (parsed?.isValid()) {
        return parsed.number; // "+12025550187"
      }
    }
    return undefined;
  }

  static generateRandomUSZipCode(): string {
    return faker.location.zipCode('#####');
  }

  static formatAppointmentDetails(scheduledDate: string, scheduledTime: string): string {
    const weekdayAbbr = scheduledDate.slice(0, 3).toUpperCase();
    const monthAbbr = scheduledDate.slice(3, 6);
    const day = scheduledDate.slice(6);

    const fullWeekday = WEEKDAY_MAP[weekdayAbbr];
    const fullMonth = MONTH_MAP[monthAbbr];

    const formattedTime = scheduledTime.replace(/^0/, '');

    return `${fullWeekday}, ${fullMonth} ${day} at ${formattedTime}`;
  }

  static getGymAddressByName(
    response: SearchLocationsResponse,
    gymName: string
  ): GymAddress | undefined {
    return response.items.find(item => item.name === gymName)?.address;
  }

  static getBookingConfirmationMessage(pageName: string): string {
    const message = BOOKING_MESSAGES[pageName];
    if (!message) throw new Error(`Unsupported or undefined pageName: ${pageName}`);
    return message;
  }

  static getBookATourVariant(pageName: string): string {
    const variant = VARIANT_MAP[pageName.toLowerCase()];
    if (!variant) throw new Error(`No variant found for pageName: ${pageName}`);
    return variant;
  }

  static getWorkFlowName(pageName: string, localOffer?: string): string {
    if (pageName.toLowerCase() === "local offer" && localOffer) {
      const normalizedOffer = localOffer.trim().toLowerCase();
      const localWorkflow = LOCAL_OFFER_WORKFLOW_MAP[normalizedOffer];
      if (!localWorkflow) throw new Error(`No workflow name found for local offer: ${localOffer}`);
      return localWorkflow;
    }

    const workflowName = WORKFLOW_NAME_MAP[pageName.toLowerCase()];
    if (!workflowName) throw new Error(`No workflow name found for pageName: ${pageName}`);
    return workflowName;
  }

  static getLeadSourceCode(pageName: string, localOffer?: string): string[] {
    if (pageName.toLowerCase() === "local offer" && localOffer) {
      const normalizedOffer = localOffer.trim().toLowerCase();
      const localLeadSources = LOCAL_OFFER_LEAD_SOURCE_MAP[normalizedOffer];
      if (!localLeadSources) throw new Error(`No lead source code found for local offer: ${localOffer}`);
      return localLeadSources;
    }

    const leadSourceCodes = LEAD_SOURCE_CODE_MAP[pageName.toLowerCase()];
    if (!leadSourceCodes) throw new Error(`No lead source code found for pageName: ${pageName}`);
    return leadSourceCodes;
  }

  static getRandomElement = <T>(arr: T[]): T => {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  static normalizeQuotes(text: string): string {
    return text.replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
  }
  static isCorrectEnvironmentUrl(url: string): boolean {
    const domains: Record<string, string> = {
      SIT: 'sit.anytimefitness.com',
      UAT: 'uat.anytimefitness.com',
      PROD: 'www.anytimefitness.com',
    };
    const envKey = process.env.NODE_ENV ?? '';
    const expectedDomain = domains[envKey];
    if (!expectedDomain) {
      throw new Error(`Unsupported or undefined NODE_ENV: ${envKey}`);
    }
    try {
      const parsedUrl = new URL(url);
      return parsedUrl.hostname === expectedDomain;
    } catch {
      return false;
    }
  }
};
