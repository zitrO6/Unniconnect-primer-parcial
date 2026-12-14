import { NotFoundException } from '@nestjs/common';
import { CentralizerService } from './centralizer.service';
import { CentralizerHttpClient } from './centralizer-http.client';
import { UniversityAAdapter } from './adapters/university-a.adapter';
import { StudentsService } from '../students/students.service';
import { Student } from '../students/interfaces/student.interface';

describe('CentralizerService', () => {
  const student: Student = {
    id: 1,
    nombres: 'Maria',
    apellidos: 'Lopez',
    matricula: 'UA-2026-002',
    carrera: 'Ingeniería de Sistemas',
    semestre: 5,
    promedio: 92,
    documento: '7654321',
    email: 'maria.lopez@universidad-a.edu',
    estado: 'ACTIVO',
  };

  let service: CentralizerService;
  let studentsService: jest.Mocked<Pick<StudentsService, 'findAll' | 'findByMatricula'>>;
  let adapter: UniversityAAdapter;
  let client: jest.Mocked<Pick<CentralizerHttpClient, 'sendAcademicRecord'>>;

  beforeEach(() => {
    studentsService = {
      findAll: jest.fn().mockReturnValue([student]),
      findByMatricula: jest.fn().mockReturnValue(student),
    };
    adapter = new UniversityAAdapter();
    client = {
      sendAcademicRecord: jest.fn().mockResolvedValue({
        statusCode: 201,
        body: { received: true },
      }),
    };

    service = new CentralizerService(
      studentsService as StudentsService,
      adapter,
      client as CentralizerHttpClient,
    );
  });

  it('returns the transformed record without sending it', () => {
    const result = service.previewAcademicRecord('UA-2026-002');

    expect(result.enrollmentNumber).toBe('UA-2026-002');
    expect(result.status).toBe('ACTIVE');
    expect(client.sendAcademicRecord).not.toHaveBeenCalled();
  });

  it('sends the transformed record to the centralizer', async () => {
    const result = await service.synchronizeStudent('UA-2026-002');

    expect(client.sendAcademicRecord).toHaveBeenCalledWith(
      adapter.toAcademicRecord(student),
    );
    expect(result.centralizer.statusCode).toBe(201);
  });

  it('throws NotFoundException when the student does not exist', () => {
    studentsService.findByMatricula.mockReturnValue(undefined);

    expect(() => service.previewAcademicRecord('UA-DOES-NOT-EXIST')).toThrow(
      NotFoundException,
    );
  });
});
