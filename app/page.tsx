"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import StatCard from "@/components/StatCard";
import Toast from "@/components/Toast";
import { motion, AnimatePresence, MotionConfig } from "motion/react";
import {
  Activity, Dumbbell, CalendarDays, LayoutDashboard,
  Plus, Search, ArrowUpRight, Pencil, Trash2, X,
  Zap, Layers, ChartNoAxesCombined, ChevronLeft,
  ChevronRight
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid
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

type View = "dashboard" | "workouts" | "calendar" | "stats";

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function Home() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [exerciseMap, setExerciseMap] = useState<Record<number, Exercise[]>>({});
  const [view, setView] = useState<View>("dashboard");
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [calendarDate, setCalendarDate] = useState(new Date());

  async function loadWorkouts() {
    try {
      const response = await fetch("/api/workouts");
      if (!response.ok) throw new Error();

      const data: Workout[] = await response.json();

      const entries = await Promise.all(
        data.map(async (workout) => {
          const res = await fetch(`/api/workouts/${workout.id}/exercises`);
          if (!res.ok) throw new Error();
          return [workout.id, await res.json()] as const;
        })
      );

      setWorkouts(data);
      setExerciseMap(Object.fromEntries(entries));
    } catch {
      setError("Nie udało się pobrać danych.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadWorkouts();
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!message) return;
    const timeout = setTimeout(() => setMessage(""), 3500);
    return () => clearTimeout(timeout);
  }, [message]);

  function openForm(workout?: Workout, selectedDate?: string) {
    setEditingId(workout?.id ?? null);
    setName(workout?.name ?? "");
    setDate(workout?.date ?? selectedDate ?? dateKey(new Date()));
    setNotes(workout?.notes ?? "");
    setError("");
    setFormOpen(true);
  }

  async function saveWorkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Podaj nazwę treningu.");
      return;
    }

    if (!date) {
      setError("Wybierz datę treningu.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        editingId ? `/api/workouts/${editingId}` : "/api/workouts",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, date, notes }),
        }
      );

      if (!response.ok) {
        const data = await response.json();
        setError(data.error || "Nie udało się zapisać treningu.");
        return;
      }

      setMessage(editingId ? "Zapisano zmiany." : "Dodano trening.");
      setFormOpen(false);
      await loadWorkouts();
    } catch {
      setError("Błąd połączenia z serwerem.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteWorkout(id: number) {
    if (!window.confirm("Usunąć trening wraz z ćwiczeniami?")) return;

    try {
      const response = await fetch(`/api/workouts/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error();

      setMessage("Usunięto trening.");
      await loadWorkouts();
    } catch {
      setError("Nie udało się usunąć treningu.");
    }
  }

  const exercises = Object.values(exerciseMap).flat();
  const totalSets = exercises.reduce((sum, e) => sum + e.sets, 0);
  const totalVolume = exercises.reduce(
    (sum, e) => sum + e.sets * e.reps * e.weight, 0
  );

  const filtered = workouts.filter((w) =>
    `${w.name} ${w.date} ${w.notes || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const chartData = Array.from({ length: 7 }, (_, i) => {
    const day = new Date();
    day.setDate(day.getDate() - 6 + i);

    const matching = workouts.filter((w) => w.date === dateKey(day));

    return {
      day: day.toLocaleDateString("pl-PL", { weekday: "short" }),
      treningi: matching.length,
      objetosc: matching.reduce(
        (sum, w) => sum + (exerciseMap[w.id] || []).reduce(
          (s, e) => s + e.sets * e.reps * e.weight, 0
        ), 0
      ),
    };
  });

  const navigation = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "workouts", label: "Treningi", icon: Dumbbell },
    { id: "calendar", label: "Kalendarz", icon: CalendarDays },
    { id: "stats", label: "Statystyki", icon: ChartNoAxesCombined },
  ] as const;

  const stats = [
    { label: "Treningi", value: workouts.length, icon: Dumbbell },
    { label: "Ćwiczenia", value: exercises.length, icon: Activity },
    { label: "Serie", value: totalSets, icon: Layers },
    {
      label: "Objętość",
      value: `${totalVolume.toLocaleString("pl-PL")} kg`,
      icon: Zap,
    },
  ];

  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;

  const calendarDays = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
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
            {navigation.map((item) => (
              <button
                key={item.id}
                className={`volt-nav ${view === item.id ? "active" : ""}`}
                onClick={() => setView(item.id)}
                aria-current={view === item.id ? "page" : undefined}
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </button>
            ))}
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
              <div className="volt-eyebrow">TWÓJ WORKSPACE</div>
              <h1>{navigation.find((n) => n.id === view)?.label}</h1>
            </div>

            <button className="btn btn-success" onClick={() => openForm()}>
              <Plus size={19} /> Nowy trening
            </button>
          </header>

          {error && !formOpen && (
            <div className="alert alert-danger" role="alert">{error}</div>
          )}

          {loading && <p className="text-secondary">Ładowanie danych...</p>}

          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              {view === "dashboard" && (
                <section className="volt-hero">
                  <div className="volt-hero-content">
                    <div className="volt-eyebrow">
                      <Zap size={14} /> BUILD YOUR MOMENTUM
                    </div>
                    <h2>Twoja forma.<br /><span>Twoje zasady.</span></h2>
                    <p>Zaplanuj trening, śledź aktywność i buduj swój progres.</p>
                    <button className="btn btn-success" onClick={() => openForm()}>
                      Zaplanuj trening <ArrowUpRight size={18} />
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
              )}

              {(view === "dashboard" || view === "stats") && (
                <>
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

                  <section className="volt-panel mb-4">
                    <div className="volt-panel-heading">
                      <div>
                        <div className="volt-eyebrow">ACTIVITY TRACKER</div>
                        <h2>Training Pulse</h2>
                      </div>
                      <span className="volt-chip">Ostatnie 7 dni</span>
                    </div>

                    <div style={{ width: "100%", height: 240 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                          <defs>
                            <linearGradient id="pulse" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#c4f542" stopOpacity={0.3} />
                              <stop offset="100%" stopColor="#c4f542" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid stroke="#282d39" strokeDasharray="4 4" vertical={false} />
                          <XAxis dataKey="day" stroke="#9299ab" tickLine={false} />
                          <YAxis stroke="#9299ab" allowDecimals={false} tickLine={false} />
                          <Tooltip
                            contentStyle={{
                              background: "#191d27",
                              border: "1px solid #343a48",
                              borderRadius: 12,
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="treningi"
                            name="Treningi"
                            stroke="#c4f542"
                            strokeWidth={3}
                            fill="url(#pulse)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </section>
                </>
              )}

              {view === "stats" && (
                <section className="volt-panel">
                  <h2>Objętość treningowa (kg)</h2>
                  <div style={{ width: "100%", height: 260 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <CartesianGrid stroke="#282d39" vertical={false} />
                        <XAxis dataKey="day" stroke="#9299ab" />
                        <YAxis stroke="#9299ab" />
                        <Tooltip contentStyle={{ background: "#191d27" }} />
                        <Area
                          type="monotone"
                          dataKey="objetosc"
                          name="Objętość (kg)"
                          stroke="#a78bfa"
                          fill="#a78bfa"
                          fillOpacity={0.12}
                          strokeWidth={3}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </section>
              )}

              {(view === "dashboard" || view === "workouts") && (
                <section className="volt-panel">
                  <div className="volt-panel-heading">
                    <div>
                      <div className="volt-eyebrow">TRAINING LOG</div>
                      <h2>Twoje treningi</h2>
                    </div>
                    <span className="volt-chip">{workouts.length} treningów</span>
                  </div>

                  <div className="volt-search">
                    <Search size={19} />
                    <input
                      placeholder="Szukaj treningu..."
                      aria-label="Szukaj treningu"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>

                  {!loading && filtered.length === 0 && (
                    <div className="volt-empty">
                      <Dumbbell size={38} />
                      <h3>Nie znaleziono treningów</h3>
                      <p>Dodaj trening lub zmień wyszukiwanie.</p>
                    </div>
                  )}

                  <div className="volt-workouts">
                    {filtered.map((workout) => (
                      <motion.article
                        layout
                        className="volt-workout"
                        key={workout.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        <div className="volt-workout-icon">
                          <Dumbbell size={23} />
                        </div>

                        <div className="volt-workout-info">
                          <h3>{workout.name}</h3>
                          <span>
                            {formatDate(workout.date)} · {(exerciseMap[workout.id] || []).length} ćwiczeń
                          </span>
                          {workout.notes && <p>{workout.notes}</p>}
                        </div>

                        <div className="volt-workout-actions">
                          <button
                            className="volt-icon-btn"
                            aria-label={`Edytuj ${workout.name}`}
                            onClick={() => openForm(workout)}
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            className="volt-icon-btn danger"
                            aria-label={`Usuń ${workout.name}`}
                            onClick={() => deleteWorkout(workout.id)}
                          >
                            <Trash2 size={17} />
                          </button>

                          <Link
                            href={`/workouts/${workout.id}`}
                            className="volt-details"
                          >
                            Szczegóły <ArrowUpRight size={17} />
                          </Link>
                        </div>
                      </motion.article>
                    ))}
                  </div>
                </section>
              )}

              {view === "calendar" && (
                <section className="volt-panel">
                  <div className="volt-panel-heading">
                    <h2>
                      {calendarDate.toLocaleDateString("pl-PL", {
                        month: "long", year: "numeric",
                      })}
                    </h2>
                    <div className="d-flex gap-2">
                      <button
                        className="volt-icon-btn"
                        aria-label="Poprzedni miesiąc"
                        onClick={() => setCalendarDate(new Date(year, month - 1, 1))}
                      >
                        <ChevronLeft />
                      </button>
                      <button
                        className="volt-icon-btn"
                        aria-label="Następny miesiąc"
                        onClick={() => setCalendarDate(new Date(year, month + 1, 1))}
                      >
                        <ChevronRight />
                      </button>
                    </div>
                  </div>

                  <div className="volt-calendar">
                    {["Pn", "Wt", "Śr", "Cz", "Pt", "So", "Nd"].map((day) => (
                      <div className="volt-weekday" key={day}>{day}</div>
                    ))}

                    {calendarDays.map((day, i) => {
                      if (day === null) return <div key={`empty-${i}`} />;

                      const key = dateKey(new Date(year, month, day));
                      const daily = workouts.filter((w) => w.date === key);

                      return (
                        <div
                          key={key}
                          className={`volt-day ${key === dateKey(new Date()) ? "today" : ""}`}
                        >
                          <button
                            className="volt-day-number"
                            aria-label={`Dodaj trening ${key}`}
                            onClick={() => openForm(undefined, key)}
                          >
                            {day}
                          </button>

                          {daily.map((w) => (
                            <Link
                              key={w.id}
                              href={`/workouts/${w.id}`}
                              className="volt-calendar-event"
                            >
                              {w.name}
                            </Link>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </motion.div>
          </AnimatePresence>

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
                aria-labelledby="form-title"
              >
                <div className="volt-panel-heading">
                  <h2 id="form-title">
                    {editingId ? "Edytuj trening" : "Nowy trening"}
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
                  <div className="alert alert-danger" role="alert">{error}</div>
                )}

                <form onSubmit={saveWorkout} noValidate>
                  <div className="mb-4">
                    <label htmlFor="name" className="form-label">
                      Nazwa treningu
                    </label>

                    <input
                      id="name"
                      className={`form-control ${!name.trim() ? "is-invalid" : ""}`}
                      placeholder="np. Push Day"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      aria-invalid={!name.trim()}
                      aria-describedby="name-feedback"
                      required
                      autoFocus
                    />

                    {!name.trim() && (
                      <div id="name-feedback" className="invalid-feedback">
                        Podaj nazwę treningu.
                      </div>
                    )}
                  </div>

                  <div className="mb-4">
                    <label htmlFor="date" className="form-label">
                      Data treningu
                    </label>

                    <input
                      id="date"
                      type="date"
                      className={`form-control ${!date ? "is-invalid" : ""}`}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      aria-invalid={!date}
                      aria-describedby="date-feedback"
                      required
                    />

                    {!date && (
                      <div id="date-feedback" className="invalid-feedback">
                        Wybierz datę treningu.
                      </div>
                    )}
                  </div>

                  <label htmlFor="notes" className="form-label">
                    Notatki
                  </label>

                  <textarea
                    id="notes"
                    className="form-control mb-4"
                    rows={5}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Twój plan, cele, dodatkowe informacje..."
                  />

                  <button
                    className="btn btn-success w-100"
                    disabled={saving || !name.trim() || !date}
                    type="submit"
                  >
                    {saving
                      ? "Zapisywanie..."
                      : editingId
                        ? "Zapisz zmiany"
                        : "Dodaj trening"}
                  </button>
                </form>
              </motion.section>
            </motion.div>
          )}

          <Toast key="workout-toast" message={message} />

        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}