import { Hono } from 'hono';
import { z } from 'zod';
import { AppointmentService } from '../../application/services/AppointmentService';

export const appointmentsRouter = new Hono();
const svc = new AppointmentService();

const bookSchema = z.object({
  patientId: z.string(),
  doctorId: z.string(),
  start: z.string(),
  end: z.string(),
  type: z.enum(['in_person', 'telemedicine']).default('in_person')
});

appointmentsRouter.get('/list', async (c) => {
  const patientId = c.req.query('patientId') || undefined;
  const doctorId = c.req.query('doctorId') || undefined;
  const items = await svc.list({ patientId, doctorId });
  return c.json(items);
});

appointmentsRouter.post('/book', async (c) => {
  const body = await c.req.json();
  const input = bookSchema.parse(body);
  const result = await svc.book(input);
  return c.json(result);
});

appointmentsRouter.post('/:id/cancel', async (c) => {
  const id = c.req.param('id');
  const result = await svc.cancel(id);
  return c.json(result);
});

appointmentsRouter.get('/:id', async (c) => {
  const id = c.req.param('id');
  const appt = await svc.get(id);
  if (!appt) return c.notFound();
  return c.json(appt);
});

appointmentsRouter.get('/:id/summary', async (c) => {
  const id = c.req.param('id');
  const bundle = await svc.getPreVisitBundle(id);
  if (!bundle) return c.notFound();
  return c.json(bundle);
});

appointmentsRouter.post('/:id/livekit/session', async (c) => {
  const id = c.req.param('id');
  const session = await svc.createTelemedicineSession(id);
  return c.json(session);
});

appointmentsRouter.post('/:id/payment', async (c) => {
  const id = c.req.param('id');
  const res = await svc.processPayment(id);
  return c.json(res);
});
