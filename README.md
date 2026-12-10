# FitPlanner – Planer treningów

## Opis projektu

FitPlanner to aplikacja webowa przeznaczona dla osób
planujących treningi siłowe i monitorujących swoje postępy.
Aplikacja umożliwia zarządzanie treningami oraz przypisanymi
do nich ćwiczeniami.

## Wykorzystane frameworki

| Framework | Wersja | Kategoria | Rola | Wykorzystane elementy |
|---|---|---|---|---|
| Next.js | 16.5.1 | A | Framework aplikacyjny | App Router, Route Handlers, routing dynamiczny, API REST |
| Bootstrap | 5.3.9 | B | Framework UI | Formularze, przyciski, walidacja wizualna, klasy responsywne |
| Playwright | 1.65.2 | C | Framework testowy | Testy API, testy E2E, scenariusze negatywne, test mobilny |

### Dodatkowe technologie

- TypeScript – statyczne typowanie kodu.
- SQLite – trwałe przechowywanie danych.
- Motion – animacje interfejsu.
- Lucide React – ikony.
- Recharts – wykresy i wizualizacja danych.

## Wymagania

Środowisko wykorzystane podczas realizacji i testowania projektu:

- Node.js 26.15.0
- npm 11.21.3
- Git
- Przeglądarka Chromium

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

## Testy automatyczne

Do testowania aplikacji wykorzystano Playwright
(kategoria C – framework testowy).

Przygotowano 12 testów automatycznych:
- 8 testów API REST,
- 4 testy interfejsu użytkownika.

Testy obejmują operacje CRUD, walidację danych,
scenariusze negatywne oraz responsywność aplikacji.

Uruchomienie testów:

```bash
npx playwright install chromium
npx playwright test
```

Testy korzystają z osobnej bazy fitplanner-test.db
oraz serwera na porcie 3001.

Wynik: 12/12 testów zakończonych powodzeniem.

## Bezpieczeństwo

Zastosowane zabezpieczenia:

- Walidacja danych po stronie klienta i serwera.
- Parametryzowane zapytania SQL.
- Konfiguracja za pomocą zmiennych środowiskowych.
- Wykluczenie pliku .env i baz danych z repozytorium.
- Udostępnienie bezpiecznego pliku .env.example.
- Obsługa błędów i odpowiednich kodów HTTP.
- Kontrola historii Git pod kątem danych poufnych.
- Klucze obce i integralność danych.

Audyt zależności wykonano poleceniem npm audit.

Wynik audytu (10.12.2026): 0 wykrytych podatności.
W chwili wykonania audytu nie stwierdzono znanych
podatności w zależnościach projektu.

## Uruchomienie produkcyjne

```bash
npm install
npm run build
npm run start
```

Aplikacja dostępna jest pod adresem:
http://localhost:3000