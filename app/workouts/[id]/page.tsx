"use client";

import { useEffect, useState, useCallback } from "react";
import type { FormEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

type Workout = {
  id: number;
  name: string;
  date: string;
  notes: string;
};

type Exercise = {
  id: number;
  workout_id: number;
  name: string;
  sets: number;
  reps: number;
  weight: number;
};

export default function WorkoutDetails() {
  const { id } = useParams<{ id: string }>();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [name, setName] = useState("");
  const [sets, setSets] = useState("3");
  const [reps, setReps] = useState("10");
  const [weight, setWeight] = useState("0");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const endpoint = `/api/workouts/${id}`;

  const loadData = useCallback(async () => {
    try {
      const [workoutResponse, exerciseResponse] =
        await Promise.all([
          fetch(endpoint),
          fetch(`${endpoint}/exercises`),
        ]);

      if (!workoutResponse.ok || !exerciseResponse.ok) {
        throw new Error();
      }

      setWorkout(await workoutResponse.json());
      setExercises(await exerciseResponse.json());
    } catch {
      setError("Nie udało się pobrać danych treningu.");
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function resetForm() {
    setName("");
    setSets("3");
    setReps("10");
    setWeight("0");
    setEditingId(null);
  }

  async function saveExercise(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    try {
      const response = await fetch(
        editingId
          ? `${endpoint}/exercises/${editingId}`
          : `${endpoint}/exercises`,
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            sets: Number(sets),
            reps: Number(reps),
            weight: Number(weight),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Nie udało się zapisać ćwiczenia.");
        return;
      }

      setMessage(
        editingId ? "Zapisano zmiany." : "Dodano ćwiczenie."
      );

      resetForm();
      await loadData();
    } catch {
      setError("Błąd połączenia z serwerem.");
    } finally {
      setSaving(false);
    }
  }

  function editExercise(exercise: Exercise) {
    setEditingId(exercise.id);
    setName(exercise.name);
    setSets(String(exercise.sets));
    setReps(String(exercise.reps));
    setWeight(String(exercise.weight));
    setError("");
    setMessage("");
  }

  async function deleteExercise(exerciseId: number) {
    if (!window.confirm("Czy na pewno usunąć ćwiczenie?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${endpoint}/exercises/${exerciseId}`,
        { method: "DELETE" }
      );

      if (!response.ok) throw new Error();

      if (editingId === exerciseId) resetForm();

      setMessage("Usunięto ćwiczenie.");
      await loadData();
    } catch {
      setError("Nie udało się usunąć ćwiczenia.");
    }
  }

  const totalSets = exercises.reduce(
    (sum, exercise) => sum + exercise.sets,
    0
  );

  const totalReps = exercises.reduce(
    (sum, exercise) => sum + exercise.sets * exercise.reps,
    0
  );

  const volume = exercises.reduce(
    (sum, exercise) =>
      sum + exercise.sets * exercise.reps * exercise.weight,
    0
  );

  return (
    <>
      <nav className="navbar px-4 py-3">
        <Link
          href="/"
          className="navbar-brand fw-bold fs-3"
        >
          Fit<span className="brand-accent">Planner</span>
        </Link>

        <Link href="/" className="btn btn-outline-secondary">
          Powrót do panelu
        </Link>
      </nav>

      <main className="container py-4">
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <p>Ładowanie treningu...</p>
        ) : !workout ? (
          <p>Trening jest niedostępny.</p>
        ) : (
          <>
            <h1 className="fw-bold">{workout.name}</h1>
            <p className="text-secondary">{workout.date}</p>
            <p>{workout.notes}</p>

            <div className="row g-3 mb-4">
              <div className="col-6 col-lg-3">
                <div className="card p-3 h-100">
                  <span>Ćwiczenia</span>
                  <div className="stat-value">
                    {exercises.length}
                  </div>
                </div>
              </div>

              <div className="col-6 col-lg-3">
                <div className="card p-3 h-100">
                  <span>Serie</span>
                  <div className="stat-value">{totalSets}</div>
                </div>
              </div>

              <div className="col-6 col-lg-3">
                <div className="card p-3 h-100">
                  <span>Powtórzenia</span>
                  <div className="stat-value">{totalReps}</div>
                </div>
              </div>

              <div className="col-6 col-lg-3">
                <div className="card p-3 h-100">
                  <span>Objętość treningowa</span>
                  <div className="stat-value">
                    {volume.toLocaleString("pl-PL")} kg
                  </div>
                </div>
              </div>
            </div>

            {message && (
              <div className="alert alert-success" role="status">
                {message}
              </div>
            )}

            <div className="row g-4">
              <div className="col-lg-4">
                <div className="card p-4">
                  <h2 className="h5 mb-4">
                    {editingId
                      ? "Edytuj ćwiczenie"
                      : "Nowe ćwiczenie"}
                  </h2>

                  <form onSubmit={saveExercise}>
                    <label htmlFor="exercise-name" className="form-label">
                      Nazwa ćwiczenia
                    </label>

                    <input
                      id="exercise-name"
                      className="form-control mb-3"
                      placeholder="np. Wyciskanie sztangi"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />

                    <label htmlFor="sets" className="form-label">
                      Liczba serii
                    </label>

                    <input
                      id="sets"
                      type="number"
                      min="1"
                      step="1"
                      className="form-control mb-3"
                      value={sets}
                      onChange={(e) => setSets(e.target.value)}
                      required
                    />

                    <label htmlFor="reps" className="form-label">
                      Powtórzenia w serii
                    </label>

                    <input
                      id="reps"
                      type="number"
                      min="1"
                      step="1"
                      className="form-control mb-3"
                      value={reps}
                      onChange={(e) => setReps(e.target.value)}
                      required
                    />

                    <label htmlFor="weight" className="form-label">
                      Obciążenie (kg)
                    </label>

                    <input
                      id="weight"
                      type="number"
                      min="0"
                      step="any"
                      className="form-control mb-4"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      required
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
                        : "Dodaj ćwiczenie"}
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
                  <h2 className="h5 mb-4">
                    Ćwiczenia w treningu
                  </h2>

                  {exercises.length === 0 ? (
                    <p className="text-secondary text-center py-4">
                      Nie dodano jeszcze ćwiczeń.
                    </p>
                  ) : (
                    <div className="table-responsive">
                      <table className="table align-middle">
                        <thead>
                          <tr>
                            <th>Ćwiczenie</th>
                            <th>Serie</th>
                            <th>Powt.</th>
                            <th>Kg</th>
                            <th>Akcje</th>
                          </tr>
                        </thead>

                        <tbody>
                          {exercises.map((exercise) => (
                            <tr key={exercise.id}>
                              <td className="fw-bold">
                                {exercise.name}
                              </td>
                              <td>{exercise.sets}</td>
                              <td>{exercise.reps}</td>
                              <td>{exercise.weight}</td>
                              <td>
                                <div className="d-flex gap-2 flex-wrap">
                                  <button
                                    className="btn btn-sm btn-outline-info"
                                    onClick={() =>
                                      editExercise(exercise)
                                    }
                                  >
                                    Edytuj
                                  </button>

                                  <button
                                    className="btn btn-sm btn-outline-danger"
                                    onClick={() =>
                                      deleteExercise(exercise.id)
                                    }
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
          </>
        )}
      </main>
    </>
  );
}