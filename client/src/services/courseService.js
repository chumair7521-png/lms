import api from './api';

export const courseService = {
  getCourses: async (filters = {}) => {
    const params = new URLSearchParams(filters);
    const response = await api.get(`/courses?${params}`);
    return response.data;
  },

  getMyCourses: async () => {
    const response = await api.get('/courses/my-courses');
    return response.data;
  },

  getCourseById: async (id) => {
    const response = await api.get(`/courses/${id}`);
    return response.data;
  },

  createCourse: async (courseData) => {
    const response = await api.post('/courses', courseData);
    return response.data;
  },

  updateCourse: async (id, courseData) => {
    const response = await api.put(`/courses/${id}`, courseData);
    return response.data;
  },

  deleteCourse: async (id) => {
    const response = await api.delete(`/courses/${id}`);
    return response.data;
  },

  assignInstructor: async (courseId, instructorId) => {
    const response = await api.patch(`/courses/${courseId}/instructor`, { instructorId });
    return response.data;
  },

  togglePublish: async (courseId, isPublished) => {
    const response = await api.patch(`/courses/${courseId}/publish`, { isPublished });
    return response.data;
  }
};
