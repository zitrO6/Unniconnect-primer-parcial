import { UniversityAAdapter } from './university-a.adapter';
import { Student } from '../../students/interfaces/student.interface';

describe('UniversityAAdapter', () => {
  const student: Student = {
    id: 7,
    nombres: 'Carlos',
    apellidos: 'Perez',
    matricula: 'UA-2026-001',
    carrera: 'Ingeniería de Sistemas',
    semestre: 7,
    promedio: 85,
    documento: '1234567',
    email: 'carlos.perez@universidad-a.edu',
    estado: 'ACTIVO',
  };

  afterEach(() => {
    delete process.env.UNIVERSITY_CODE;
    delete process.env.UNIVERSITY_NAME;
  });

  it('transforms the local student model to the consolidated contract', () => {
    process.env.UNIVERSITY_CODE = 'UA';
    process.env.UNIVERSITY_NAME = 'Universidad A';
    const adapter = new UniversityAAdapter();

    expect(adapter.toAcademicRecord(student)).toEqual({
      institutionCode: 'UA',
      institutionName: 'Universidad A',
      studentId: 7,
      enrollmentNumber: 'UA-2026-001',
      firstName: 'Carlos',
      lastName: 'Perez',
      degreeProgram: 'Ingeniería de Sistemas',
      semester: 7,
      average: 85,
      identificationNumber: '1234567',
      institutionalEmail: 'carlos.perez@universidad-a.edu',
      status: 'ACTIVE',
    });
  });

  it.each([
    ['ACTIVO', 'ACTIVE'],
    ['INACTIVO', 'INACTIVE'],
    ['GRADUADO', 'GRADUATED'],
  ] as const)('maps status %s to %s', (
    localStatus: Student['estado'],
    expectedStatus: 'ACTIVE' | 'INACTIVE' | 'GRADUATED',
  ) => {
    const adapter = new UniversityAAdapter();
    const result = adapter.toAcademicRecord({
      ...student,
      estado: localStatus,
    });

    expect(result.status).toBe(expectedStatus);
  });
});
