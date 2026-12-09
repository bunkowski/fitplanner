import { NextResponse } from "next/server";
import db from "../../../../../../lib/db";

export const runtime = "nodejs";

type Context = {
  params: Promise<{
    id: string;
    exerciseId: string;
  }>;
};

export async function GET(request: Request, context: Context) {
  const { id, exerciseId } = await context.params;

  const exercise = db.prepare(
    "SELECT * FROM exercises WHERE id = ? AND workout_id = ?"
  ).get(exerciseId, id);

  if (!exercise) {
    return NextResponse.json(
      { error: "Nie znaleziono ćwiczenia." },
      { status: 404 }
    );
  }

  return NextResponse.json(exercise);
}

export async function PUT(request: Request, context: Context) {
  const { id, exerciseId } = await context.params;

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

  const result = db.prepare(`
    UPDATE exercises
    SET name = ?, sets = ?, reps = ?, weight = ?
    WHERE id = ? AND workout_id = ?
  `).run(name.trim(), sets, reps, weight, exerciseId, id);

  if (result.changes === 0) {
    return NextResponse.json(
      { error: "Nie znaleziono ćwiczenia." },
      { status: 404 }
    );
  }

  const exercise = db.prepare(
    "SELECT * FROM exercises WHERE id = ? AND workout_id = ?"
  ).get(exerciseId, id);

  return NextResponse.json(exercise);
}

export async function DELETE(request: Request, context: Context) {
  const { id, exerciseId } = await context.params;

  const result = db.prepare(
    "DELETE FROM exercises WHERE id = ? AND workout_id = ?"
  ).run(exerciseId, id);

  if (result.changes === 0) {
    return NextResponse.json(
      { error: "Nie znaleziono ćwiczenia." },
      { status: 404 }
    );
  }

  return new NextResponse(null, { status: 204 });
}