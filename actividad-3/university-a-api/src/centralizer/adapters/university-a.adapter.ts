import { Injectable } from '@nestjs/common';
import { AcademicRecord, AcademicRecordStatus } from '../interfaces/academic-record.interface';
import { Student } from '../../students/interfaces/student.interface';
import { AcademicRecordAdapter } from '../interfaces/academic-record-adapter.interface';

/**
 * Adapter concreto: convierte el modelo local de Universidad A
 * al contrato AcademicRecord que consume UniConnect.
 */
@Injectable()
export class UniversityAAdapter implements AcademicRecordAdapter {
  private readonly institutionCode = process.env.UNIVERSITY_CODE || 'UA';
  private readonly institutionName =
    process.env.UNIVERSITY_NAME || 'Universidad A';

  toAcademicRecord(student: Student): AcademicRecord {
    return {
      institutionCode: this.institutionCode,
      institutionName: this.institutionName,
      studentId: student.id,
      enrollmentNumber: student.matricula,
      firstName: student.nombres,
      lastName: student.apellidos,
      degreeProgram: student.carrera,
      semester: student.semestre,
      average: student.promedio,
      identificationNumber: student.documento,
      institutionalEmail: student.email,
      status: this.mapStatus(student.estado),
    };
  }

  private mapStatus(status: Student['estado']): AcademicRecordStatus {
    const statuses: Record<Student['estado'], AcademicRecordStatus> = {
      ACTIVO: 'ACTIVE',
      INACTIVO: 'INACTIVE',
      GRADUADO: 'GRADUATED',
    };

    return statuses[status];
  }
}
