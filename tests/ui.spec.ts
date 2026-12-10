import { test, expect } from "@playwright/test";

test("Wyswietlenie dashboardu", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("button", { name: "Nowy trening", exact: true })
  ).toBeVisible();
});

test("Walidacja pustego formularza treningu", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", {
    name: "Nowy trening",
    exact: true,
  }).click();

  const dialog = page.getByRole("dialog");

  await expect(dialog).toBeVisible();

  await expect(
    dialog.getByRole("button", { name: "Dodaj trening", exact: true })
  ).toBeDisabled();
});

test("Dodawanie, edycja i usuwanie treningu przez UI", async ({ page }) => {
  const name = `Trening E2E ${Date.now()}`;
  const editedName = `${name} - edycja`;

  await page.goto("/");

  await page.getByRole("button", {
    name: "Nowy trening",
    exact: true,
  }).click();

  const dialog = page.getByRole("dialog");

  await dialog.getByLabel("Nazwa treningu").fill(name);
  await dialog.getByLabel("Data treningu").fill("2026-12-10");

  await dialog.getByRole("button", {
    name: "Dodaj trening",
    exact: true,
  }).click();

  await expect(page.getByText(name, { exact: true })).toBeVisible();

  await page.getByRole("button", {
    name: `Edytuj ${name}`,
    exact: true,
  }).click();

  await dialog.getByLabel("Nazwa treningu").fill(editedName);

  await dialog.getByRole("button", {
    name: "Zapisz zmiany",
    exact: true,
  }).click();

  await expect(
    page.getByText(editedName, { exact: true })
  ).toBeVisible();

  page.once("dialog", (confirmation) => confirmation.accept());

  await page.getByRole("button", {
    name: `Usuń ${editedName}`,
    exact: true,
  }).click();

  await expect(
    page.getByText(editedName, { exact: true })
  ).toHaveCount(0);
});

test("Responsywnosc na telefonie", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await expect(
    page.getByRole("button", { name: "Nowy trening", exact: true })
  ).toBeVisible();

  const noOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth
  );

  expect(noOverflow).toBe(true);
});