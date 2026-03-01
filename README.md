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
- Test: pytest + FastAPI TestClient

## Kurulum

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Uygulamayi Calistirma

```bash
uvicorn app.main:app --reload
```

Uygulama: [http://127.0.0.1:8000](http://127.0.0.1:8000)

## Testler

```bash
pytest -q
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
