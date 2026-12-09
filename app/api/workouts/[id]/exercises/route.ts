import { NextResponse } from "next/server";
import db from "../../../../../lib/db";

export const runtime = "nodejs";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, context: Context) {
  const { id } = await context.params;

  const workout = db.prepare(
    "SELECT id FROM workouts WHERE id = ?"
  ).get(id);

  if (!workout) {
    return NextResponse.json(
      { error: "Nie znaleziono treningu." },
      { status: 404 }
    );
  }

  const exercises = db.prepare(
    "SELECT * FROM exercises WHERE workout_id = ? ORDER BY id"
  ).all(id);

  return NextResponse.json(exercises);
}

export async function POST(request: Request, context: Context) {
  const { id } = await context.params;

  const workout = db.prepare(
    "SELECT id FROM workouts WHERE id = ?"
  ).get(id);

  if (!workout) {
    return NextResponse.json(
      { error: "Nie znaleziono treningu." },
      { status: 404 }
    );
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Niepoprawny format JSON." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Niepoprawne dane." },
      { status: 400 }
    );
  }

  const { name, sets, reps, weight } = body;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    !Number.isInteger(sets) ||
    sets <= 0 ||
    !Number.isInteger(reps) ||
    reps <= 0 ||
    typeof weight !== "number" ||
    !Number.isFinite(weight) ||
    weight < 0
  ) {
    return NextResponse.json(
      { error: "Podaj poprawne dane ćwiczenia." },
      { status: 400 }
    );
  }

  const result = db.prepare(
    `INSERT INTO exercises
    (workout_id, name, sets, reps, weight)
    VALUES (?, ?, ?, ?, ?)`
  ).run(id, name.trim(), sets, reps, weight);

  const exercise = db.prepare(
    "SELECT * FROM exercises WHERE id = ?"
  ).get(result.lastInsertRowid);

  return NextResponse.json(exercise, { status: 201 });
}