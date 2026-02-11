import { test, expect, Page } from "@playwright/test";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { EventPage } from "./pages/EventPage";
import { DashboardPage } from "./pages/DashboardPage";
import dayjs from "dayjs";

async function createAdmin(page: Page) {
  const registerPage = new RegisterPage(page);
  const timestamp = Date.now();
  const user = {
    firstName: "Admin",
    lastName: "Filter",
    email: `admin_filter_${timestamp}@example.com`,
    pass: "Password123!",
    isPresenter: true,
  };
  await registerPage.goto();
  await registerPage.registerUser(user);
  await expect(page).toHaveURL(/.*login/);
  return user;
}

test.describe("Dashboard Filtering & Tabs", () => {
  let eventTitles: { active: string; past: string; upcoming: string };

  test.beforeEach(async ({ page }) => {
    const user = await createAdmin(page);
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(user.email, user.pass);

    const eventPage = new EventPage(page);
    const timestamp = Date.now();
    eventTitles = {
      active: `Active Event ${timestamp}`,
      past: `Past Event ${timestamp}`,
      upcoming: `Upcoming Event ${timestamp}`,
    };

    const dateFormat = "MM/DD/YYYY hh:mm A";

    const activeStart = dayjs().subtract(1, "day").format(dateFormat);
    const activeEnd = dayjs().add(1, "day").format(dateFormat);

    const pastStart = dayjs().subtract(5, "day").format(dateFormat);
    const pastEnd = dayjs().subtract(1, "day").format(dateFormat);

    const upcomingStart = dayjs().add(1, "day").format(dateFormat);
    const upcomingEnd = dayjs().add(7, "day").format(dateFormat);

    await test.step("Create Active Event", async () => {
      await eventPage.gotoCreate();
      await eventPage.fillEventDetails(
        eventTitles.active,
        "Active Desc",
        activeEnd,
        activeStart,
      );
      await eventPage.fillQuizDetails("Quiz", "Desc", false);
      await eventPage.publish();
    });

    await test.step("Create Past Event", async () => {
      await eventPage.gotoCreate();
      await eventPage.fillEventDetails(
        eventTitles.past,
        "Past Desc",
        pastEnd,
        pastStart,
      );
      await eventPage.fillQuizDetails("Quiz", "Desc", false);
      await eventPage.publish();
    });

    await test.step("Create Upcoming Event", async () => {
      await eventPage.gotoCreate();
      await eventPage.fillEventDetails(
        eventTitles.upcoming,
        "Upcoming Desc",
        upcomingEnd,
        upcomingStart,
      );
      await eventPage.fillQuizDetails("Quiz", "Desc", false);
      await eventPage.publish();
    });
  });

  test("should filter events by status tabs", async ({ page }) => {
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();

    await test.step("Check ACTIVE Tab", async () => {
      await dashboardPage.activeTab.click();
      await expect(page.getByText(eventTitles.active)).toBeVisible();
      await expect(page.getByText(eventTitles.upcoming)).not.toBeVisible();
      await expect(page.getByText(eventTitles.past)).not.toBeVisible();
    });

    await test.step("Check UPCOMING Tab", async () => {
      await dashboardPage.upcomingTab.click();
      await expect(page.getByText(eventTitles.upcoming)).toBeVisible();
      await expect(page.getByText(eventTitles.active)).not.toBeVisible();
      await expect(page.getByText(eventTitles.past)).not.toBeVisible();
    });

    await test.step("Check PAST Tab", async () => {
      await dashboardPage.pastTab.click();
      await expect(page.getByText(eventTitles.past)).toBeVisible();
      await expect(page.getByText(eventTitles.active)).not.toBeVisible();
      await expect(page.getByText(eventTitles.upcoming)).not.toBeVisible();
    });
  });

  test("should filter events by search query", async ({ page }) => {
    const dashboardPage = new DashboardPage(page);
    await dashboardPage.goto();

    await test.step("Search for Active Event", async () => {
      await dashboardPage.activeTab.click();

      await dashboardPage.searchInput.fill("Active");
      await expect(page.getByText(eventTitles.active)).toBeVisible();
    });

    await test.step("Search for Non-existent Event", async () => {
      await dashboardPage.searchInput.fill("NonExistentTermXYZ");
      await expect(page.getByText(eventTitles.active)).not.toBeVisible();
    });
  });
});
