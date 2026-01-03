import api from './api';

export const progressService = {
  getProgressByEnrollment: async (enrollmentId) => {
    const response = await api.get(`/progress/enrollment/${enrollmentId}`);
    return response.data;
  },

  getProgressByCourse: async (courseId) => {
    const response = await api.get(`/progress/course/${courseId}`);
    return response.data;
  },

  markLessonComplete: async (enrollmentId, lessonId) => {
    const response = await api.post('/progress/mark-complete', {
      enrollmentId,
      lessonId
    });
    return response.data;
  },

  updateLessonNotes: async (progressId, notes) => {
    const response = await api.put(`/progress/${progressId}/notes`, { notes });
    return response.data;
  }
};
