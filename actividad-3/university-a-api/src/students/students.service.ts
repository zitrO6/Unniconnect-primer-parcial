import { Injectable } from '@nestjs/common';
import { STUDENTS } from './data/students.data';
import { Student } from './interfaces/student.interface';

@Injectable()
export class StudentsService {
  findAll(): Student[] {
    return STUDENTS;
  }

  findByMatricula(matricula: string): Student | undefined {
    return STUDENTS.find((student) => student.matricula === matricula);
  }
}
