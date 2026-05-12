// ─── Auto-generated index of all 44 CS Fall 2025 block JSON files ────────────
// Each block follows the Python recommender schema:
//   { block_id, semester, major, level, courses: [{ course_name, instructor, day, start_time, end_time, room, section, type }] }

import FL25_CS_JR_1A from './FL25_CS-JR-1A.json';
import FL25_CS_JR_1B from './FL25_CS-JR-1B.json';
import FL25_CS_JR_2  from './FL25_CS-JR-2.json';
import FL25_CS_JR_3  from './FL25_CS-JR-3.json';
import FL25_CS_JR_4A from './FL25_CS-JR-4A.json';
import FL25_CS_JR_4B from './FL25_CS-JR-4B.json';
import FL25_CS_JR_4C from './FL25_CS-JR-4C.json';
import FL25_CS_JR_5A from './FL25_CS-JR-5A.json';
import FL25_CS_JR_5B from './FL25_CS-JR-5B.json';
import FL25_CS_JR_5C from './FL25_CS-JR-5C.json';
import FL25_CS_JR_6  from './FL25_CS-JR-6.json';
import FL25_CS_SO_1A from './FL25_CS-SO-1A.json';
import FL25_CS_SO_1B from './FL25_CS-SO-1B.json';
import FL25_CS_SO_2A from './FL25_CS-SO-2A.json';
import FL25_CS_SO_2B from './FL25_CS-SO-2B.json';
import FL25_CS_SO_2C from './FL25_CS-SO-2C.json';
import FL25_CS_SO_3  from './FL25_CS-SO-3.json';
import FL25_CS_SO_4  from './FL25_CS-SO-4.json';
import FL25_CS_SO_5A from './FL25_CS-SO-5A.json';
import FL25_CS_SO_5B from './FL25_CS-SO-5B.json';
import FL25_CS_SO_6A from './FL25_CS-SO-6A.json';
import FL25_CS_SO_6B from './FL25_CS-SO-6B.json';
import FL25_CS_SO_6C from './FL25_CS-SO-6C.json';
import FL25_CS_SO_7A from './FL25_CS-SO-7A.json';
import FL25_CS_SO_7B from './FL25_CS-SO-7B.json';
import FL25_CS_SO_7C from './FL25_CS-SO-7C.json';
import FL25_CS_SO_8  from './FL25_CS-SO-8.json';
import FL25_CS_SR_1  from './FL25_CS-SR-1.json';
import FL25_CS_SR_2A from './FL25_CS-SR-2A.json';
import FL25_CS_SR_2B from './FL25_CS-SR-2B.json';
import FL25_CS_SR_3  from './FL25_CS-SR-3.json';
import FL25_CS_SR_4  from './FL25_CS-SR-4.json';
import FL25_CS_SR_5  from './FL25_CS-SR-5.json';
import FL25_CS_SR_6  from './FL25_CS-SR-6.json';
import FL25_CS_SR_7  from './FL25_CS-SR-7.json';
import FL25_CS_SR_8  from './FL25_CS-SR-8.json';
import FL25_CS_SR_9A from './FL25_CS-SR-9A.json';
import FL25_CS_SR_9B from './FL25_CS-SR-9B.json';
import FL25_CS_SR_9C from './FL25_CS-SR-9C.json';
import FL25_CS_SR_10A from './FL25_CS-SR-10A.json';
import FL25_CS_SR_10B from './FL25_CS-SR-10B.json';
import FL25_CS_SR_11 from './FL25_CS-SR-11.json';
import FL25_CS_SR_12 from './FL25_CS-SR-12.json';
import FL25_CS_SR_13 from './FL25_CS-SR-13.json';

export type RawBlockCourse = {
    course_name: string;
    section?: string;
    type?: string;
    instructor: string;
    day: string;
    start_time: string;
    end_time: string;
    room?: string;
};

export type RawBlock = {
    block_id: string;
    semester?: string;
    major?: string;
    level: 'JR' | 'SO' | 'SR';
    courses: RawBlockCourse[];
};

export const ALL_RAW_BLOCKS: RawBlock[] = [
    FL25_CS_JR_1A, FL25_CS_JR_1B, FL25_CS_JR_2,  FL25_CS_JR_3,
    FL25_CS_JR_4A, FL25_CS_JR_4B, FL25_CS_JR_4C,
    FL25_CS_JR_5A, FL25_CS_JR_5B, FL25_CS_JR_5C, FL25_CS_JR_6,
    FL25_CS_SO_1A, FL25_CS_SO_1B,
    FL25_CS_SO_2A, FL25_CS_SO_2B, FL25_CS_SO_2C,
    FL25_CS_SO_3,  FL25_CS_SO_4,
    FL25_CS_SO_5A, FL25_CS_SO_5B,
    FL25_CS_SO_6A, FL25_CS_SO_6B, FL25_CS_SO_6C,
    FL25_CS_SO_7A, FL25_CS_SO_7B, FL25_CS_SO_7C, FL25_CS_SO_8,
    FL25_CS_SR_1,
    FL25_CS_SR_2A, FL25_CS_SR_2B, FL25_CS_SR_3,  FL25_CS_SR_4,
    FL25_CS_SR_5,  FL25_CS_SR_6,  FL25_CS_SR_7,  FL25_CS_SR_8,
    FL25_CS_SR_9A, FL25_CS_SR_9B, FL25_CS_SR_9C,
    FL25_CS_SR_10A, FL25_CS_SR_10B, FL25_CS_SR_11, FL25_CS_SR_12, FL25_CS_SR_13,
] as RawBlock[];
