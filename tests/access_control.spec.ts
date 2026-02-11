import { test, expect, Page } from "@playwright/test";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { DashboardPage } from "./pages/DashboardPage";

async function createRegularUser(page: Page) {
  const registerPage = new RegisterPage(page);
  const timestamp = Date.now();
  const user = {
    firstName: "Regular",
    lastName: "User",
    email: `regular_user_${timestamp}@example.com`,
    pass: "Password123!",
    isPresenter: false,
  };
  await registerPage.goto();
  await registerPage.registerUser(user);
  await expect(page).toHaveURL(/.*login/);
  return user;
}

test.describe("Access Control", () => {
  test("should restrict create event access for regular users", async ({
    page,
  }) => {
    const user = await createRegularUser(page);
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(user.email, user.pass);

    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();

    await expect(
      page.getByRole("button", { name: "Create an Event" }),
    ).not.toBeVisible();

    await page.goto("/create");

    await expect(page.getByText("Run engaging events.")).toBeVisible();
    await expect(
      page.getByPlaceholder("Enter the title here..."),
    ).not.toBeVisible();
  });
});
