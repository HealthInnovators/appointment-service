import { PrismaClient } from '@prisma/client';
import { AppointmentEntity } from '../../domain/models/Appointment';

const prisma = new PrismaClient();

export class AppointmentRepository {
  async create(data: Omit<AppointmentEntity, 'createdAt' | 'updatedAt'>): Promise<AppointmentEntity> {
    const res = await prisma.appointment.create({ data });
    return res as any;
  }
  async update(id: string, data: Partial<AppointmentEntity>): Promise<AppointmentEntity> {
    const res = await prisma.appointment.update({ where: { id }, data });
    return res as any;
  }
  async findById(id: string): Promise<AppointmentEntity | null> {
    return (await prisma.appointment.findUnique({ where: { id } })) as any;
  }
  async list(filter: { patientId?: string; doctorId?: string }) {
    return prisma.appointment.findMany({ where: { ...filter }, orderBy: { start: 'desc' } }) as any;
  }
  async existsOverlap(doctorId: string, start: Date, end: Date): Promise<boolean> {
    const count = await prisma.appointment.count({
      where: {
        doctorId,
        status: { in: ['booked', 'fulfilled'] },
        NOT: [{ end: { lte: start } }, { start: { gte: end } }]
      }
    });
    return count > 0;
  }
}
