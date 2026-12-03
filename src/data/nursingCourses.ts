import { Course, Lesson } from '../types/education';
import { NURSING_COURSES_01_03 } from './courses/c01_c03';
import { NURSING_COURSES_04_06 } from './courses/c04_c06';
import { NURSING_COURSES_07_09 } from './courses/c07_c09';
import { NURSING_COURSES_10_12 } from './courses/c10_c12';
import { NURSING_COURSES_13_15 } from './courses/c13_c15';
import { SYSTEM_DESIGN_COURSES } from './systemDesignCourses';

export const NURSING_COURSES: Course[] = [
  ...NURSING_COURSES_01_03,
  ...NURSING_COURSES_04_06,
  ...NURSING_COURSES_07_09,
  ...NURSING_COURSES_10_12,
  ...NURSING_COURSES_13_15,
];

export const ALL_COURSES: Course[] = [...NURSING_COURSES, ...SYSTEM_DESIGN_COURSES];

export function getCourseById(courseId: string): Course | undefined {
  return ALL_COURSES.find((c) => c.id === courseId);
}

export function getLessonById(lessonId: string): { course: Course; lesson: Lesson } | undefined {
  for (const course of ALL_COURSES) {
    for (const mod of course.modules) {
      const lesson = mod.lessons.find((l) => l.id === lessonId);
      if (lesson) {
        return { course, lesson };
      }
    }
  }
  return undefined;
}

export function getAllNursingLessons(): Lesson[] {
  return NURSING_COURSES.flatMap((c) => c.modules.flatMap((m) => m.lessons));
}

export function getCourseLessons(course: Course): Lesson[] {
  return course.modules.flatMap((m) => m.lessons);
}
