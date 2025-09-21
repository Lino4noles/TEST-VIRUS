import { Page } from '@playwright/test';
import { UserFormPage } from '@pages/common/UserFormPage';
import { BookATourPage } from '@pages/common/BookATourPage';
import { ConfirmationScreenPage } from '@pages/common/ConfirmationScreenPage';

export class LocalOfferPage {
  readonly userForm: UserFormPage;
  readonly bookATour: BookATourPage;
  readonly confirmationScreen: ConfirmationScreenPage;

  constructor(page: Page) {
    this.userForm = new UserFormPage(page, 'local-offer-iframe');
    this.bookATour = new BookATourPage(page, 'book-a-tour-iframe');
    this.confirmationScreen = new ConfirmationScreenPage(page);
  }
}
