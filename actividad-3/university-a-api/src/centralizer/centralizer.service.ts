import { Injectable, NotFoundException } from '@nestjs/common';
import { StudentsService } from '../students/students.service';
import { UniversityAAdapter } from './adapters/university-a.adapter';
import { CentralizerHttpClient } from './centralizer-http.client';

@Injectable()
export class CentralizerService {
  constructor(
    private readonly studentsService: StudentsService,
    private readonly universityAAdapter: UniversityAAdapter,
    private readonly centralizerHttpClient: CentralizerHttpClient,
  ) {}

  previewAcademicRecord(matricula: string) {
    const student = this.studentsService.findByMatricula(matricula);

    if (!student) {
      throw new NotFoundException(
        `No existe un estudiante con matrícula ${matricula}`,
      );
    }

    return this.universityAAdapter.toAcademicRecord(student);
  }

  async synchronizeStudent(matricula: string) {
    const academicRecord = this.previewAcademicRecord(matricula);
    const centralizer =
      await this.centralizerHttpClient.sendAcademicRecord(academicRecord);

    return {
      message: 'Registro académico enviado al centralizador UniConnect',
      academicRecord,
      centralizer,
    };
  }

  async synchronizeAllStudents() {
    const students = this.studentsService.findAll();
    const results: Array<{
      matricula: string;
      academicRecord: ReturnType<UniversityAAdapter['toAcademicRecord']>;
      centralizer: Awaited<
        ReturnType<CentralizerHttpClient['sendAcademicRecord']>
      >;
    }> = [];

    // Se envían secuencialmente para no saturar el servicio centralizador.
    for (const student of students) {
      const academicRecord =
        this.universityAAdapter.toAcademicRecord(student);
      const centralizer =
        await this.centralizerHttpClient.sendAcademicRecord(academicRecord);

      results.push({
        matricula: student.matricula,
        academicRecord,
        centralizer,
      });
    }

    return {
      message: 'Proceso de sincronización finalizado',
      total: results.length,
      results,
    };
  }
}
