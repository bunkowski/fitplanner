"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import StatCard from "@/components/StatCard";
import Toast from "@/components/Toast";
import type { FormEvent } from "react";
import { motion, AnimatePresence, MotionConfig } from "motion/react";
import {
  Zap, Dumbbell, ArrowLeft, Plus, Activity,
  Layers, Repeat2, Weight, Trophy, Pencil,
  Trash2, X, CalendarDays, ArrowUpRight
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Cell
} from "recharts";

type Workout = {
  id: number;
  name: string;
  date: string;
  notes: string;
};

type Exercise = {
  id: number;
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
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadData = useCallback(async () => {
    try {
      const [workoutRes, exerciseRes] = await Promise.all([
        fetch(`/api/workouts/${id}`),
        fetch(`/api/workouts/${id}/exercises`),
      ]);

      if (!workoutRes.ok || !exerciseRes.ok) {
        throw new Error();
      }

      setWorkout(await workoutRes.json());
      setExercises(await exerciseRes.json());
    } catch {
      setError("Nie udało się pobrać treningu.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadData]);

  useEffect(() => {
    if (!message) return;
    const timeout = setTimeout(() => setMessage(""), 3500);
    return () => clearTimeout(timeout);
  }, [message]);

  function openForm(exercise?: Exercise) {
    setEditingId(exercise?.id ?? null);
    setName(exercise?.name ?? "");
    setSets(String(exercise?.sets ?? 3));
    setReps(String(exercise?.reps ?? 10));
    setWeight(String(exercise?.weight ?? 0));
    setError("");
    setFormOpen(true);
  }

  async function saveExercise(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Podaj nazwę ćwiczenia.");
      return;
    }

    if (!Number.isInteger(Number(sets)) || Number(sets) < 1) {
      setError("Podaj poprawną liczbę serii.");
      return;
    }

    if (!Number.isInteger(Number(reps)) || Number(reps) < 1) {
      setError("Podaj poprawną liczbę powtórzeń.");
      return;
    }

    if (
      String(weight).trim() === "" ||
      !Number.isFinite(Number(weight)) ||
      Number(weight) < 0
    ) {
      setError("Podaj poprawne obciążenie.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        editingId
          ? `/api/workouts/${id}/exercises/${editingId}`
          : `/api/workouts/${id}/exercises`,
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

      if (!response.ok) {
        const data = await response.json();
        setError(data.error || "Nie udało się zapisać ćwiczenia.");
        return;
      }

      setMessage(editingId ? "Zapisano zmiany." : "Dodano ćwiczenie.");
      setFormOpen(false);
      await loadData();
    } catch {
      setError("Błąd połączenia z serwerem.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteExercise(exerciseId: number) {
    if (!window.confirm("Czy na pewno usunąć ćwiczenie?")) return;

    setError("");

    try {
      const response = await fetch(
        `/api/workouts/${id}/exercises/${exerciseId}`,
        { method: "DELETE" }
      );

      if (!response.ok) throw new Error();

      setMessage("Usunięto ćwiczenie.");
      await loadData();
    } catch {
      setError("Nie udało się usunąć ćwiczenia.");
    }
  }

  const totalSets = exercises.reduce((sum, e) => sum + e.sets, 0);

  const totalReps = exercises.reduce(
    (sum, e) => sum + e.sets * e.reps, 0
  );

  const totalVolume = exercises.reduce(
    (sum, e) => sum + e.sets * e.reps * e.weight, 0
  );

  const heaviest = exercises.reduce<Exercise | null>(
    (best, e) => !best || e.weight > best.weight ? e : best,
    null
  );

  const chartData = exercises.map((e) => ({
    name: e.name,
    volume: e.sets * e.reps * e.weight,
  }));

  const stats = [
    { label: "Ćwiczenia", value: exercises.length, icon: Dumbbell },
    { label: "Serie", value: totalSets, icon: Layers },
    { label: "Powtórzenia", value: totalReps, icon: Repeat2 },
    {
      label: "Objętość",
      value: `${totalVolume.toLocaleString("pl-PL")} kg`,
      icon: Activity,
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="volt-shell">
        <aside className="volt-sidebar">
          <div className="volt-brand">
            <div className="volt-logo"><Zap size={24} /></div>
            <div>
              <strong>FIT<span>PLANNER</span></strong>
              <small>TRAINING SYSTEM</small>
            </div>
          </div>

          <div className="volt-nav-label">WORKSPACE</div>

          <nav className="volt-navigation" aria-label="Menu główne">
            <Link
              href="/"
              className="volt-nav text-decoration-none"
              aria-label="Powrót do dashboardu"
            >
              <ArrowLeft size={20} />
              <span>Dashboard</span>
            </Link>

            <div className="volt-nav active">
              <Dumbbell size={20} />
              <span>Trening</span>
            </div>
          </nav>

          <div className="volt-sidebar-bottom">
            <span className="volt-online" />
            FitPlanner / VOLT
            <small>Wersja 1.0</small>
          </div>
        </aside>

        <main className="volt-main">
          <header className="volt-header">
            <div>
              <div className="volt-eyebrow">TRAINING SESSION</div>
              <h1>Szczegóły treningu</h1>
            </div>

            {workout && (
              <button
                className="btn btn-success"
                onClick={() => openForm()}
              >
                <Plus size={19} /> Dodaj ćwiczenie
              </button>
            )}
          </header>

          {error && !formOpen && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          {loading && (
            <p className="text-secondary">Ładowanie treningu...</p>
          )}

          {!loading && !workout && (
            <section className="volt-panel">
              <h2>Trening niedostępny</h2>
              <Link href="/" className="volt-details mt-3">
                <ArrowLeft size={16} /> Wróć do dashboardu
              </Link>
            </section>
          )}

          {workout && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <section className="volt-hero">
                <div className="volt-hero-content">
                  <div className="volt-eyebrow">
                    <CalendarDays size={15} />
                    {new Date(`${workout.date}T12:00:00`)
                      .toLocaleDateString("pl-PL", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                  </div>

                  <h2>{workout.name}<span>.</span></h2>

                  <p>
                    {workout.notes || "Twój indywidualny plan treningowy."}
                  </p>

                  <button
                    className="btn btn-success"
                    onClick={() => openForm()}
                  >
                    Rozbuduj trening <ArrowUpRight size={18} />
                  </button>
                </div>

                <div className="volt-wave" aria-hidden="true">
                  {Array.from({ length: 26 }, (_, i) => (
                    <motion.div
                      key={i}
                      style={{
                        height: 20 + Math.abs(Math.sin(i * 0.52)) * 130,
                      }}
                      animate={{ scaleY: [0.6, 1, 0.6] }}
                      transition={{
                        duration: 2,
                        delay: i * 0.07,
                        repeat: Infinity,
                      }}
                    />
                  ))}
                </div>
              </section>

              <div className="volt-stats">
                {stats.map((stat, i) => (
                  <StatCard
                    key={stat.label}
                    label={stat.label}
                    value={stat.value}
                    icon={<stat.icon size={20} />}
                    index={i}
                  />
                ))}
              </div>

              <div className="volt-performance-grid mb-4">
                <section className="volt-panel">
                  <div className="volt-panel-heading">
                    <div>
                      <div className="volt-eyebrow">PERFORMANCE ANALYSIS</div>
                      <h2>Objętość ćwiczeń</h2>
                    </div>
                    <span className="volt-chip">kg</span>
                  </div>

                  {exercises.length === 0 ? (
                    <div className="volt-empty">
                      <Activity size={35} />
                      <p>Dodaj ćwiczenia, aby zobaczyć wykres.</p>
                    </div>
                  ) : (
                    <div style={{ width: "100%", height: 260 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                          <CartesianGrid
                            stroke="#282d39"
                            strokeDasharray="4 4"
                            vertical={false}
                          />
                          <XAxis
                            dataKey="name"
                            stroke="#9299ab"
                            tickLine={false}
                            tick={{ fontSize: 11 }}
                          />
                          <YAxis stroke="#9299ab" tickLine={false} />
                          <Tooltip
                            cursor={{ fill: "rgba(255,255,255,0.03)" }}
                            contentStyle={{
                              background: "#191d27",
                              border: "1px solid #343a48",
                              borderRadius: 12,
                            }}
                          />
                          <Bar
                            dataKey="volume"
                            name="Objętość (kg)"
                            radius={[8, 8, 0, 0]}
                            maxBarSize={65}
                          >
                            {chartData.map((_, i) => (
                              <Cell
                                key={i}
                                fill={i % 2 === 0 ? "#c4f542" : "#a78bfa"}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </section>

                <section className="volt-record">
                  <div className="volt-record-icon">
                    <Trophy size={30} />
                  </div>

                  <div className="volt-eyebrow">SESSION HIGHLIGHT</div>
                  <h2>Peak Load</h2>
                  <p>Największe obciążenie w tym treningu</p>

                  <strong className="volt-record-value">
                    {heaviest ? heaviest.weight : 0}
                    <small> kg</small>
                  </strong>

                  <div className="volt-record-exercise">
                    <Weight size={20} />
                    {heaviest?.name || "Brak ćwiczeń"}
                  </div>
                </section>
              </div>

              <section className="volt-panel">
                <div className="volt-panel-heading">
                  <div>
                    <div className="volt-eyebrow">EXERCISE WORKSPACE</div>
                    <h2>Twoje ćwiczenia</h2>
                  </div>
                  <span className="volt-chip">
                    {exercises.length} ćwiczeń
                  </span>
                </div>

                {exercises.length === 0 && (
                  <div className="volt-empty">
                    <Dumbbell size={38} />
                    <h3>Twój trening jest pusty</h3>
                    <p>Dodaj pierwsze ćwiczenie.</p>
                    <button
                      className="btn btn-success"
                      onClick={() => openForm()}
                    >
                      <Plus size={18} /> Dodaj ćwiczenie
                    </button>
                  </div>
                )}

                <div className="volt-exercise-list">
                  <AnimatePresence>
                    {exercises.map((exercise, i) => (
                      <motion.article
                        layout
                        key={exercise.id}
                        className="volt-exercise"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                      >
                        <div className="volt-exercise-top">
                          <div className="volt-workout-icon">
                            <Dumbbell size={23} />
                          </div>

                          <div className="volt-workout-info">
                            <div className="volt-eyebrow">
                              EXERCISE / {String(i + 1).padStart(2, "0")}
                            </div>
                            <h3 className="mt-2">{exercise.name}</h3>
                          </div>

                          <button
                            className="volt-icon-btn"
                            aria-label={`Edytuj ${exercise.name}`}
                            onClick={() => openForm(exercise)}
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            className="volt-icon-btn danger"
                            aria-label={`Usuń ${exercise.name}`}
                            onClick={() => deleteExercise(exercise.id)}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>

                        <div className="volt-exercise-metrics">
                          <div>
                            <span>Serie</span>
                            <strong>{exercise.sets}</strong>
                          </div>
                          <div>
                            <span>Powtórzenia</span>
                            <strong>{exercise.reps}</strong>
                          </div>
                          <div>
                            <span>Obciążenie</span>
                            <strong>{exercise.weight} kg</strong>
                          </div>
                        </div>

                        <div className="volt-exercise-volume">
                          <Activity size={15} />
                          <span>Objętość ćwiczenia</span>
                          <strong>
                            {(exercise.sets * exercise.reps * exercise.weight)
                              .toLocaleString("pl-PL")} kg
                          </strong>
                        </div>
                      </motion.article>
                    ))}
                  </AnimatePresence>
                </div>
              </section>
            </motion.div>
          )}

          <footer className="volt-footer">
            FITPLANNER © 2026 / BUILT FOR PROGRESS
          </footer>
        </main>

        <AnimatePresence>
          {formOpen && (
            <motion.div
              className="volt-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !saving && setFormOpen(false)}
            >
              <motion.section
                className="volt-drawer"
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 28, stiffness: 280 }}
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby="exercise-form-title"
              >
                <div className="volt-panel-heading">
                  <h2 id="exercise-form-title">
                    {editingId ? "Edytuj ćwiczenie" : "Nowe ćwiczenie"}
                  </h2>

                  <button
                    className="volt-icon-btn"
                    aria-label="Zamknij"
                    disabled={saving}
                    onClick={() => setFormOpen(false)}
                  >
                    <X />
                  </button>
                </div>

                {error && (
                  <div className="alert alert-danger" role="alert">
                    {error}
                  </div>
                )}

                <form onSubmit={saveExercise} noValidate>
                  <div className="mb-4">
                    <label htmlFor="exercise-name" className="form-label">
                      Nazwa ćwiczenia
                    </label>
                    <input
                      id="exercise-name"
                      className={`form-control ${!name.trim() ? "is-invalid" : ""}`}
                      placeholder="np. Wyciskanie sztangi"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      autoFocus
                    />
                    {!name.trim() && (
                      <div className="invalid-feedback">
                        Podaj nazwę ćwiczenia.
                      </div>
                    )}
                  </div>

                  <div className="row g-3 mb-4">
                    <div className="col-12 col-sm-6">
                      <label htmlFor="sets" className="form-label">
                        Liczba serii
                      </label>
                      <input
                        id="sets"
                        type="number"
                        min="1"
                        step="1"
                        className={`form-control ${!Number.isInteger(Number(sets)) || Number(sets) < 1
                            ? "is-invalid"
                            : ""
                          }`}
                        value={sets}
                        onChange={(e) => setSets(e.target.value)}
                        required
                      />
                      <div className="invalid-feedback">
                        Podaj liczbę całkowitą większą od zera.
                      </div>
                    </div>

                    <div className="col-12 col-sm-6">
                      <label htmlFor="reps" className="form-label">
                        Powtórzenia w serii
                      </label>
                      <input
                        id="reps"
                        type="number"
                        min="1"
                        step="1"
                        className={`form-control ${!Number.isInteger(Number(reps)) || Number(reps) < 1
                            ? "is-invalid"
                            : ""
                          }`}
                        value={reps}
                        onChange={(e) => setReps(e.target.value)}
                        required
                      />
                      <div className="invalid-feedback">
                        Podaj liczbę całkowitą większą od zera.
                      </div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label htmlFor="weight" className="form-label">
                      Obciążenie (kg)
                    </label>
                    <input
                      id="weight"
                      type="number"
                      min="0"
                      step="any"
                      className={`form-control ${String(weight).trim() === "" ||
                          !Number.isFinite(Number(weight)) ||
                          Number(weight) < 0
                          ? "is-invalid"
                          : ""
                        }`}
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      required
                    />
                    <div className="invalid-feedback">
                      Podaj obciążenie większe lub równe 0 kg.
                    </div>
                  </div>

                  <div className="volt-volume-preview mb-4">
                    <Activity size={22} />
                    <div>
                      <small>Planowana objętość</small>
                      <strong>
                        {Math.max(
                          0,
                          Number(sets) * Number(reps) * Number(weight)
                        ).toLocaleString("pl-PL")} kg
                      </strong>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-success w-100"
                    disabled={
                      saving ||
                      !name.trim() ||
                      !Number.isInteger(Number(sets)) ||
                      Number(sets) < 1 ||
                      !Number.isInteger(Number(reps)) ||
                      Number(reps) < 1 ||
                      String(weight).trim() === "" ||
                      !Number.isFinite(Number(weight)) ||
                      Number(weight) < 0
                    }
                  >
                    {saving
                      ? "Zapisywanie..."
                      : editingId
                        ? "Zapisz zmiany"
                        : "Dodaj ćwiczenie"}
                  </button>
                </form>
              </motion.section>
            </motion.div>
          )}

          <Toast key="exercise-toast" message={message} />

        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}