# FitPlanner – Planer treningów

## Opis projektu

FitPlanner to aplikacja webowa przeznaczona dla osób
planujących treningi siłowe i monitorujących swoje postępy.
Aplikacja umożliwia zarządzanie treningami oraz przypisanymi
do nich ćwiczeniami.

## Wykorzystane technologie

- Next.js – aplikacja i API REST.
- Bootstrap – interfejs użytkownika.
- Playwright – testy automatyczne.
- SQLite – trwałe przechowywanie danych.

## Wymagania

- Node.js
- npm
- Git

## Instalacja i uruchomienie

```bash
npm install
npm run dev
```

Aplikacja dostępna jest pod adresem:
http://localhost:3000

Plik .env.example zawiera przykładową konfigurację.
DATABASE_PATH określa ścieżkę do bazy SQLite.
Baza danych tworzona jest automatycznie.

## API REST

| Metoda | Endpoint | Opis |
|---|---|---|
| GET | /api/workouts | Lista treningów |
| POST | /api/workouts | Dodawanie treningu |
| GET | /api/workouts/{id} | Szczegóły treningu |
| PUT | /api/workouts/{id} | Edycja treningu |
| DELETE | /api/workouts/{id} | Usuwanie treningu |
| GET | /api/workouts/{id}/exercises | Lista ćwiczeń |
| POST | /api/workouts/{id}/exercises | Dodawanie ćwiczenia |
| GET | /api/workouts/{id}/exercises/{exerciseId} | Szczegóły ćwiczenia |
| PUT | /api/workouts/{id}/exercises/{exerciseId} | Edycja ćwiczenia |
| DELETE | /api/workouts/{id}/exercises/{exerciseId} | Usuwanie ćwiczenia |

### Przykład żądania

POST /api/workouts

```json
{
  "name": "Trening plecow",
  "date": "2026-12-10",
  "notes": "Trening silowy"
}
```

### Przykład odpowiedzi – HTTP 201

```json
{
  "id": 1,
  "name": "Trening plecow",
  "date": "2026-12-10",
  "notes": "Trening silowy"
}
```

## Kody odpowiedzi HTTP

- 200 – poprawne pobranie lub aktualizacja danych.
- 201 – utworzenie zasobu.
- 204 – usunięcie zasobu.
- 400 – niepoprawne dane wejściowe.
- 404 – zasób nie istnieje.

## Bezpieczeństwo

- Walidacja danych po stronie serwera.
- Parametryzowane zapytania SQL.
- Klucze obce i integralność danych.
- Konfiguracja przez zmienne środowiskowe.
- Wykluczenie lokalnej bazy i pliku .env z repozytorium.

## Interfejs użytkownika

Aplikacja FitPlanner posiada pięć ekranów:

- Dashboard – podsumowanie treningów, statystyki i wykres aktywności.
- Treningi – lista treningów z wyszukiwaniem oraz operacjami CRUD.
- Kalendarz – planowanie treningów według dat.
- Statystyki – wizualizacja danych treningowych.
- Szczegóły treningu – zarządzanie ćwiczeniami, seriami,
  powtórzeniami i obciążeniem.

Interfejs wykorzystuje Bootstrap, autorski motyw VOLT,
Motion, Lucide React oraz Recharts.

Zastosowano komponenty wielokrotnego użytku (StatCard i Toast),
walidację formularzy, komunikaty błędów, potwierdzenia usuwania
oraz powiadomienia o powodzeniu operacji.

Aplikacja jest responsywna i dostosowana do urządzeń mobilnych.

## Zrzuty ekranu

### Dashboard

![Dashboard](screenshots/dashboard.png)

### Szczegóły treningu

![Szczegóły treningu](screenshots/workout.png)

### Widok mobilny

![Widok mobilny](screenshots/mobile.png)