# Ikonex Academy — Student Management System

A full-stack web application for managing students, classes, subjects, scores, and academic reports.

**Stack:** Django REST Framework · PostgreSQL · React (Vite) · ReportLab

---

## Project Structure

```
ikonex_academy/
├── backend/           # Django API
│   ├── academy/       # Main app (models, views, serializers)
│   │   └── utils/     # PDF generation
│   └── ikonex/        # Django project settings & URLs
└── frontend/          # React SPA
    └── src/
        ├── api/        # Centralized API client
        ├── pages/      # Dashboard, Streams, Students, Subjects, Scores, Reports
        └── styles/     # Global CSS
```

---

## Setup & Installation

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL 14+

### 1. Database

```sql
CREATE DATABASE ikonex_academy;
CREATE USER ikonex_user WITH PASSWORD 'yourpassword';
GRANT ALL PRIVILEGES ON DATABASE ikonex_academy TO ikonex_user;
```

### 2. Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your DB credentials and secret key

# Run migrations
python manage.py makemigrations
python manage.py migrate

# Create superuser (for Django admin)
python manage.py createsuperuser

# Seed default grading scale (optional helper)
python manage.py shell -c "
from academy.models import GradingScale
scales = [
    ('A', 80, 100, 12, 'Excellent'),
    ('B+', 75, 79, 11, 'Very Good'),
    ('B', 70, 74, 10, 'Good'),
    ('C+', 65, 69, 9, 'Fairly Good'),
    ('C', 60, 64, 8, 'Average'),
    ('D+', 55, 59, 7, 'Below Average'),
    ('D', 50, 54, 6, 'Poor'),
    ('E', 0, 49, 5, 'Fail'),
]
for name, mn, mx, pts, rem in scales:
    GradingScale.objects.get_or_create(name=name, defaults=dict(min_score=mn, max_score=mx, points=pts, remarks=rem))
print('Grading scales seeded.')
"

# Start development server
python manage.py runserver
```

Backend runs at: **http://localhost:8000**
Django Admin: **http://localhost:8000/admin**

### 3. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Configure API URL (optional, defaults to http://localhost:8000/api)
echo "VITE_API_URL=http://localhost:8000/api" > .env

# Start development server
npm run dev
```

Frontend runs at: **http://localhost:3000**

---

## API Reference

All endpoints are prefixed with `/api/`.

| Resource | Endpoints |
|---|---|
| Streams | `GET/POST /streams/` · `GET/PUT/DELETE /streams/{id}/` |
| | `GET /streams/{id}/students/` · `GET /streams/{id}/subjects/` |
| Subjects | `GET/POST /subjects/` · `GET/PUT/DELETE /subjects/{id}/` |
| Students | `GET/POST /students/` · `GET/PUT/DELETE /students/{id}/` |
| | `GET /students/{id}/results/?exam_type={id}` |
| | `GET /students/{id}/report_card/?exam_type={id}` |
| Scores | `GET/POST /scores/` · `GET/PUT/DELETE /scores/{id}/` |
| | `GET /scores/class_performance/?stream=&subject=&exam_type=` |
| | `GET /scores/class_report_pdf/?stream=&exam_type=` |
| Exam Types | `GET/POST /exam-types/` · `GET/PUT/DELETE /exam-types/{id}/` |
| Grading Scales | `GET/POST /grading-scales/` · `GET/PUT/DELETE /grading-scales/{id}/` |

Query parameters for filtering:
- `/students/?stream={id}` — filter by stream
- `/students/?search={query}` — search by name or admission number
- `/scores/?student={id}&subject={id}&exam_type={id}` — filter scores

---

## Deployment

### Backend (Railway / Render)

1. Set environment variables (all keys from `.env.example`)
2. Set `DEBUG=False` and `ALLOWED_HOSTS=yourdomain.com`
3. Run: `gunicorn ikonex.wsgi:application`
4. Run migrations: `python manage.py migrate`

### Frontend (Vercel / Netlify)

```bash
cd frontend
npm run build   # outputs to dist/
```

Set `VITE_API_URL=https://your-backend-url.com/api` in Vercel environment variables.

---

## System Usage

### Typical Workflow

1. **Create Class Streams** — e.g. Form 1A, Form 1B, Form 2A
2. **Create Subjects** — e.g. Mathematics, English, Science; assign to streams
3. **Create Exam Types** — e.g. "Term 1 End Exam 2025/2026", set max score and weight
4. **Register Students** — assign each to a class stream
5. **Record Scores** — enter scores per student, per subject, per exam type
6. **View Results** — view individual student results with grades and class position
7. **Generate Reports** — download individual PDF report cards or full class reports

### Grading Scale

Configure via Django Admin or the API. Default scale (KCSE-style):

| Grade | Range | Remarks |
|---|---|---|
| A | 80–100 | Excellent |
| B+ | 75–79 | Very Good |
| B | 70–74 | Good |
| C+ | 65–69 | Fairly Good |
| C | 60–64 | Average |
| D+ | 55–59 | Below Average |
| D | 50–54 | Poor |
| E | 0–49 | Fail |

---

## Architecture & Design Decisions

- **Django REST Framework** — clean ViewSets, router-based URL registration, built-in pagination and filtering
- **PostgreSQL** — relational integrity; `unique_together` constraints prevent duplicate score submissions
- **ReportLab** — pure-Python PDF generation with no external services needed
- **React + Vite** — fast HMR in development, lean production builds
- **Centralized API client** — single `src/api/client.js` makes all HTTP calls, easy to swap base URLs for deployment
- **Score validation** — enforced at both model level (`clean()`) and serializer level to prevent scores exceeding `max_score`
- **Position calculation** — computed on-the-fly from DB aggregates, always up to date

---

## Git Setup

```bash
cd ikonex_academy
git init
git add .
git commit -m "Initial commit: Ikonex Academy SMS"
git remote add origin https://github.com/yourusername/ikonex-academy.git
git push -u origin main
```

---

*Built for Ikonex Systems Software Developer Intern Practical Assessment — June 2026*
