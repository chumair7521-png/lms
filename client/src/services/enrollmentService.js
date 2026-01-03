import api from './api';

export const enrollmentService = {
  getMyEnrollments: async () => {
    const response = await api.get('/enrollments/my-enrollments');
    return response.data;
  },

  getCourseStudents: async (courseId) => {
    const response = await api.get(`/enrollments/course/${courseId}/students`);
    return response.data;
  },

  enrollInCourse: async (courseId) => {
    const response = await api.post('/enrollments/enroll', { courseId });
    return response.data;
  },

  dropCourse: async (enrollmentId) => {
    const response = await api.delete(`/enrollments/${enrollmentId}`);
    return response.data;
  }
};
