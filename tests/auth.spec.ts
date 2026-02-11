import { test, expect } from "@playwright/test";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";

test.describe("Authentication", () => {
  test("should register a new user successfully", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const registerPage = new RegisterPage(page);
    const timestamp = Date.now();
    const user = {
      firstName: "Test",
      lastName: "User",
      email: `testuser_${timestamp}@example.com`,
      pass: "Password123!",
      isPresenter: false,
    };

    await test.step("Navigate to Register page", async () => {
      await loginPage.goto();
      await loginPage.navigateToRegister();
    });

    await test.step("Register user", async () => {
      await registerPage.registerUser(user);
      await expect(page).toHaveURL(/.*login/);
    });
  });

  test("should login successfully with valid credentials", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const registerPage = new RegisterPage(page);
    const timestamp = Date.now();
    const user = {
      firstName: "Login",
      lastName: "Test",
      email: `logintest_${timestamp}@example.com`,
      pass: "Password123!",
      isPresenter: true,
    };

    await test.step("Register user (Pre-requisite)", async () => {
      await registerPage.goto();
      await registerPage.registerUser(user);
      await expect(page).toHaveURL(/.*login/);
    });

    await test.step("Login with new user", async () => {
      await loginPage.goto();
      await loginPage.login(user.email, user.pass);
    });
  });

  test.describe("Edge Cases", () => {
    test("should show error when registration passwords do not match", async ({
      page,
    }) => {
      const registerPage = new RegisterPage(page);
      await registerPage.goto();

      await registerPage.fillRegisterForm({
        firstName: "Mismatch",
        lastName: "Tester",
        email: "mismatch@example.com",
        pass: "Password123!",
        isPresenter: false,
      });
      await page
        .getByPlaceholder("Confirm your password")
        .fill("DifferentPass123!");
      await registerPage.submit();

      await expect(page.getByText("Passwords must match!")).toBeVisible();
      await expect(page).toHaveURL(/.*register/);
    });

    test("should show error when logging in with non-existent user", async ({
      page,
    }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();

      const randomEmail = `nonexistent_${Date.now()}@example.com`;
      await loginPage.fillCredentials(randomEmail, "Password123!");
      await loginPage.submit();

      await expect(page.getByText("User not found.")).toBeVisible();
    });

    test("should show error when logging in with incorrect password", async ({
      page,
    }) => {
      const loginPage = new LoginPage(page);
      const registerPage = new RegisterPage(page);

      const timestamp = Date.now();
      const validUser = {
        firstName: "Valid",
        lastName: "User",
        email: `valid_${timestamp}@example.com`,
        pass: "CorrectPassword123!",
        isPresenter: false,
      };

      await test.step("Setup: Register User", async () => {
        await registerPage.goto();
        await registerPage.registerUser(validUser);
        await expect(page).toHaveURL(/.*login/);
      });

      await test.step("Login with wrong password", async () => {
        await loginPage.goto();
        await loginPage.fillCredentials(validUser.email, "WrongPassword!");
        await loginPage.submit();
      });

      await expect(page.getByText("Incorrect password")).toBeVisible();
    });

    test("should show error when registering an existing user", async ({
      page,
    }) => {
      const registerPage = new RegisterPage(page);

      const timestamp = Date.now();
      const user = {
        firstName: "Duplicate",
        lastName: "User",
        email: `duplicate_${timestamp}@example.com`,
        pass: "Password123!",
        isPresenter: false,
      };

      await test.step("First Registration", async () => {
        await registerPage.goto();
        await registerPage.registerUser(user);
        await expect(page).toHaveURL(/.*login/);
      });

      await test.step("Duplicate Registration", async () => {
        await registerPage.goto();
        await registerPage.fillRegisterForm(user);
        await registerPage.submit();
      });

      await expect(page.locator("text=is already taken").first()).toBeVisible();
    });
  });
});
