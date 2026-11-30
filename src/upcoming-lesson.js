// All eight chapters in the backend volume are available to students.
export const UPCOMING_MESSAGE = '다음 강의에서 준비 중입니다.';
export const isUpcomingLesson = () => false;
export const availableLessons = course => course?.lessons || [];
