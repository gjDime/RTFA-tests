import { test, expect, Page } from "@playwright/test";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { EventPage } from "./pages/EventPage";
import { ResponsePage } from "./pages/ResponsePage";
import { DashboardPage } from "./pages/DashboardPage";
import dayjs from "dayjs";

async function createUser(page: Page, prefix: string, isPresenter: boolean) {
  const registerPage = new RegisterPage(page);
  const timestamp = Date.now();
  const user = {
    firstName: prefix,
    lastName: "User",
    email: `${prefix}_${timestamp}@example.com`,
    pass: "Password123!",
    isPresenter,
  };
  await registerPage.goto();
  await registerPage.registerUser(user);
  await expect(page).toHaveURL(/.*login/);
  return user;
}

test.describe("Event Flow & Real-time SignalR", () => {
  test("invited user submits response and admin sees it in real-time", async ({
    browser,
  }) => {
    const adminContext = await browser.newContext();
    const userContext = await browser.newContext();
    const adminPage = await adminContext.newPage();
    const userPage = await userContext.newPage();

    let adminUser: { firstName: string; email: string; pass: string };
    let normalUser: { firstName: string; email: string; pass: string };
    let eventId: string | undefined;
    const eventTitle = "Real-time Test Event " + Date.now();

    await test.step("1. Auth Setup", async () => {
      adminUser = await createUser(adminPage, "admin", true);
      normalUser = await createUser(userPage, "attendee", false);

      const loginPageAdmin = new LoginPage(adminPage);
      await loginPageAdmin.goto();
      await loginPageAdmin.login(adminUser.email, adminUser.pass);

      const loginPageUser = new LoginPage(userPage);
      await loginPageUser.goto();
      await loginPageUser.login(normalUser.email, normalUser.pass);
    });

    await test.step("2. Admin Creates Event", async () => {
      const eventPage = new EventPage(adminPage);
      await eventPage.gotoCreate();

      const futureDate = dayjs().add(1, "month").format("MM/DD/YYYY hh:mm A");

      await eventPage.fillEventDetails(
        eventTitle,
        "Testing SignalR sync",
        futureDate,
      );
      await eventPage.fillQuizDetails("Live Quiz", "Please answer", true);

      await eventPage.addMCQuestion("What is your favorite color?", [
        "Red",
        "Blue",
      ]);

      await eventPage.addTextQuestion("Describe your feeling", "Happy");

      await eventPage.publish();
    });

    await test.step("3. Admin opens Event", async () => {
      await expect(adminPage).toHaveURL(/\/dashboard/);

      const dashboardPage = new DashboardPage(adminPage);
      await dashboardPage.openEvent(eventTitle);

      const eventUrl = adminPage.url();
      eventId = eventUrl.split("/").pop();
      expect(eventId).toBeDefined();
    });

    await test.step("4. Admin waits on Responses Tab", async () => {
      const responsePageAdmin = new ResponsePage(adminPage);
      await responsePageAdmin.navigateToResponses();
    });

    await test.step("5. User joins Event & Submits Response", async () => {
      const responsePageUser = new ResponsePage(userPage);

      if (!eventId) throw new Error("Event ID not found");

      await responsePageUser.goto(eventId);
      await responsePageUser.navigateToQuiz();

      await responsePageUser.selectMCAnswer(
        "What is your favorite color?",
        "Blue",
      );
      await responsePageUser.fillTextAnswer("Describe your feeling", "Excited");

      await responsePageUser.submit();
    });

    await test.step("6. Verify Real-time Update", async () => {
      await expect(adminPage.locator("table")).toHaveCount(2);

      const textQuestionCard = adminPage
        .locator(".MuiCard-root")
        .filter({ hasText: "Describe your feeling" })
        .last();
      await expect(textQuestionCard).toBeVisible();

      await expect(
        textQuestionCard.getByRole("cell", { name: "Excited" }).first(),
      ).toBeVisible();

      await expect(
        textQuestionCard.getByRole("cell", { name: normalUser.firstName }),
      ).toBeVisible();
    });

    await adminContext.close();
    await userContext.close();
  });
});
