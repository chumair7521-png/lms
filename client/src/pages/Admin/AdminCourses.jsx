import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Plus, Edit2, Trash2, Eye, CheckCircle, XCircle, Users } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loading from '../../components/common/Loading';
import Modal from '../../components/common/Modal';
import AddCourseForm from '../../components/forms/AddCourseForm';
import { courseService } from '../../services/courseService';
import { useNotification } from '../../context/NotificationContext';
import './AdminCourses.scss';

const AdminCourses = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const { showNotification } = useNotification();

  // Sample course images from Unsplash
  const courseImages = [
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=500',
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=500',
    'https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?w=500',
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=500',
    'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=500',
    'https://images.unsplash.com/photo-1512486130939-2c4f79935e4f?w=500',
  ];

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    filterCourses();
  }, [activeFilter, courses]);

  const fetchCourses = async () => {
    try {
      const data = await courseService.getCourses();
      // Add random images to courses
      const coursesWithImages = data.data.courses.map((course, index) => ({
        ...course,
        thumbnail: course.thumbnail || courseImages[index % courseImages.length]
      }));
      setCourses(coursesWithImages);
    } catch (error) {
      console.error('Error fetching courses:', error);
      showNotification('Failed to load courses', 'error');
    } finally {
      setLoading(false);
    }
  };

  const filterCourses = () => {
    if (activeFilter === 'all') {
      setFilteredCourses(courses);
    } else if (activeFilter === 'published') {
      setFilteredCourses(courses.filter((c) => c.isPublished));
    } else if (activeFilter === 'draft') {
      setFilteredCourses(courses.filter((c) => !c.isPublished));
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;

    try {
      await courseService.deleteCourse(courseId);
      showNotification('Course deleted successfully', 'success');
      fetchCourses();
    } catch (error) {
      console.error('Error deleting course:', error);
      showNotification('Failed to delete course', 'error');
    }
  };

  const handleTogglePublish = async (courseId, currentStatus) => {
    try {
      await courseService.togglePublish(courseId, !currentStatus);
      showNotification(
        `Course ${!currentStatus ? 'published' : 'unpublished'} successfully`,
        'success'
      );
      fetchCourses();
    } catch (error) {
      console.error('Error toggling publish status:', error);
      showNotification('Failed to update course status', 'error');
    }
  };

  const handleCreateCourse = async (courseData) => {
    setIsCreating(true);
    try {
      await courseService.createCourse(courseData);
      showNotification('Course created successfully', 'success');
      setIsModalOpen(false);
      fetchCourses();
    } catch (error) {
      console.error('Error creating course:', error);
      showNotification(error.response?.data?.message || 'Failed to create course', 'error');
    } finally {
      setIsCreating(false);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'beginner':
        return '#00C853';
      case 'intermediate':
        return '#F57C00';
      case 'advanced':
        return '#D32F2F';
      default:
        return '#404040';
    }
  };

  if (loading) return <Loading fullScreen />;

  return (
    <DashboardLayout>
      <div className="admin-courses">
        <div className="page-header">
          <div className="filter-buttons">
            <button
              className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
              onClick={() => setActiveFilter('all')}
            >
              <BookOpen size={16} />
              <span>All Courses ({courses.length})</span>
            </button>
            <button
              className={`filter-btn ${activeFilter === 'published' ? 'active' : ''}`}
              onClick={() => setActiveFilter('published')}
            >
              <CheckCircle size={16} />
              <span>Published ({courses.filter((c) => c.isPublished).length})</span>
            </button>
            <button
              className={`filter-btn ${activeFilter === 'draft' ? 'active' : ''}`}
              onClick={() => setActiveFilter('draft')}
            >
              <XCircle size={16} />
              <span>Draft ({courses.filter((c) => !c.isPublished).length})</span>
            </button>
          </div>
          <Button variant="primary" onClick={() => setIsModalOpen(true)}>
            <Plus size={16} />
            <span>Create Course</span>
          </Button>
        </div>

        <div className="courses-grid">
          {filteredCourses.length > 0 ? (
            filteredCourses.map((course) => (
              <Card key={course._id} className="course-card">
                <div className="course-image">
                  <img src={course.thumbnail} alt={course.title} />
                  <div className="course-overlay">
                    <Button
                      variant="primary"
                      size="small"
                      onClick={() => navigate(`/courses/${course._id}`)}
                    >
                      <Eye size={14} />
                      <span>View Details</span>
                    </Button>
                  </div>
                </div>

                <div className="course-content">
                  <div className="course-header">
                    <h3>{course.title}</h3>
                    <div className="course-badges">
                      {course.difficulty && (
                        <span
                          className="difficulty-badge"
                          style={{ color: getDifficultyColor(course.difficulty) }}
                        >
                          {course.difficulty}
                        </span>
                      )}
                      <span className={`status-badge ${course.isPublished ? 'published' : 'draft'}`}>
                        {course.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </div>
                  </div>

                  <p className="course-description">
                    {course.description.length > 100
                      ? `${course.description.substring(0, 100)}...`
                      : course.description}
                  </p>

                  <div className="course-meta">
                    {course.category && (
                      <span className="meta-item">
                        <BookOpen size={14} />
                        {course.category}
                      </span>
                    )}
                    {course.instructor && (
                      <span className="meta-item">
                        <Users size={14} />
                        {course.instructor.firstName} {course.instructor.lastName}
                      </span>
                    )}
                  </div>

                  <div className="course-actions">
                    <Button
                      variant={course.isPublished ? 'outline' : 'primary'}
                      size="small"
                      onClick={() => handleTogglePublish(course._id, course.isPublished)}
                    >
                      {course.isPublished ? (
                        <>
                          <XCircle size={14} />
                          <span>Unpublish</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle size={14} />
                          <span>Publish</span>
                        </>
                      )}
                    </Button>
                    <div className="action-icons">
                      <button className="icon-button edit">
                        <Edit2 size={16} />
                      </button>
                      <button
                        className="icon-button delete"
                        onClick={() => handleDeleteCourse(course._id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            ))
          ) : (
            <Card>
              <p className="empty-state">No courses found.</p>
            </Card>
          )}
        </div>

        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Create New Course"
          size="medium"
        >
          <AddCourseForm
            onSubmit={handleCreateCourse}
            onCancel={() => setIsModalOpen(false)}
            loading={isCreating}
          />
        </Modal>
      </div>
    </DashboardLayout>
  );
};

export default AdminCourses;
