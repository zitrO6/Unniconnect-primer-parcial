import { Student } from '../interfaces/student.interface';

// Registro ficticio para probar el Adapter desde Postman.
// Reemplazar estos datos por registros reales de Universidad A.
export const STUDENTS: Student[] = [
  {
    id: 1,
    nombres: 'Carlos',
    apellidos: 'Perez',
    matricula: 'UA-2026-001',
    carrera: 'Ingeniería de Sistemas',
    semestre: 7,
    promedio: 85,
    documento: 'DEMO-001',
    email: 'carlos.perez@example.test',
    estado: 'ACTIVO',
  },
];
