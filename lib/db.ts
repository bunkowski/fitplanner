import Database from "better-sqlite3";

const db = new Database(
  process.env.DATABASE_PATH || "fitplanner.db"
);

db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS workouts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    date TEXT NOT NULL,
    notes TEXT DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS exercises (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workout_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    sets INTEGER NOT NULL CHECK(sets > 0),
    reps INTEGER NOT NULL CHECK(reps > 0),
    weight REAL NOT NULL CHECK(weight >= 0),
    FOREIGN KEY (workout_id)
      REFERENCES workouts(id) ON DELETE CASCADE
  );
`);

export default db;