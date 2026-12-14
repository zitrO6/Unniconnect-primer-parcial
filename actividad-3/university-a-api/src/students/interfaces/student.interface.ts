export type StudentStatus = 'ACTIVO' | 'INACTIVO' | 'GRADUADO';

export interface Student {
  id: number;
  nombres: string;
  apellidos: string;
  matricula: string;
  carrera: string;
  semestre: number;
  promedio: number;
  documento: string;
  email: string;
  estado: StudentStatus;
}

// Alias para mantener compatibilidad con el nombre usado en el código inicial.
export type student = Student;
