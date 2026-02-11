import { Page, Locator, expect } from "@playwright/test";

export class EventPage {
  readonly page: Page;
  readonly titleInput: Locator;
  readonly startInput: Locator;
  readonly endInput: Locator;
  readonly typeGroup: Locator;
  readonly descriptionInput: Locator;

  readonly quizTitleInput: Locator;
  readonly quizDescriptionInput: Locator;
  readonly publicAnswersCheckbox: Locator;
  readonly addMCButton: Locator;
  readonly addTextButton: Locator;

  readonly publishButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.titleInput = page.getByPlaceholder("Enter the title here...");

    this.startInput = page.getByLabel("Start").first().locator("input");
    this.endInput = page.getByLabel("End").first().locator("input");
    this.descriptionInput = page.getByPlaceholder(
      "Enter the description here...",
    );

    this.quizTitleInput = page.getByPlaceholder("Enter quiz title...");
    this.quizDescriptionInput = page.getByPlaceholder(
      "Enter a description for the question (optional)",
    );
    this.publicAnswersCheckbox = page.getByLabel("Public Answers");
    this.addMCButton = page.getByRole("button", { name: "Multiple Choice" });
    this.addTextButton = page.getByRole("button", { name: "Text" });

    this.typeGroup = page.locator(".MuiToggleButtonGroup-root").first();

    this.publishButton = page.getByRole("button", { name: "Publish" });
  }

  async gotoCreate() {
    await this.page.goto("/create");
  }

  async fillEventDetails(
    title: string,
    desc: string,
    endDate?: string,
    startDate?: string,
  ) {
    await this.titleInput.fill(title);
    await this.titleInput.blur();

    await this.descriptionInput.fill(desc);
    await this.descriptionInput.blur();

    if (startDate) {
      await this.startInput.clear();
      await this.startInput.fill(startDate);
      await this.startInput.press("Tab");
    }

    if (endDate) {
      await this.endInput.clear();
      await this.endInput.fill(endDate);
      await this.endInput.press("Tab");
    }
  }

  async fillQuizDetails(title: string, desc: string, publicAnswers: boolean) {
    await this.quizTitleInput.fill(title);
    await this.quizDescriptionInput.fill(desc);
    if (publicAnswers) {
      if (!(await this.publicAnswersCheckbox.isChecked())) {
        await this.publicAnswersCheckbox.check();
      }
    }
  }

  async addMCQuestion(questionText: string, options: string[]) {
    await this.addMCButton.click();
    const questionContainer = this.page
      .locator(".MuiPaper-root")
      .filter({ hasText: "Multiple Choice" })
      .last();
    await questionContainer.getByLabel("Question").fill(questionText);

    for (const [index, option] of options.entries()) {
      const optionInput = questionContainer
        .getByPlaceholder("Enter the option here...")
        .nth(index);

      if ((await optionInput.count()) === 0) {
        await questionContainer
          .getByRole("button", { name: "Add a new option" })
          .click();
      }
      await optionInput.fill(option);
    }
  }

  async addTextQuestion(questionText: string, correctAnswer: string) {
    await this.addTextButton.click();
    const questionContainer = this.page
      .locator(".MuiPaper-root")
      .filter({ hasText: "Open Text" })
      .last();
    await questionContainer.getByLabel("Question").fill(questionText);
    await questionContainer.getByLabel("Correct Answer").fill(correctAnswer);
  }

  async publish() {
    await this.publishButton.click();
    await expect(this.page).toHaveURL(/.*dashboard/, { timeout: 15000 });
  }
}
