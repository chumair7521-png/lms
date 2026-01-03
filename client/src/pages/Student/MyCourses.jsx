import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { BookOpen, CheckCircle, Clock, Trash2, Search } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loading from '../../components/common/Loading';
import Modal from '../../components/common/Modal';
import ProgressBar from '../../components/common/ProgressBar';
import CompletionBadge from '../../components/common/CompletionBadge';
import { enrollmentService } from '../../services/enrollmentService';
import { progressService } from '../../services/progressService';
import { useNotification } from '../../context/NotificationContext';
import './MyCourses.scss';

const MyCourses = () => {
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const [enrollments, setEnrollments] = useState([]);
  const [progressData, setProgressData] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [dropModalOpen, setDropModalOpen] = useState(false);
  const [enrollmentToDrop, setEnrollmentToDrop] = useState(null);
  const [isDropping, setIsDropping] = useState(false);

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const fetchEnrollments = async () => {
    try {
      const response = await enrollmentService.getMyEnrollments();
      const enrollmentsData = response.data.enrollments || [];
      setEnrollments(enrollmentsData);

      // Fetch progress for each enrollment
      const progressPromises = enrollmentsData.map(async (enrollment) => {
        try {
          const courseId = enrollment.courseId._id || enrollment.courseId;
          const progressResponse = await progressService.getProgressByCourse(courseId);
          return { courseId, progress: progressResponse.data };
        } catch (error) {
          console.error(`Error fetching progress for course ${enrollment.courseId}:`, error);
          return { courseId: enrollment.courseId._id || enrollment.courseId, progress: null };
        }
      });

      const progressResults = await Promise.all(progressPromises);
      const progressMap = {};
      progressResults.forEach(({ courseId, progress }) => {
        if (progress) {
          progressMap[courseId] = progress.stats || { totalLessons: 0, completedLessons: 0, completionPercentage: 0 };
        }
      });
      setProgressData(progressMap);
    } catch (error) {
      console.error('Error fetching enrollments:', error);
      showNotification('Failed to load your courses', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = (courseId) => {
    navigate(`/student/courses/${courseId}/learn`);
  };

  const openDropModal = (enrollment) => {
    setEnrollmentToDrop(enrollment);
    setDropModalOpen(true);
  };

  const handleDropCourse = async () => {
    if (!enrollmentToDrop) return;

    setIsDropping(true);
    try {
      await enrollmentService.dropCourse(enrollmentToDrop._id);
      showNotification('Course dropped successfully', 'success');
      setDropModalOpen(false);
      setEnrollmentToDrop(null);
      fetchEnrollments();
    } catch (error) {
      console.error('Error dropping course:', error);
      showNotification('Failed to drop course', 'error');
    } finally {
      setIsDropping(false);
    }
  };

  const filteredEnrollments = enrollments.filter(enrollment => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'active') return enrollment.status === 'active';
    if (activeFilter === 'completed') return enrollment.status === 'completed';
    return true;
  });

  const stats = {
    total: enrollments.length,
    active: enrollments.filter(e => e.status === 'active').length,
    completed: enrollments.filter(e => e.status === 'completed').length
  };

  const courseImages = [
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=500',
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=500',
    'https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?w=500',
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=500',
    'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=500',
  ];

  const getRandomImage = (id) => {
    const index = id ? id.charCodeAt(0) % courseImages.length : 0;
    return courseImages[index];
  };

  if (loading) return <Loading fullScreen />;

  return (
    <DashboardLayout>
      <div className="my-courses">
        <div className="my-courses__header">
          <div className="header-text">
            <h1>My Courses</h1>
            <p>Track your learning progress</p>
          </div>
          <Link to="/student/courses">
            <Button>
              <Search size={16} />
              Browse More Courses
            </Button>
          </Link>
        </div>

        <div className="my-courses__filters">
          <button
            className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
            onClick={() => setActiveFilter('all')}
          >
            <BookOpen size={16} />
            All Courses ({stats.total})
          </button>
          <button
            className={`filter-btn ${activeFilter === 'active' ? 'active' : ''}`}
            onClick={() => setActiveFilter('active')}
          >
            <Clock size={16} />
            In Progress ({stats.active})
          </button>
          <button
            className={`filter-btn ${activeFilter === 'completed' ? 'active' : ''}`}
            onClick={() => setActiveFilter('completed')}
          >
            <CheckCircle size={16} />
            Completed ({stats.completed})
          </button>
        </div>

        {filteredEnrollments.length > 0 ? (
          <div className="my-courses__grid">
            {filteredEnrollments.map(enrollment => {
              const course = enrollment.courseId;
              const courseId = course._id || course;
              const progress = progressData[courseId] || { totalLessons: 0, completedLessons: 0, completionPercentage: 0 };
              const isCompleted = enrollment.status === 'completed';

              return (
                <Card key={enrollment._id} className="course-card" hover>
                  <div className="course-card__image">
                    <img
                      src={course.thumbnail || getRandomImage(courseId)}
                      alt={course.title}
                      onError={(e) => {
                        e.target.src = getRandomImage(courseId);
                      }}
                    />
                    <div className="course-card__badge">
                      <CompletionBadge status={enrollment.status} size="small" />
                    </div>
                    {isCompleted && (
                      <div className="course-card__completed-icon">
                        <CheckCircle size={32} />
                      </div>
                    )}
                  </div>

                  <div className="course-card__content">
                    <h3 className="course-card__title">{course.title}</h3>

                    <p className="course-card__description">
                      {course.description?.length > 80
                        ? `${course.description.substring(0, 80)}...`
                        : course.description}
                    </p>

                    <div className="course-card__progress">
                      <ProgressBar
                        percentage={progress.completionPercentage}
                        size="small"
                        showLabel={false}
                      />
                      <div className="progress-info">
                        <span>{progress.completedLessons} of {progress.totalLessons} lessons</span>
                        <span className="percentage">{Math.round(progress.completionPercentage)}%</span>
                      </div>
                    </div>

                    <div className="course-card__actions">
                      <Button
                        variant="primary"
                        size="small"
                        onClick={() => handleContinue(courseId)}
                        fullWidth
                      >
                        {isCompleted ? 'Review Course' : progress.completedLessons > 0 ? 'Continue' : 'Start Learning'}
                      </Button>
                      {!isCompleted && (
                        <button
                          className="drop-btn"
                          onClick={() => openDropModal(enrollment)}
                          title="Drop Course"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="empty-state">
            <BookOpen size={48} />
            <h3>
              {activeFilter === 'all'
                ? "You haven't enrolled in any courses yet"
                : activeFilter === 'active'
                ? "No courses in progress"
                : "No completed courses"}
            </h3>
            <p>Start your learning journey by browsing available courses</p>
            <Link to="/student/courses">
              <Button variant="primary">Browse Courses</Button>
            </Link>
          </Card>
        )}

        <Modal
          isOpen={dropModalOpen}
          onClose={() => setDropModalOpen(false)}
          title="Drop Course"
          size="small"
        >
          <div className="drop-modal">
            <p>
              Are you sure you want to drop <strong>{enrollmentToDrop?.courseId?.title}</strong>?
            </p>
            <p className="warning">Your progress will be permanently deleted.</p>
            <div className="drop-modal__actions">
              <Button
                variant="outline"
                onClick={() => setDropModalOpen(false)}
                disabled={isDropping}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleDropCourse}
                disabled={isDropping}
              >
                {isDropping ? 'Dropping...' : 'Drop Course'}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  );
};

export default MyCourses;
