import { expect, test } from "@playwright/test";

import { deleteE2eUser } from "./database";

const testRunId = `${Date.now()}-${Math.random()
  .toString(36)
  .slice(2, 10)}`;

const email =
  `contextdesk-e2e-${testRunId}@example.test`;
const password = "ContextDesk-E2E-Password-2026!";
const initialName = "ContextDesk E2E User";
const updatedName = "Updated E2E User";

test.afterAll(async () => {
  await deleteE2eUser(email);
});

test("protects private routes and supports the account lifecycle", async ({
  page,
}) => {
  await test.step("redirect unauthenticated users", async () => {
    await page.goto("/settings");

    await expect(page).toHaveURL(
      /\/login\?redirectTo=%2Fsettings$/,
    );

    await expect(
      page.getByRole("heading", {
        name: "Welcome back",
      }),
    ).toBeVisible();
  });

  await test.step("create an account", async () => {
    await page.goto("/signup");

    await page.getByLabel("Name").fill(initialName);
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", {
      exact: true,
    }).fill(password);
    await page.getByLabel("Confirm password").fill(password);

    await page
      .getByRole("button", {
        name: "Create account",
      })
      .click();

    await expect(page).toHaveURL(/\/dashboard$/);

    await expect(
      page.getByRole("heading", {
        name: "Dashboard",
      }),
    ).toBeVisible();

    await expect(page.getByText(initialName)).toBeVisible();
  });

  await test.step("update the profile", async () => {
    await page.goto("/settings");

    await expect(
      page.getByRole("heading", {
        name: "Settings",
      }),
    ).toBeVisible();

    const displayName = page.getByLabel("Display name");

    await expect(displayName).toHaveValue(initialName);

    await displayName.fill(updatedName);

    await page
      .getByRole("button", {
        name: "Save profile",
      })
      .click();

    await expect(
      page.getByText("Profile updated."),
    ).toBeVisible();

    await expect(page.getByText(updatedName)).toBeVisible();

    await page.reload();

    await expect(
      page.getByLabel("Display name"),
    ).toHaveValue(updatedName);

    await expect(
      page.getByLabel("Email"),
    ).toHaveValue(email);

    await expect(page.getByLabel("Email")).toHaveAttribute(
      "readonly",
      "",
    );
  });

  await test.step("sign out and protect the session", async () => {
    await page
      .getByRole("button", {
        name: "Sign out",
      })
      .last()
      .click();

    await expect(page).toHaveURL(/\/login$/);

    await page.goto("/dashboard");

    await expect(page).toHaveURL(
      /\/login\?redirectTo=%2Fdashboard$/,
    );
  });
});
