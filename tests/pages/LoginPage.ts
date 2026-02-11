import { Page, Locator, expect } from "@playwright/test";


export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly registerLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.getByLabel("Email");
    this.passwordInput = page.getByLabel("Password");
    this.loginButton = page.getByRole("button", { name: "Login" });
    this.registerLink = page.getByRole("link", { name: "Register" });
  }

  async goto() {
    await this.page.goto("/login");
  }

  async fillCredentials(email: string, pass: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(pass);
  }

  async submit() {
    await this.loginButton.click();
  }

  async login(email: string, pass: string) {
    await this.fillCredentials(email, pass);
    await this.submit();
    await expect(this.page).not.toHaveURL(/.*login/);
  }

  async navigateToRegister() {
    await this.registerLink.click();
    await expect(this.page).toHaveURL(/.*register/);
  }
}
