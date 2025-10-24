# Appointment Service (HonoJS)

Clean Architecture microservice that manages booking and orchestrates the Pre-Visit Summary packet delivery (AI Intake + Medical Records) as a FHIR Bundle.

## Structure
- `src/api/` Hono routes
- `src/application/` use-cases and orchestration
- `src/domain/` entities and FHIR types
- `src/infrastructure/` adapters (Intake, FileNest, FHIR, Notifications, Telemedicine, Payment, Consent), repositories, HTTP client
- `prisma/` PostgreSQL schema
- `tests/` Jest unit tests

## Quickstart
1. Copy `.env.example` to `.env` and set values.
2. Install deps:
```
npm install
```
3. Generate Prisma client and migrate DB:
```
npx prisma generate
npx prisma migrate dev --name init
```
4. Run tests:
```
npm test
```
5. Start dev server:
```
npm run dev
```

## API
- `POST /appointments/book` book appointment and trigger pre-visit bundle creation
- `GET /appointments/list?patientId=&doctorId=` list appointments
- `GET /appointments/:id` get details
- `POST /appointments/:id/cancel` cancel
- `GET /appointments/:id/summary` returns FHIR Bundle
- `POST /appointments/:id/livekit/session` create telemedicine session (stub)
- `POST /appointments/:id/payment` process payment (stub)

## Notes
- Adapters use environment base URLs. Replace placeholders with real endpoints.
- Notification and Consent adapters are stubs; wire to real services.
- Booking prevents double-booking by checking overlaps for the doctor.
