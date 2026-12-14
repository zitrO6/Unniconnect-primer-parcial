/**
 * Contrato consolidado que Universidad A entrega al centralizador UniConnect.
 * Los nombres de propiedades son independientes del modelo local Student.
 */
export type AcademicRecordStatus = 'ACTIVE' | 'INACTIVE' | 'GRADUATED';

export interface AcademicRecord {
  institutionCode: string;
  institutionName: string;
  studentId: number;
  enrollmentNumber: string;
  firstName: string;
  lastName: string;
  degreeProgram: string;
  semester: number;
  average: number;
  identificationNumber: string;
  institutionalEmail: string;
  status: AcademicRecordStatus;
}

export interface CentralizerResult {
  statusCode: number;
  body: unknown;
}
