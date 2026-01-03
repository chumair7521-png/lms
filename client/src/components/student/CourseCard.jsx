import { useNavigate } from 'react-router-dom';
import { Clock, BookOpen, User, CheckCircle } from 'lucide-react';
import Card from '../common/Card';
import Button from '../common/Button';
import ProgressBar from '../common/ProgressBar';
import CompletionBadge from '../common/CompletionBadge';
import './CourseCard.scss';

const CourseCard = ({
  course,
  enrollment = null,
  progress = null,
  onEnroll,
  onContinue,
  onDrop,
  isEnrolling = false
}) => {
  const navigate = useNavigate();

  const isEnrolled = !!enrollment;
  const isCompleted = enrollment?.status === 'completed';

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

  const formatDuration = (minutes) => {
    if (!minutes) return null;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const handleCardClick = () => {
    if (isEnrolled && onContinue) {
      onContinue(course._id, enrollment._id);
    } else {
      navigate(`/courses/${course._id}`);
    }
  };

  const handleEnrollClick = (e) => {
    e.stopPropagation();
    if (onEnroll) {
      onEnroll(course._id);
    }
  };

  const handleContinueClick = (e) => {
    e.stopPropagation();
    if (onContinue) {
      onContinue(course._id, enrollment._id);
    }
  };

  const courseImages = [
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=500',
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=500',
    'https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?w=500',
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=500',
    'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=500',
  ];

  const getRandomImage = () => {
    const index = course._id ? course._id.charCodeAt(0) % courseImages.length : 0;
    return courseImages[index];
  };

  return (
    <Card className="student-course-card" hover onClick={handleCardClick}>
      <div className="student-course-card__image">
        <img
          src={course.thumbnail || getRandomImage()}
          alt={course.title}
          onError={(e) => {
            e.target.src = getRandomImage();
          }}
        />
        {isEnrolled && (
          <div className="student-course-card__status">
            <CompletionBadge status={enrollment.status} size="small" />
          </div>
        )}
        {isCompleted && (
          <div className="student-course-card__completed-overlay">
            <CheckCircle size={48} />
          </div>
        )}
      </div>

      <div className="student-course-card__content">
        <div className="student-course-card__header">
          <h3 className="student-course-card__title">{course.title}</h3>
          <div className="student-course-card__badges">
            {course.difficulty && (
              <span
                className="difficulty-badge"
                style={{ color: getDifficultyColor(course.difficulty) }}
              >
                {course.difficulty}
              </span>
            )}
          </div>
        </div>

        <p className="student-course-card__description">
          {course.description?.length > 100
            ? `${course.description.substring(0, 100)}...`
            : course.description}
        </p>

        <div className="student-course-card__meta">
          {course.instructor && (
            <span className="meta-item">
              <User size={14} />
              {course.instructor.firstName} {course.instructor.lastName}
            </span>
          )}
          {course.duration > 0 && (
            <span className="meta-item">
              <Clock size={14} />
              {formatDuration(course.duration)}
            </span>
          )}
          {course.category && (
            <span className="meta-item">
              <BookOpen size={14} />
              {course.category}
            </span>
          )}
        </div>

        {isEnrolled && progress && (
          <div className="student-course-card__progress">
            <ProgressBar
              percentage={progress.completionPercentage || 0}
              size="small"
              showLabel={false}
            />
            <span className="progress-text">
              {progress.completedLessons || 0} of {progress.totalLessons || 0} lessons
            </span>
          </div>
        )}

        <div className="student-course-card__actions">
          {isEnrolled ? (
            <Button
              variant="primary"
              size="small"
              onClick={handleContinueClick}
              fullWidth
            >
              {isCompleted ? 'Review Course' : progress?.completedLessons > 0 ? 'Continue Learning' : 'Start Course'}
            </Button>
          ) : (
            <Button
              variant="primary"
              size="small"
              onClick={handleEnrollClick}
              disabled={isEnrolling}
              fullWidth
            >
              {isEnrolling ? 'Enrolling...' : 'Enroll Now'}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};

export default CourseCard;
