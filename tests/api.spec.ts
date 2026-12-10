import { test, expect } from "@playwright/test";

const workout = {
  name: "Trening automatyczny",
  date: "2026-12-10",
  notes: "Test Playwright",
};

let id: number;

test.beforeEach(async ({ request }) => {
  const response = await request.post("/api/workouts", {
    data: workout,
  });

  expect(response.status()).toBe(201);
  id = (await response.json()).id;
});

test.afterEach(async ({ request }) => {
  await request.delete(`/api/workouts/${id}`);
});

test("Dodawanie treningu", async ({ request }) => {
  const response = await request.get(`/api/workouts/${id}`);

  expect(response.status()).toBe(200);
  expect(await response.json()).toMatchObject(workout);
});

test("Pobieranie listy treningow", async ({ request }) => {
  const response = await request.get("/api/workouts");

  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ id }),
    ])
  );
});

test("Edycja treningu", async ({ request }) => {
  const response = await request.put(`/api/workouts/${id}`, {
    data: {
      ...workout,
      name: "Trening po edycji",
    },
  });

  expect(response.status()).toBe(200);

  const result = await request.get(`/api/workouts/${id}`);
  expect((await result.json()).name).toBe("Trening po edycji");
});

test("Usuwanie treningu", async ({ request }) => {
  const response = await request.delete(`/api/workouts/${id}`);

  expect(response.status()).toBe(204);

  const result = await request.get(`/api/workouts/${id}`);
  expect(result.status()).toBe(404);
});

test("Odrzucenie pustej nazwy treningu", async ({ request }) => {
  const response = await request.post("/api/workouts", {
    data: {
      ...workout,
      name: "",
    },
  });

  expect(response.status()).toBe(400);
});

test("Odrzucenie niepoprawnej daty", async ({ request }) => {
  const response = await request.post("/api/workouts", {
    data: {
      ...workout,
      date: "niepoprawna-data",
    },
  });

  expect(response.status()).toBe(400);
});

test("Dodawanie cwiczenia do treningu", async ({ request }) => {
  const response = await request.post(
    `/api/workouts/${id}/exercises`,
    {
      data: {
        name: "Przysiad",
        sets: 4,
        reps: 8,
        weight: 100,
      },
    }
  );

  expect(response.status()).toBe(201);
  expect(await response.json()).toMatchObject({
    name: "Przysiad",
    sets: 4,
    reps: 8,
    weight: 100,
  });
});

test("Odrzucenie niepoprawnej liczby serii", async ({ request }) => {
  const response = await request.post(
    `/api/workouts/${id}/exercises`,
    {
      data: {
        name: "Przysiad",
        sets: -1,
        reps: 8,
        weight: 100,
      },
    }
  );

  expect(response.status()).toBe(400);
});