import { Page, Request, Response } from '@playwright/test';
import { API_PATHS, TIMEOUTS } from '@utils/constants/index';
import { Helpers } from './helpers';
import { ReferralResponse } from '@type/api-types';

export class NetworkUtils {

  static async abortRequest(page: Page, urlPath: string): Promise<void> {
    try {
      await page.route('**/*', route => {
        if (route.request().url().includes(urlPath)) {
          return route.abort();
        }
        return route.continue();
      });
    } catch (error) {
      throw new Error(`Failed to abort request for [${urlPath}]: ${error}`);
    }
  }

  private static async waitForMatchingResponse(
    page: Page,
    resourceName: string,
    timeout: number = TIMEOUTS.LONG
  ): Promise<Response> {
    try {
      const response = await page.waitForResponse(
        resp =>
          resp.url().includes(resourceName) &&
          resp.status() !== 308,
        { timeout }
      );
      return response;
    } catch {
      throw new Error(`Response for [${resourceName}] not received within ${timeout}ms.`);
    }
  }

  private static async waitForMatchingRequest(
    page: Page,
    resourceName: string,
    timeout: number = TIMEOUTS.LONG
  ): Promise<Request> {
    try {
      const request = await page.waitForRequest(
        req => req.url().includes(resourceName),
        { timeout }
      );
      return request;
    } catch {
      throw new Error(`Request for [${resourceName}] not received within ${timeout}ms.`);
    }
  }

  static async getStatusCode(
    page: Page,
    resourceName: string,
    timeout: number = TIMEOUTS.LONG
  ): Promise<number> {
    const response = await this.waitForMatchingResponse(page, resourceName, timeout);
    return response.status();
  }

  static async getRequestHeaders(
    page: Page,
    resourceName: string,
    timeout: number = TIMEOUTS.LONG
  ): Promise<Record<string, string>> {
    const request = await this.waitForMatchingRequest(page, resourceName, timeout);
    return request.headers();
  }

  static async getResponseHeaders(
    page: Page,
    resourceName: string,
    timeout: number = TIMEOUTS.LONG
  ): Promise<Record<string, string>> {
    const response = await this.waitForMatchingResponse(page, resourceName, timeout);
    return response.headers();
  }

  static async getResponseBody<T>(
    page: Page,
    resourceName: string,
    timeout: number = TIMEOUTS.LONG
  ): Promise<T> {
    const response = await this.waitForMatchingResponse(page, resourceName, timeout);
    try {
      const contentType = response.headers()['content-type'];
      if (!contentType?.includes('application/json')) {
        throw new Error('Expected JSON response');
      }
      return await response.json();
    } catch (error) {
      throw new Error(`Failed to parse response body: ${error}`);
    }
  }

  static getRefererDomain(): string {
    const environments: Record<string, string> = {
      PROD: 'react.anytimefitness.com',
      UAT: 'uat-react.anytimefitness.com',
      SIT: 'sit-react.anytimefitness.com',
    };
    const envKey = process.env.NODE_ENV ?? '';
    const env = environments[envKey];

    if (!env) throw new Error(`Unsupported or undefined NODE_ENV: ${env}`);

    return env;
  }

  static async isGTMEventFired(
    page: Page,
    eventName: string,
    timeout: number = TIMEOUTS.LONG
  ): Promise<boolean> {
    try {
      const baseUrl =
        process.env.NODE_ENV === "PROD"
          ? "https://analytics.google.com/g/collect"
          : "https://www.google-analytics.com/g/collect?v";

      const request = await page.waitForRequest(
        req =>
          req.url().includes(baseUrl) &&
          req.url().includes(`en=${eventName}`),
        { timeout }
      );
      return request !== null && request !== undefined;
    } catch {
      return false;
    }
  }

  static async isBookATourVariantFired(
    page: Page,
    pageName: string,
    timeout: number = TIMEOUTS.LONG
  ): Promise<boolean> {
    try {
      const expectedVariant = Helpers.getBookATourVariant(pageName);
      const request = await page.waitForRequest(
        req =>
          req.url().includes('/book-a-tour/') &&
          req.url().includes(`variant=${expectedVariant}`),
        { timeout }
      );
      return request !== null && request !== undefined;
    } catch {
      return false;
    }
  }


  static waitForStatusCodeAndHeaders(page: Page, url: string) {
    const statusCodePromise = this.getStatusCode(page, url);
    const headersPromise = this.getRequestHeaders(page, url);

    return {
      statusCodePromise,
      requestHeadersPromise: headersPromise
    };
  }

  static waitForStatusCodeHeadersAndBody<T>(page: Page, url: string) {
    const statusCodePromise = this.getStatusCode(page, url);
    const headersPromise = this.getRequestHeaders(page, url);
    const bodyPromise = this.getResponseBody<T>(page, url);

    return {
      statusCodePromise,
      requestHeadersPromise: headersPromise,
      responseBodyPromise: bodyPromise
    };
  }

  static async getRequestBody<T>(
    page: Page,
    resourceName: string,
    timeout: number = TIMEOUTS.LONG
  ): Promise<T> {
    try {
      const request = await this.waitForMatchingRequest(page, resourceName, timeout);

      if (request.method() !== 'POST') {
        throw new Error(`Expected POST request for [${resourceName}], but got ${request.method()}`);
      }

      const postData = request.postData();
      if (!postData) {
        throw new Error(`No postData found for [${resourceName}] request`);
      }

      const contentType = request.headers()['content-type'];
      if (contentType && !contentType.includes('application/json')) {
        throw new Error(`Expected JSON request for [${resourceName}], got ${contentType}`);
      }

      return JSON.parse(postData) as T;
    } catch (error) {
      throw new Error(`Failed to parse request body for [${resourceName}]: ${error}`);
    }
  }

  static async getReferralCode(
    page: Page,
    timeout: number = TIMEOUTS.LONG
  ): Promise<string> {
    try {
      const responseBody = await this.getResponseBody<ReferralResponse>(
        page,
        API_PATHS.REFERRALS_REQUEST,
        timeout
      );

      if (!responseBody.code) {
        throw new Error("referral code not found in /referrals response");
      }

      return responseBody.code;
    } catch (error) {
      throw new Error(`Failed to get referral code: ${error}`);
    }
  }
}