import { Student } from '../../students/interfaces/student.interface';
import { AcademicRecord } from './academic-record.interface';

/** Target adapter contract used to convert a university student to UniConnect. */
export interface AcademicRecordAdapter {
  toAcademicRecord(student: Student): AcademicRecord;
}
