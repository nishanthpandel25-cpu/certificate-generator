# Online Certificate Generation and Verification System (MERN)

Full-stack certificate generation and verification platform using:
- React + Vite + Tailwind CSS
- Framer Motion + React Icons
- Node.js + Express.js
- MongoDB + Mongoose
- JWT admin auth
- PDFKit for PDF certificates
- QRCode for verification links
- Nodemailer for certificate email delivery
- nishanth

## Project Structure

```
promptathon/
  backend/
    controllers/
    middleware/
    models/
    routes/
    utils/
    generated-pdfs/
    uploads/
    server.js
  frontend/
    src/
      components/
      pages/
      services/
```

## Backend Setup

1. Open terminal in `backend`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create `.env` from `.env.example` and update values:
   - Set `MONGODB_URI`
   - Set `JWT_SECRET`
   - Set `FRONTEND_URL` to your frontend URL (for QR links)
   - Set `EMAIL_USER` and `EMAIL_PASS`
   - For Gmail, use `SMTP_SERVICE=gmail` and a Gmail App Password (16 chars)
   - For custom SMTP, set `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE` (and optionally leave `SMTP_SERVICE` empty)
4. Seed admin user:
   ```bash
   npm run seed-admin
   ```
5. Start backend:
   ```bash
   npm run dev
   ```

Backend runs at `http://localhost:5000`.

## Frontend Setup

1. Open terminal in `frontend`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create `.env` from `.env.example` and adjust API URL if needed.
4. Start frontend:
   ```bash
   npm run dev
   ```

Frontend runs at `http://localhost:5173`.

## Admin Credentials

Set credentials in backend `.env`:
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

Use these on `/login`.

## CSV Upload Format

Upload CSV in admin dashboard with headers:
- `name`
- `event`
- `date`

A sample file is available at:
- `backend/sample-participants.csv`

## API Routes

### Auth
- `POST /api/auth/login`

### Certificates
- `POST /api/certificates/generate` (admin JWT required)
- `POST /api/certificates/send-email` (admin JWT required)
- `GET /api/certificates` (admin JWT required)
- `GET /api/certificates/:certificateId` (public verification)

## Verification Flow

- QR code inside each generated certificate links to:
  - `https://yourdomain.com/verify/{certificateId}`
- The verification page shows:
  - Name
  - Event
  - Date
  - Status badge (`VALID`/`INVALID`)

## Notes

- Generated PDFs are served from:
  - `/generated-pdfs/{file}.pdf`
- CORS is configurable using `CORS_ORIGIN` in backend `.env`.
- Update `PDF_BASE_URL` for production file URLs.
