import test, { Page, Locator, FrameLocator } from '@playwright/test';
import { Helpers } from '@utils/helpers';

export default class BasePage {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  protected get(locator: string): Locator {
    return this.page.locator(locator);
  }

  private getElement(locator: Locator | string): Locator {
    return typeof locator === 'string' ? this.get(locator) : locator;
  }

  async click(locator: Locator | string) {
    const element = this.getElement(locator);
    await element.click();
  }

  async type(locator: Locator | string, text: string) {
    const element = this.getElement(locator);
    await element.fill(text);
  }

  async clearAndType(locator: Locator | string, text: string) {
    const element = this.getElement(locator);
    await element.fill('');
    // Retry if element is still not empty due to race condition
    const currentValue = await element.inputValue();
    if (currentValue !== '') {
      await element.fill('');
    }
    await element.fill(text);
  }

  async getText(locator: Locator | string): Promise<string> {
    const element = this.getElement(locator);
    const rawText = await element.textContent();
    return Helpers.normalizeText(rawText);
  }

  async isVisible(locator: Locator | string): Promise<boolean> {
    const element = this.getElement(locator);
    return await element.isVisible();
  }

  async shortWait(duration: number): Promise<void> {
    await this.page.waitForTimeout(duration);
  }

  async waitForVisible(locator: Locator | string, timeout?: number): Promise<void> {
    const element = this.getElement(locator);
    await element.waitFor({ state: 'visible', timeout });
  }

  protected getIframeById(iframeId: string): FrameLocator {
    return this.page.frameLocator(`#${iframeId}`);
  }

  protected locateElementInsideIframe(iframe: FrameLocator, selector: string): Locator {
    return iframe.locator(selector);
  }

  async isDisplayed(locator: Locator | string): Promise<boolean> {
    const element = this.getElement(locator);
    return await element.isVisible();
  }

  async checkCheckbox(locator: Locator | string): Promise<void> {
    const element = this.getElement(locator);
    if (!(await element.isChecked())) {
      await element.check();
    }
  }

  async uncheckCheckbox(locator: Locator | string): Promise<void> {
    const element = this.getElement(locator);
    if (await element.isChecked()) {
      await element.uncheck();
    }
  }

  async scrollIntoView(locator: Locator): Promise<void> {
    if (await locator.isVisible()) {
      await locator.scrollIntoViewIfNeeded();
    }
  }

  async takeScreenshot(name: string = 'screenshot') {
    const screenshot = await this.page.screenshot();
    await test.info().attach(name, {
      body: screenshot,
      contentType: 'image/png',
    });
  }

  getBrowserName(): string | undefined {
    return this.page.context().browser()?.browserType().name();
  }

  async scrollIntoViewIfWebkit(...locators: Locator[]): Promise<void> {
    if (this.getBrowserName() !== 'webkit') return;

    for (const locator of locators) {
      await locator.evaluate(node => {
        node.scrollIntoView({
          block: 'center',
          inline: 'nearest',
          behavior: 'smooth'
        });
      });

      await locator.page().waitForTimeout(300);

      // Check if element is still not fully in viewport (case: submit button)
      const isVisible = await locator.evaluate(node => {
        const rect = node.getBoundingClientRect();
        return (
          rect.top >= 0 &&
          rect.left >= 0 &&
          rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
          rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
      });

      // If still not visible, force scroll it again
      if (!isVisible) {
        await locator.evaluate(node => {
          node.scrollIntoView({ block: 'end', inline: 'nearest', behavior: 'auto' });
        });
      }
    }
  }

  async forceClick(locator: Locator): Promise<void> {
    const elementHandle = await locator.elementHandle();
    if (!elementHandle) {
      throw new Error('Element not found for force click');
    }
    await elementHandle.evaluate((el: HTMLElement) => el.click());
  }

  async takeElementScreenshotIfWebkit(locator: Locator, name: string = 'element-screenshot') {
    if (this.getBrowserName() !== 'webkit') return;

    await locator.waitFor({ state: 'visible' });

    const screenshot = await locator.screenshot();

    await test.info().attach(name, {
      body: screenshot,
      contentType: 'image/png',
    });
  }
}