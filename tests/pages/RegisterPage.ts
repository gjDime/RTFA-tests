import { Page, Locator, expect } from "@playwright/test";

export class RegisterPage {
  readonly page: Page;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly isPresenterCheckbox: Locator;
  readonly registerButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.firstNameInput = page.getByLabel("First Name");
    this.lastNameInput = page.getByLabel("Last Name");
    this.emailInput = page.getByLabel("Email");
    this.passwordInput = page.locator('input[name="password"]');
    this.confirmPasswordInput = page.locator('input[name="confirmPassword"]');
    this.isPresenterCheckbox = page.getByLabel("Register as Presenter");
    this.registerButton = page.getByRole("button", { name: "Register" });
  }

  async goto() {
    await this.page.goto("/register");
  }

  async fillRegisterForm(user: {
    firstName: string;
    lastName: string;
    email: string;
    pass: string;
    isPresenter: boolean;
  }) {
    await this.firstNameInput.fill(user.firstName);
    await this.lastNameInput.fill(user.lastName);
    await this.emailInput.fill(user.email);
    await this.passwordInput.fill(user.pass);
    await this.confirmPasswordInput.fill(user.pass);

    if (user.isPresenter) {
      if (!(await this.isPresenterCheckbox.isChecked()))
        await this.isPresenterCheckbox.check();
    } else {
      if (await this.isPresenterCheckbox.isChecked())
        await this.isPresenterCheckbox.uncheck();
    }
  }

  async submit() {
    await this.registerButton.click();
  }

  async registerUser(user: {
    firstName: string;
    lastName: string;
    email: string;
    pass: string;
    isPresenter: boolean;
  }) {
    await this.fillRegisterForm(user);
    await this.submit();
  }
}
