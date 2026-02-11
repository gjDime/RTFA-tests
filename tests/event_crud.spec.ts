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
    lastName: "CRUD",
    email: `admin_crud_${timestamp}@example.com`,
    pass: "Password123!",
    isPresenter: true,
  };
  await registerPage.goto();
  await registerPage.registerUser(user);
  await expect(page).toHaveURL(/.*login/);
  return user;
}

test.describe("Event CRUD Operations", () => {
  test.beforeEach(async ({ page }) => {
    const user = await createAdmin(page);
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(user.email, user.pass);
  });

  test("create an event", async ({ page }) => {
    const eventPage = new EventPage(page);
    const dashboardPage = new DashboardPage(page);
    const timestamp = Date.now();
    const eventTitle = `Event Create ${timestamp}`;
    const futureDate = dayjs().add(1, "day").format("MM/DD/YYYY hh:mm A");

    await test.step("Create Event", async () => {
      await eventPage.gotoCreate();
      await eventPage.fillEventDetails(eventTitle, "Description", futureDate);
      await eventPage.fillQuizDetails("Quiz", "Desc", false);
      await eventPage.publish();
    });

    await test.step("Verify Event Creation", async () => {
      const card = await dashboardPage.findEventCard(eventTitle);
      expect(card).not.toBeNull();
      await expect(card!).toBeVisible();
    });
  });

  test("update an existing event", async ({ page }) => {
    const eventPage = new EventPage(page);
    const dashboardPage = new DashboardPage(page);
    const timestamp = Date.now();
    const eventTitle = `Event Update ${timestamp}`;
    const futureDate = dayjs().add(1, "day").format("MM/DD/YYYY hh:mm A");

    await test.step("Setup: Create Event", async () => {
      await eventPage.gotoCreate();
      await eventPage.fillEventDetails(eventTitle, "Description", futureDate);
      await eventPage.fillQuizDetails("Quiz", "Desc", false);
      await eventPage.publish();
    });

    const updatedTitle = `${eventTitle} Updated`;
    await test.step("Update Event", async () => {
      await dashboardPage.editEvent(eventTitle);
      await eventPage.fillEventDetails(updatedTitle, "Description Updated");
      await eventPage.publish();
    });

    await test.step("Verify Update", async () => {
      const card = await dashboardPage.findEventCard(updatedTitle);
      expect(card).not.toBeNull();
      await expect(card!).toBeVisible();
    });
  });

  test("delete an existing event", async ({ page }) => {
    const eventPage = new EventPage(page);
    const dashboardPage = new DashboardPage(page);
    const timestamp = Date.now();
    const eventTitle = `Event Delete ${timestamp}`;
    const futureDate = dayjs().add(1, "day").format("MM/DD/YYYY hh:mm A");

    await test.step("Setup: Create Event", async () => {
      await eventPage.gotoCreate();
      await eventPage.fillEventDetails(eventTitle, "Description", futureDate);
      await eventPage.fillQuizDetails("Quiz", "Desc", false);
      await eventPage.publish();
    });

    await test.step("Delete Event", async () => {
      await dashboardPage.deleteEvent(eventTitle);
    });

    await test.step("Verify Deletion", async () => {
      await page.reload();
      const cardAfterDelete = await dashboardPage.findEventCard(eventTitle);
      expect(cardAfterDelete).toBeNull();
    });
  });
});
