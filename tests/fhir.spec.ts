import { AppointmentService } from '../src/application/services/AppointmentService';

jest.mock('../src/infrastructure/repositories/AppointmentRepository', () => {
  let item: any; 
  return { 
    AppointmentRepository: class { 
      async create(d:any){ item=d; return d } 
      async findById(id:string){ return item } 
      async update(id:string, data:any){ item = { ...item, ...data }; return item } 
      async list(){ return [item] } 
      async existsOverlap(){ return false } 
    } 
  };
});

jest.mock('../src/infrastructure/adapters/IntakeAdapter', () => ({ IntakeAdapter: class { async getPreVisitSummary(){ return { resourceType:'ClinicalImpression', id:'ciX', description:'AI Summary' } } } }));
jest.mock('../src/infrastructure/adapters/FileNestAdapter', () => ({ FileNestAdapter: class { async getMedicalSummary(){ return { resourceType:'DocumentReference', id:'drX', description:'Records' } } } }));
jest.mock('../src/infrastructure/adapters/FHIRAdapter', () => ({ FHIRAdapter: class { async createAppointment(a:any){ return { ...a, id:'apX' } } async createBundle(b:any){ return { ...b, id:'buX' } } async read(){ return { resourceType:'Bundle', id:'buX' } } } }));
jest.mock('../src/infrastructure/adapters/NotificationAdapter', () => ({ NotificationAdapter: class { async sendDoctorSummary(){} } }));
jest.mock('../src/infrastructure/adapters/TelemedicineAdapter', () => ({ TelemedicineAdapter: class { async createSession(){ return { room:'roomX', url:'urlX' } } } }));
jest.mock('../src/infrastructure/adapters/PaymentAdapter', () => ({ PaymentAdapter: class { async process(){ return { status:'skipped' } } } }));
jest.mock('../src/infrastructure/adapters/ConsentAdapter', () => ({ ConsentAdapter: class { async validateConsent(){ return true } } }));


describe('FHIR Bundle aggregation', () => {
  it('stores bundle id on appointment and retrievable via summary endpoint logic', async () => {
    const svc = new AppointmentService();
    const appt = await svc.book({ patientId:'p2', doctorId:'d2', start:new Date().toISOString(), end:new Date(Date.now()+3600000).toISOString(), type:'telemedicine' });
    expect(appt.preVisitBundleId).toBe('buX');
    const bundle = await svc.getPreVisitBundle(appt.id);
    expect(bundle && (bundle as any).id).toBe('buX');
  });
});
