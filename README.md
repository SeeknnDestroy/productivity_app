# Productivity App V1

Turkce arayuzlu, `PARA + Haftalik Gozden Gecirme` temelli bir verimlilik sistemi.

## Ozellikler

- Inbox capture ve clarify akisi (`task`, `project`, `resource`)
- PARA varlik yonetimi (`areas`, `projects`, `resources`, `archive`)
- Task planlama (oncelik, durum, due date, timebox)
- Haftalik review ozeti ve dashboard KPI kartlari
- Aliskanlik takibi (gunluk check-in, current/longest streak, haftalik oran)
- Demo seed ve bos reset modlari

## Teknoloji

- Backend: FastAPI + Pydantic + sqlite3
- Frontend: Server-rendered HTML + Vanilla JS + Chart.js
- Veritabani: SQLite (`data/app.db`)
- Paket ve ortam yonetimi: `uv`
- Test: pytest + FastAPI TestClient

## Kurulum

```bash
uv python install 3.11
uv sync --dev
```

## Uygulamayi Calistirma

```bash
uv run uvicorn app.main:app --reload
```

Uygulama: [http://127.0.0.1:8000](http://127.0.0.1:8000)

## Testler

```bash
uv run pytest -q
```

## Runtime Notlari

- Proje `Python 3.11` ile calisir. Repo kokundeki `.python-version` dosyasi bu runtime'ı sabitler.
- Destructive sistem endpoint'leri varsayilan olarak kapalidir.
- Demo veri yuklemek veya reset yapmak gerekiyorsa uygulamayi su sekilde baslatin:

```bash
PRODUCTIVITY_ENABLE_SYSTEM_MUTATIONS=1 uv run uvicorn app.main:app --reload
```

## API Ozeti

- Inbox
  - `POST /api/v1/inbox/items`
  - `GET /api/v1/inbox/items`
  - `PATCH /api/v1/inbox/items/{inbox_item_id}/clarify`
- PARA
  - `GET /api/v1/areas`
  - `POST /api/v1/areas`
  - `GET /api/v1/projects`
  - `POST /api/v1/projects`
  - `PATCH /api/v1/projects/{project_id}`
  - `POST /api/v1/resources`
  - `POST /api/v1/archive/items/{item_id}`
- Tasks
  - `GET /api/v1/tasks`
  - `POST /api/v1/tasks`
  - `PATCH /api/v1/tasks/{task_id}`
  - `POST /api/v1/tasks/{task_id}/timebox`
- Habits
  - `GET /api/v1/habits`
  - `POST /api/v1/habits`
  - `POST /api/v1/habits/{habit_id}/checkins`
  - `GET /api/v1/habits/summary`
- Review / Dashboard
  - `GET /api/v1/review/weekly?week=YYYY-WW`
  - `GET /api/v1/dashboard/overview`
- System
  - `POST /api/v1/system/seed`
  - `POST /api/v1/system/reset`

## Seed ve Reset

- Asagidaki istekler icin uygulama `PRODUCTIVITY_ENABLE_SYSTEM_MUTATIONS=1` ile baslatilmis olmalidir.
- Demo verisi yuklemek icin:

```bash
curl -X POST http://127.0.0.1:8000/api/v1/system/seed \
  -H "Content-Type: application/json" \
  -d '{"mode":"demo"}'
```

- Bos baslangic:

```bash
curl -X POST http://127.0.0.1:8000/api/v1/system/seed \
  -H "Content-Type: application/json" \
  -d '{"mode":"empty"}'
```

- Tum veriyi sifirlama:

```bash
curl -X POST http://127.0.0.1:8000/api/v1/system/reset
```

## Yol Haritasi (V2)

- Google Drive senkronizasyonu
- AI destekli haftalik ozet ve oncelik onerileri
- Takvim entegrasyonlari
- Multi-user kimlik dogrulama
