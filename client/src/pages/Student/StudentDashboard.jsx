import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen, Activity, CheckCircle, Search, ArrowRight,
  Clock, Award, PlayCircle, GraduationCap
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loading from '../../components/common/Loading';
import ProgressBar from '../../components/common/ProgressBar';
import CompletionBadge from '../../components/common/CompletionBadge';
import { enrollmentService } from '../../services/enrollmentService';
import { progressService } from '../../services/progressService';
import { useAuth } from '../../context/AuthContext';
import './StudentDashboard.scss';

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [enrollments, setEnrollments] = useState([]);
  const [progressData, setProgressData] = useState({});
  const [loading, setLoading] = useState(true);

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
          return { courseId, progress: progressResponse.data.stats };
        } catch (error) {
          return { courseId: enrollment.courseId._id || enrollment.courseId, progress: null };
        }
      });

      const progressResults = await Promise.all(progressPromises);
      const progressMap = {};
      progressResults.forEach(({ courseId, progress }) => {
        if (progress) {
          progressMap[courseId] = progress;
        }
      });
      setProgressData(progressMap);
    } catch (error) {
      console.error('Error fetching enrollments:', error);
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    total: enrollments.length,
    active: enrollments.filter(e => e.status === 'active').length,
    completed: enrollments.filter(e => e.status === 'completed').length
  };

  // Get course in progress (most recently accessed active course)
  const getActiveEnrollments = () => {
    return enrollments
      .filter(e => e.status === 'active')
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  };

  const getCompletedEnrollments = () => {
    return enrollments.filter(e => e.status === 'completed');
  };

  const continueCourseLearning = (courseId) => {
    navigate(`/student/courses/${courseId}/learn`);
  };

  const courseImages = [
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=500',
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=500',
    'https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?w=500',
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=500',
  ];

  const getRandomImage = (id) => {
    const index = id ? id.charCodeAt(0) % courseImages.length : 0;
    return courseImages[index];
  };

  if (loading) return <Loading fullScreen />;

  const activeEnrollments = getActiveEnrollments();
  const completedEnrollments = getCompletedEnrollments();
  const continueEnrollment = activeEnrollments[0];

  return (
    <DashboardLayout>
      <div className="student-dashboard">
        {/* Welcome Section */}
        <div className="dashboard-welcome">
          <div className="welcome-text">
            <h1>Welcome back, {user?.firstName}!</h1>
            <p>Continue your learning journey</p>
          </div>
          <Link to="/student/courses">
            <Button>
              <Search size={16} />
              <span>Browse Courses</span>
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="dashboard-stats">
          <Card className="stat-card">
            <div className="stat-icon enrolled">
              <BookOpen size={24} />
            </div>
            <div className="stat-content">
              <p className="stat-number">{stats.total}</p>
              <p className="stat-label">Enrolled Courses</p>
            </div>
          </Card>

          <Card className="stat-card">
            <div className="stat-icon active">
              <Activity size={24} />
            </div>
            <div className="stat-content">
              <p className="stat-number">{stats.active}</p>
              <p className="stat-label">In Progress</p>
            </div>
          </Card>

          <Card className="stat-card">
            <div className="stat-icon completed">
              <CheckCircle size={24} />
            </div>
            <div className="stat-content">
              <p className="stat-number">{stats.completed}</p>
              <p className="stat-label">Completed</p>
            </div>
          </Card>

          <Card className="stat-card">
            <div className="stat-icon achievements">
              <Award size={24} />
            </div>
            <div className="stat-content">
              <p className="stat-number">{stats.completed}</p>
              <p className="stat-label">Achievements</p>
            </div>
          </Card>
        </div>

        {/* Continue Learning Section */}
        {continueEnrollment && (
          <div className="dashboard-section continue-section">
            <div className="section-header">
              <h2>
                <PlayCircle size={20} />
                Continue Learning
              </h2>
            </div>
            <Card className="continue-card" hover onClick={() => continueCourseLearning(continueEnrollment.courseId._id)}>
              <div className="continue-image">
                <img
                  src={continueEnrollment.courseId.thumbnail || getRandomImage(continueEnrollment.courseId._id)}
                  alt={continueEnrollment.courseId.title}
                  onError={(e) => {
                    e.target.src = getRandomImage(continueEnrollment.courseId._id);
                  }}
                />
              </div>
              <div className="continue-content">
                <h3>{continueEnrollment.courseId.title}</h3>
                <p className="course-description">
                  {continueEnrollment.courseId.description?.length > 150
                    ? `${continueEnrollment.courseId.description.substring(0, 150)}...`
                    : continueEnrollment.courseId.description}
                </p>
                <div className="progress-section">
                  <ProgressBar
                    percentage={progressData[continueEnrollment.courseId._id]?.completionPercentage || 0}
                    size="medium"
                    showLabel={false}
                  />
                  <div className="progress-info">
                    <span>
                      {progressData[continueEnrollment.courseId._id]?.completedLessons || 0} of{' '}
                      {progressData[continueEnrollment.courseId._id]?.totalLessons || 0} lessons completed
                    </span>
                    <span className="percentage">
                      {Math.round(progressData[continueEnrollment.courseId._id]?.completionPercentage || 0)}%
                    </span>
                  </div>
                </div>
                <Button variant="primary">
                  <span>Continue Learning</span>
                  <ArrowRight size={16} />
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* In Progress Courses */}
        {activeEnrollments.length > 0 && (
          <div className="dashboard-section">
            <div className="section-header">
              <h2>
                <Clock size={20} />
                Courses In Progress
              </h2>
              <Link to="/student/my-courses" className="view-all">
                View All <ArrowRight size={14} />
              </Link>
            </div>
            <div className="course-grid">
              {activeEnrollments.slice(0, 4).map((enrollment) => {
                const courseId = enrollment.courseId._id || enrollment.courseId;
                const progress = progressData[courseId] || { completionPercentage: 0, completedLessons: 0, totalLessons: 0 };

                return (
                  <Card
                    key={enrollment._id}
                    className="course-card"
                    hover
                    onClick={() => continueCourseLearning(courseId)}
                  >
                    <div className="course-image">
                      <img
                        src={enrollment.courseId.thumbnail || getRandomImage(courseId)}
                        alt={enrollment.courseId.title}
                        onError={(e) => {
                          e.target.src = getRandomImage(courseId);
                        }}
                      />
                    </div>
                    <div className="course-content">
                      <h3>{enrollment.courseId.title}</h3>
                      <ProgressBar
                        percentage={progress.completionPercentage}
                        size="small"
                        showLabel={false}
                      />
                      <div className="course-footer">
                        <span className="lessons-count">
                          {progress.completedLessons}/{progress.totalLessons} lessons
                        </span>
                        <CompletionBadge status="active" size="small" showLabel={false} />
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Completed Courses */}
        {completedEnrollments.length > 0 && (
          <div className="dashboard-section">
            <div className="section-header">
              <h2>
                <GraduationCap size={20} />
                Completed Courses
              </h2>
            </div>
            <div className="completed-grid">
              {completedEnrollments.map((enrollment) => {
                const courseId = enrollment.courseId._id || enrollment.courseId;

                return (
                  <Card key={enrollment._id} className="completed-card">
                    <div className="completed-badge">
                      <Award size={24} />
                    </div>
                    <div className="completed-content">
                      <h4>{enrollment.courseId.title}</h4>
                      <span className="completed-date">
                        Completed on {new Date(enrollment.completionDate || enrollment.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      size="small"
                      onClick={() => continueCourseLearning(courseId)}
                    >
                      Review
                    </Button>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Empty State */}
        {enrollments.length === 0 && (
          <Card className="empty-state">
            <BookOpen size={64} />
            <h2>Start Your Learning Journey</h2>
            <p>You haven't enrolled in any courses yet. Browse our catalog and find something that interests you!</p>
            <Link to="/student/courses">
              <Button variant="primary" size="large">
                <Search size={18} />
                Browse Courses
              </Button>
            </Link>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default StudentDashboard;
