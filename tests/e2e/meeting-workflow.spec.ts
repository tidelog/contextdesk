import { expect, test } from "@playwright/test";

import { deleteE2eUser } from "./database";

const testRunId = `${Date.now()}-${Math.random()
  .toString(36)
  .slice(2, 10)}`;

const email =
  `contextdesk-e2e-workflow-${testRunId}@example.test`;
const password = "ContextDesk-E2E-Workflow-Password-2026!";
const userName = "ContextDesk Workflow User";
const meetingTitle = `Production workflow ${testRunId}`;

const rawNotes = [
  "The team agreed to launch the pilot next Monday.",
  "Elias will prepare the customer email by 2026-08-03.",
  "Sarah needs to confirm the onboarding checklist.",
  "Who should join the first customer cohort?",
  "The pricing decision is still unclear.",
].join("\n");

test.afterAll(async () => {
  await deleteE2eUser(email);
});

test("supports the complete production meeting workflow", async ({
  page,
  browser,
}) => {
  let shareUrl = "";

  await test.step("create a temporary production account", async () => {
    await page.goto("/signup");

    await page.getByLabel("Name").fill(userName);
    await page.getByLabel("Email").fill(email);
    await page
      .getByLabel("Password", { exact: true })
      .fill(password);
    await page
      .getByLabel("Confirm password")
      .fill(password);

    await page
      .getByRole("button", { name: "Create account" })
      .click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(
      page.getByRole("heading", { name: "Dashboard" }),
    ).toBeVisible();
  });

  await test.step("create a private meeting workspace", async () => {
    await page.goto("/meetings/new");

    await page.getByLabel("Meeting title").fill(meetingTitle);
    await page.getByLabel("Meeting notes").fill(rawNotes);

    await page
      .getByRole("button", { name: "Create meeting" })
      .click();

    await expect(page).toHaveURL(/\/meetings\/[^/]+$/);

    await expect(
      page.getByRole("heading", {
        name: meetingTitle,
      }),
    ).toBeVisible();

    await expect(
      page.getByLabel("Meeting title"),
    ).toHaveValue(meetingTitle);

    await expect(
      page.getByLabel("Raw notes"),
    ).toHaveValue(rawNotes);
  });

  await test.step("generate the structured meeting record", async () => {
    await page
      .getByRole("button", {
        name: "Generate meeting record",
      })
      .click();

    await expect(
      page.getByText("Meeting record generated."),
    ).toBeVisible();

    await expect(
      page.getByText(
        "The team agreed to launch the pilot next Monday.",
        { exact: true },
      ),
    ).toBeVisible();

    await expect(
      page.getByText(
        "Elias will prepare the customer email by 2026-08-03.",
        { exact: true },
      ),
    ).toBeVisible();

    await expect(
      page.getByText(
        "Who should join the first customer cohort?",
        { exact: true },
      ),
    ).toBeVisible();

    await expect(
      page.getByText(
        "The pricing decision is still unclear.",
        { exact: true },
      ),
    ).toBeVisible();
  });

  await test.step("ask a contextual meeting question", async () => {
    await page
      .getByRole("textbox", {
        name: "Question",
        exact: true,
      })
      .fill("What was decided?");

    await page
      .getByRole("button", {
        name: "Ask ContextDesk",
      })
      .click();

    await expect(
      page.getByText(
        "Answer added to the meeting conversation.",
      ),
    ).toBeVisible();

    await expect(
      page.getByRole("list", {
        name: "Meeting conversation",
      }),
    ).toContainText("What was decided?");

    await expect(
      page.getByRole("list", {
        name: "Meeting conversation",
      }),
    ).toContainText(
      "The team agreed to launch the pilot next Monday.",
    );
  });

  await test.step("create and verify a public share link", async () => {
    await page
      .getByRole("button", {
        name: "Create public link",
      })
      .click();

    await expect(
      page.getByText(
        "Public link created. Copy it now because ContextDesk stores only its secure hash.",
      ),
    ).toBeVisible();

    const shareInput = page.getByLabel("New public link");

    await expect(shareInput).toBeVisible();

    shareUrl = await shareInput.inputValue();

    expect(shareUrl).toMatch(
      /^https?:\/\/[^/]+\/share\/[A-Za-z0-9_-]+$/,
    );

    const publicContext = await browser.newContext();

    try {
      const publicPage = await publicContext.newPage();

      await publicPage.goto(shareUrl);

      await expect(
        publicPage.getByRole("heading", {
          name: meetingTitle,
        }),
      ).toBeVisible();

      await expect(
        publicPage.getByText(
          "Public read-only meeting record",
        ),
      ).toBeVisible();

      await expect(
        publicPage.getByRole("heading", {
          name: "Summary",
        }),
      ).toBeVisible();

      await expect(
        publicPage.getByRole("heading", {
          name: "Decisions",
        }),
      ).toBeVisible();

      await expect(
        publicPage.getByRole("heading", {
          name: "Action items",
        }),
      ).toBeVisible();

      await expect(
        publicPage.getByRole("heading", {
          name: "Open questions",
        }),
      ).toBeVisible();

      await expect(
        publicPage.getByText(
          "The team agreed to launch the pilot next Monday.",
          { exact: true },
        ),
      ).toBeVisible();

      await expect(
        publicPage.getByText(rawNotes, {
          exact: true,
        }),
      ).not.toBeVisible();

      await expect(
        publicPage.getByText("What was decided?", {
          exact: true,
        }),
      ).not.toBeVisible();

      await expect(
        publicPage.getByText(
          /excludes private source notes, chat history/i,
        ),
      ).toBeVisible();
    } finally {
      await publicContext.close();
    }
  });

  await test.step("revoke the public link", async () => {
    await page
      .getByRole("button", {
        name: "Revoke public link",
      })
      .click();

    await expect(
      page.getByText("This meeting is private"),
    ).toBeVisible();

    const revokedContext = await browser.newContext();

    try {
      const revokedPage = await revokedContext.newPage();
      const response = await revokedPage.goto(shareUrl);

      expect(response?.status()).toBe(404);
    } finally {
      await revokedContext.close();
    }
  });

  await test.step("delete the temporary meeting", async () => {
    page.once("dialog", async (dialog) => {
      expect(dialog.type()).toBe("confirm");
      await dialog.accept();
    });

    await page
      .getByRole("button", {
        name: "Delete meeting",
      })
      .click();

    await expect(page).toHaveURL(/\/dashboard$/);

    await expect(
      page.getByText(meetingTitle, {
        exact: true,
      }),
    ).not.toBeVisible();
  });

  await test.step("sign out and protect the session", async () => {
    await page
      .getByRole("button", {
        name: "Sign out",
      })
      .last()
      .click();

    await expect(page).toHaveURL(/\/login$/);

    await page.goto("/meetings/new");

    await expect(page).toHaveURL(
      /\/login\?redirectTo=%2Fmeetings%2Fnew$/,
    );
  });
});
