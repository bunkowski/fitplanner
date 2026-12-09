import { NextResponse } from "next/server";
import db from "../../../lib/db";

export const runtime = "nodejs";

export async function GET() {
  const workouts = db.prepare(
    "SELECT * FROM workouts ORDER BY date DESC, id DESC"
  ).all();

  return NextResponse.json(workouts);
}

export async function POST(request: Request) {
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
    "INSERT INTO workouts (name, date, notes) VALUES (?, ?, ?)"
  ).run(name.trim(), date, notes.trim());

  const workout = db.prepare(
    "SELECT * FROM workouts WHERE id = ?"
  ).get(result.lastInsertRowid);

  return NextResponse.json(workout, { status: 201 });
}