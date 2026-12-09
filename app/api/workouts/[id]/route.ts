import { NextResponse } from "next/server";
import db from "../../../../lib/db";

export const runtime = "nodejs";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, context: Context) {
  const { id } = await context.params;

  const workout = db.prepare(
    "SELECT * FROM workouts WHERE id = ?"
  ).get(id);

  if (!workout) {
    return NextResponse.json(
      { error: "Nie znaleziono treningu." },
      { status: 404 }
    );
  }

  return NextResponse.json(workout);
}

export async function PUT(request: Request, context: Context) {
  const { id } = await context.params;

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

  const { name, date, notes = "" } = body;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date ||
    typeof notes !== "string"
  ) {
    return NextResponse.json(
      { error: "Podaj poprawną nazwę i datę treningu." },
      { status: 400 }
    );
  }

  const result = db.prepare(
    "UPDATE workouts SET name = ?, date = ?, notes = ? WHERE id = ?"
  ).run(name.trim(), date, notes.trim(), id);

  if (result.changes === 0) {
    return NextResponse.json(
      { error: "Nie znaleziono treningu." },
      { status: 404 }
    );
  }

  const workout = db.prepare(
    "SELECT * FROM workouts WHERE id = ?"
  ).get(id);

  return NextResponse.json(workout);
}

export async function DELETE(request: Request, context: Context) {
  const { id } = await context.params;

  const result = db.prepare(
    "DELETE FROM workouts WHERE id = ?"
  ).run(id);

  if (result.changes === 0) {
    return NextResponse.json(
      { error: "Nie znaleziono treningu." },
      { status: 404 }
    );
  }

  return new NextResponse(null, { status: 204 });
}