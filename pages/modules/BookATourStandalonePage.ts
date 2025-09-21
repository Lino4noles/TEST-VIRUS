import { Page } from '@playwright/test';
import { LocationSearchPage } from '@pages/common/LocationSearchPage';
import { UserFormPage } from '@pages/common/UserFormPage';
import { BookATourPage } from '@pages/common/BookATourPage';
import { LocalGymPage } from '@pages/common/LocalGymPage';

export class BookATourStandalonePage {
  readonly locationSearch: LocationSearchPage;
  readonly userForm: UserFormPage;
  readonly bookATour: BookATourPage;
  readonly localGym: LocalGymPage;

  constructor(page: Page) {
    this.locationSearch = new LocationSearchPage(page, 'book-a-tour-iframe');
    this.userForm = new UserFormPage(page, 'book-a-tour-iframe');
    this.bookATour = new BookATourPage(page, 'book-a-tour-iframe');
    this.localGym = new LocalGymPage(page);
  }
}
