import 'dotenv/config';
import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { appointmentsRouter } from './api/routes/appointments';

const app = new Hono();

app.route('/appointments', appointmentsRouter);
app.get('/health', (c) => c.json({ ok: true }));

const port = Number(process.env.PORT || 8080);
serve({ fetch: app.fetch, port });
console.log(`Appointment Service listening on :${port}`);
