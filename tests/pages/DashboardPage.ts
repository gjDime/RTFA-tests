import { Page, Locator, expect } from "@playwright/test";

export class DashboardPage {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly activeTab: Locator;
  readonly upcomingTab: Locator;
  readonly pastTab: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchInput = page.getByPlaceholder("Search events...");
    this.activeTab = page.getByRole("tab", { name: "ACTIVE" });
    this.upcomingTab = page.getByRole("tab", { name: "UPCOMING" });
    this.pastTab = page.getByRole("tab", { name: "PAST" });
  }

  async goto() {
    await this.page.goto("/dashboard");
  }

  async searchEvent(title: string) {
    await this.searchInput.fill(title);
    await this.page.waitForTimeout(500);
  }

  async findEventCard(title: string) {
    const tabs = [this.activeTab, this.upcomingTab, this.pastTab];

    for (const tab of tabs) {
      await tab.click();
      await this.page.waitForTimeout(500);
      const card = this.page
        .locator(".MuiCard-root")
        .filter({ hasText: title })
        .first();
      if (await card.isVisible()) {
        return card;
      }
    }
    return null;
  }

  async openEvent(title: string) {
    const card = await this.findEventCard(title);
    if (!card) throw new Error(`Event "${title}" not found in any tab`);
    await card.getByRole("link", { name: "Open" }).click();
  }

  async editEvent(title: string) {
    const card = await this.findEventCard(title);
    if (!card) throw new Error(`Event "${title}" not found in any tab`);
    await card.getByText("Edit").click();
  }

  async deleteEvent(title: string) {
    const card = await this.findEventCard(title);
    if (!card) throw new Error(`Event "${title}" not found in any tab`);

    await card.getByRole("button", { name: "Delete" }).click();

    const modal = this.page.locator(".MuiDialog-root");
    await expect(modal).toBeVisible();
    await modal.getByRole("button", { name: "Confirm" }).click();
    await expect(modal).not.toBeVisible();
    await expect(card).not.toBeVisible();
  }
}
