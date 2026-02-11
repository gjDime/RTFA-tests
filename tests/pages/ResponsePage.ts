import { Page, Locator, expect } from "@playwright/test";

export class ResponsePage {
  readonly page: Page;
  readonly submitButton: Locator;
  readonly overviewTab: Locator;
  readonly quizTab: Locator;
  readonly responsesTab: Locator;

  constructor(page: Page) {
    this.page = page;
    this.submitButton = page.getByRole("button", { name: "Submit" });
    this.overviewTab = page.getByRole("tab", { name: /OVERVIEW/i });
    this.quizTab = page.getByRole("tab", { name: /QUIZ/i });
    this.responsesTab = page.getByRole("tab", { name: /RESPONSES/i });
  }

  async goto(eventId: string) {
    await this.page.goto(`/event/${eventId}`);
  }

  async navigateToQuiz() {
    await this.quizTab.click();
  }

  async navigateToResponses() {
    await this.responsesTab.click();
  }

  async fillTextAnswer(questionText: string, answer: string) {
    const questionCard = this.page
      .locator(".MuiCard-root")
      .filter({ hasText: questionText })
      .first();
    await questionCard.getByPlaceholder("Type your answer...").fill(answer);
  }

  async selectMCAnswer(questionText: string, optionText: string) {
    const questionCard = this.page
      .locator(".MuiCard-root")
      .filter({ hasText: questionText })
      .first();
    await questionCard.getByLabel(optionText).check();
  }

  async submit() {
    await this.submitButton.click();
  }

  async verifyResponseReceived(userInitial: string, answerText: string) {
    await expect(
      this.page.getByRole("cell", { name: answerText }),
    ).toBeVisible();
  }
}
