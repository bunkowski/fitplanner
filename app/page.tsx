"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

type Workout = {
  id: number;
  name: string;
  date: string;
  notes: string;
};

export default function Home() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadWorkouts() {
    try {
      const response = await fetch("/api/workouts");

      if (!response.ok) throw new Error();

      const data = await response.json();
      setWorkouts(data);
    } catch {
      setError("Nie udało się pobrać treningów.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadWorkouts();
  }, []);

  function resetForm() {
    setName("");
    setDate("");
    setNotes("");
    setEditingId(null);
  }

  async function saveWorkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    try {
      const response = await fetch(
        editingId ? `/api/workouts/${editingId}` : "/api/workouts",
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name, date, notes }),
        }
      );

      if (!response.ok) {
        const data = await response.json();
        setError(data.error || "Nie udało się zapisać treningu.");
        return;
      }

      setMessage(
        editingId ? "Zapisano zmiany." : "Dodano trening."
      );

      resetForm();
      await loadWorkouts();
    } catch {
      setError("Błąd połączenia z serwerem.");
    } finally {
      setSaving(false);
    }
  }

  function editWorkout(workout: Workout) {
    setEditingId(workout.id);
    setName(workout.name);
    setDate(workout.date);
    setNotes(workout.notes || "");
    setError("");
    setMessage("");
  }

  async function deleteWorkout(id: number) {
    if (!window.confirm("Czy na pewno usunąć trening?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/workouts/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error();

      if (editingId === id) resetForm();

      setMessage("Usunięto trening.");
      await loadWorkouts();
    } catch {
      setError("Nie udało się usunąć treningu.");
    }
  }

  const filteredWorkouts = workouts.filter((workout) =>
    `${workout.name} ${workout.date} ${workout.notes || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const now = new Date();

  const currentMonth =
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const monthlyWorkouts = workouts.filter((workout) =>
    workout.date.startsWith(currentMonth)
  ).length;

  const latestWorkout =
    workouts.map((workout) => workout.date).sort().at(-1) || "—";

  return (
    <>
      <nav className="navbar px-4 py-3">
        <Link href="/" className="navbar-brand fw-bold fs-3">
          Fit<span className="brand-accent">Planner</span>
        </Link>

        <span className="text-secondary">
          Panel treningowy
        </span>
      </nav>

      <main className="container py-4">
        <h1 className="fw-bold">Twój plan treningowy</h1>

        <p className="text-secondary mb-4">
          Planuj treningi, zarządzaj ćwiczeniami i monitoruj postępy.
        </p>

        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <div className="card p-4 h-100">
              <span className="text-secondary">
                Wszystkie treningi
              </span>

              <div className="stat-value">
                {workouts.length}
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card p-4 h-100">
              <span className="text-secondary">
                Treningi w tym miesiącu
              </span>

              <div className="stat-value">
                {monthlyWorkouts}
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card p-4 h-100">
              <span className="text-secondary">
                Najpóźniejszy trening
              </span>

              <div className="stat-value fs-4">
                {latestWorkout}
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {message && (
          <div className="alert alert-success" role="status">
            {message}
          </div>
        )}

        <div className="row g-4">
          <div className="col-lg-4">
            <div className="card p-4">
              <h2 className="h5 mb-4">
                {editingId ? "Edytuj trening" : "Nowy trening"}
              </h2>

              <form onSubmit={saveWorkout}>
                <label htmlFor="name" className="form-label">
                  Nazwa treningu
                </label>

                <input
                  id="name"
                  className="form-control mb-3"
                  placeholder="np. Trening pleców"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />

                <label htmlFor="date" className="form-label">
                  Data treningu
                </label>

                <input
                  id="date"
                  type="date"
                  className="form-control mb-3"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />

                <label htmlFor="notes" className="form-label">
                  Notatki
                </label>

                <textarea
                  id="notes"
                  className="form-control mb-3"
                  placeholder="Dodatkowe informacje..."
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />

                <button
                  type="submit"
                  className="btn btn-success w-100"
                  disabled={saving}
                >
                  {saving
                    ? "Zapisywanie..."
                    : editingId
                    ? "Zapisz zmiany"
                    : "Dodaj trening"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="btn btn-outline-secondary w-100 mt-2"
                    onClick={resetForm}
                  >
                    Anuluj edycję
                  </button>
                )}
              </form>
            </div>
          </div>

          <div className="col-lg-8">
            <div className="card p-4">
              <h2 className="h5 mb-3">Lista treningów</h2>

              <input
                className="form-control mb-4"
                placeholder="Szukaj treningu..."
                aria-label="Szukaj treningu"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              {loading ? (
                <p className="text-secondary">
                  Ładowanie treningów...
                </p>
              ) : filteredWorkouts.length === 0 ? (
                <p className="text-secondary text-center py-4">
                  Nie znaleziono treningów.
                </p>
              ) : (
                <div className="table-responsive">
                  <table className="table align-middle">
                    <thead>
                      <tr>
                        <th>Nazwa</th>
                        <th>Data</th>
                        <th>Akcje</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredWorkouts.map((workout) => (
                        <tr key={workout.id}>
                          <td>
                            <div className="fw-bold">
                              {workout.name}
                            </div>

                            <small className="text-secondary">
                              {workout.notes}
                            </small>
                          </td>

                          <td>{workout.date}</td>

                          <td>
                            <div className="d-flex gap-2 flex-wrap">
                              <Link
                                href={`/workouts/${workout.id}`}
                                className="btn btn-sm btn-outline-success"
                              >
                                Szczegóły
                              </Link>

                              <button
                                className="btn btn-sm btn-outline-info"
                                onClick={() => editWorkout(workout)}
                              >
                                Edytuj
                              </button>

                              <button
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => deleteWorkout(workout.id)}
                              >
                                Usuń
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        <footer className="text-center text-secondary mt-5 py-3">
          <small>FitPlanner © 2026 | Planer treningów</small>
        </footer>
      </main>
    </>
  );
}