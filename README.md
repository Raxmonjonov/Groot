# Groot

Instagram/Pinterest ilhomidagi ijodiy media platforma — O'zbekiston bozoriga mo'ljallangan. Rasm/video yuklash, blog, QR kod generatsiyasi va hashtag orqali kashf qilish.

## Stack
- **Backend**: Django REST Framework, PostgreSQL (yoki lokal dev uchun SQLite), JWT (djangorestframework-simplejwt) + Google OAuth
- **Frontend**: React + Vite + Tailwind CSS
- **Fayl saqlash**: AWS S3 (django-storages), `USE_S3=False` bo'lsa lokal fayl tizimiga saqlanadi
- **Mobil**: Flutter (hozircha ushbu repo qamrovidan tashqarida)

## Backend ishga tushirish

```bash
cd backend
python -m venv venv
./venv/Scripts/activate        # Windows
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py createsuperuser   # ixtiyoriy, admin panel uchun
python manage.py runserver
```

API manzili: `http://127.0.0.1:8000/api/`

### `.env` da diqqat qiling
- `DB_NAME` bo'sh qoldirilsa — SQLite ishlatiladi (tezkor lokal dev uchun qulay). PostgreSQL ulamoqchi bo'lsangiz, `DB_NAME`/`DB_USER`/`DB_PASSWORD`/`DB_HOST`/`DB_PORT` ni to'ldiring.
- `USE_S3=False` bo'lsa media fayllar `backend/media/` papkasiga saqlanadi. Haqiqiy AWS S3 bucket sozlangach, `USE_S3=True` qiling va `AWS_*` o'zgaruvchilarini to'ldiring.
- `GOOGLE_OAUTH_CLIENT_ID` bo'sh bo'lsa, `/api/auth/google/` endpointi 503 qaytaradi — Google Cloud Console'da OAuth client yaratib shu yerga qo'ying.

### Asosiy endpointlar
- `POST /api/auth/register/`, `POST /api/auth/login/`, `POST /api/auth/refresh/`, `POST /api/auth/google/`, `GET/PATCH /api/auth/me/`, `GET /api/auth/users/<username>/`
- `GET/POST /api/posts/`, `POST /api/posts/<id>/like/` — `?username=` bilan filtrlash mumkin
- `GET/POST /api/blog/` (slug bo'yicha retrieve/update/delete)
- `GET/POST /api/qrcodes/`

## Frontend ishga tushirish

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Ilova manzili: `http://localhost:5173/`

### `.env` da diqqat qiling
- `VITE_API_BASE_URL` — backend API manzili (default: `http://127.0.0.1:8000/api`)
- `VITE_GOOGLE_CLIENT_ID` — bo'sh bo'lsa, "Google bilan kirish" tugmasi ko'rinadi, lekin ishlamaydi (haqiqiy client ID kerak)

## Loyiha tuzilishi

```
Groot/
  backend/
    groot/          # Django settings/urls
    accounts/        # User, JWT, Google OAuth
    core/            # umumiy Hashtag modeli
    posts/           # media yuklash (rasm/video)
    blog/            # blog postlari
    qrcodes/         # QR kod generatsiyasi
  frontend/
    src/
      api/           # axios client (JWT interceptor bilan)
      context/       # AuthContext
      components/    # Navbar, PostCard, ProtectedRoute
      pages/          # Feed, Login, Register, Upload, Blog*, QRGenerator, Profile
```

## Hozircha qilinmagan / keyingi qadamlar
- Haqiqiy AWS S3 va Google OAuth kalitlari hali sozlanmagan (`.env` fayllarida placeholder)
- Flutter mobil ilova hali yaratilmagan
- Testlar (pytest/Jest) hali yozilmagan

## Render'ga deploy qilish

Repo ildizidagi `render.yaml` orqali backend (Web Service), Postgres (Free tier) va frontend (Static Site) bittada deploy qilinadi.

1. https://render.com — GitHub orqali ro'yxatdan o'ting.
2. Dashboard'da **New +** → **Blueprint** → shu GitHub repo'ni (`Raxmonjonov/Groot`) tanlang. Render `render.yaml`ni avtomatik topadi.
3. **Apply** bosing — `groot-db`, `groot-backend`, `groot-frontend` resurslari yaratiladi.
4. `groot-backend` xizmatida quyidagi maxfiy env o'zgaruvchilarni qo'lda to'ldiring (Dashboard → Environment):
   - `GOOGLE_OAUTH_CLIENT_ID` (ixtiyoriy — bo'sh bo'lsa shu endpoint ishlamaydi)
   - `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` / `AWS_STORAGE_BUCKET_NAME` (agar `USE_S3=True` qilsangiz)
5. `groot-frontend` xizmatida `VITE_GOOGLE_CLIENT_ID`ni xohlasangiz to'ldiring.

**Muhim eslatma — media fayllar:** `USE_S3=False` bo'lsa, yuklangan rasm/videolar Render'ning vaqtinchalik disk fazosida saqlanadi va har bir qayta deploy/restart'da **yo'qoladi**. Productionda doimiy saqlash uchun AWS S3'ni yoqing (`USE_S3=True` + `AWS_*` o'zgaruvchilari) yoki Render Disk (pullik) qo'shing.

Xizmat nomlarini (`groot-backend`, `groot-frontend`) o'zgartirsangiz, `render.yaml` ichidagi `CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS` va `VITE_API_BASE_URL` qiymatlarini ham mos ravishda yangilang — bu URL'lar Render xizmat nomidan kelib chiqib qo'lda yozilgan (`https://<xizmat-nomi>.onrender.com`).
