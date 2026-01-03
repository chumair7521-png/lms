import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ChevronLeft, ChevronRight, CheckCircle, BookOpen,
  Download, ExternalLink, Award
} from 'lucide-react';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Loading from '../../components/common/Loading';
import ProgressBar from '../../components/common/ProgressBar';
import VideoPlayer from '../../components/common/VideoPlayer';
import LessonSidebar from '../../components/student/LessonSidebar';
import LessonNotes from '../../components/student/LessonNotes';
import { courseService } from '../../services/courseService';
import { enrollmentService } from '../../services/enrollmentService';
import { progressService } from '../../services/progressService';
import { useNotification } from '../../context/NotificationContext';
import './CourseLearning.scss';

const CourseLearning = () => {
  const { id: courseId } = useParams();
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [enrollment, setEnrollment] = useState(null);
  const [progress, setProgress] = useState([]);
  const [progressStats, setProgressStats] = useState({ totalLessons: 0, completedLessons: 0, completionPercentage: 0 });
  const [currentLesson, setCurrentLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isMarkingComplete, setIsMarkingComplete] = useState(false);
  const [showCourseComplete, setShowCourseComplete] = useState(false);

  useEffect(() => {
    fetchCourseData();
  }, [courseId]);

  const fetchCourseData = async () => {
    try {
      // Fetch course and enrollment in parallel
      const [courseResponse, enrollmentsResponse] = await Promise.all([
        courseService.getCourseById(courseId),
        enrollmentService.getMyEnrollments()
      ]);

      const courseData = courseResponse.data.course;
      const lessonsData = courseResponse.data.lessons || [];

      setCourse(courseData);
      setLessons(lessonsData.filter(l => l.isPublished));

      // Find enrollment for this course
      const userEnrollment = enrollmentsResponse.data.enrollments?.find(
        e => (e.courseId._id || e.courseId) === courseId
      );

      if (!userEnrollment) {
        showNotification('You are not enrolled in this course', 'error');
        navigate('/student/courses');
        return;
      }

      setEnrollment(userEnrollment);

      // Fetch progress
      const progressResponse = await progressService.getProgressByCourse(courseId);
      setProgress(progressResponse.data.progress || []);
      setProgressStats(progressResponse.data.stats || { totalLessons: 0, completedLessons: 0, completionPercentage: 0 });

      // Set initial lesson (first incomplete or first lesson)
      const publishedLessons = lessonsData.filter(l => l.isPublished);
      if (publishedLessons.length > 0) {
        const progressMap = {};
        (progressResponse.data.progress || []).forEach(p => {
          progressMap[p.lessonId?._id || p.lessonId] = p;
        });

        // Find first incomplete lesson
        const firstIncomplete = publishedLessons.find(l => !progressMap[l._id]?.isCompleted);
        setCurrentLesson(firstIncomplete || publishedLessons[0]);
      }
    } catch (error) {
      console.error('Error fetching course data:', error);
      showNotification('Failed to load course', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectLesson = (lesson) => {
    setCurrentLesson(lesson);
    // Scroll to top of content
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMarkComplete = async () => {
    if (!currentLesson || !enrollment || isMarkingComplete) return;

    setIsMarkingComplete(true);
    try {
      await progressService.markLessonComplete(enrollment._id, currentLesson._id);
      showNotification('Lesson marked as complete!', 'success');

      // Refresh progress
      const progressResponse = await progressService.getProgressByCourse(courseId);
      setProgress(progressResponse.data.progress || []);
      setProgressStats(progressResponse.data.stats || { totalLessons: 0, completedLessons: 0, completionPercentage: 0 });

      // Check if course is completed
      if (progressResponse.data.stats?.completionPercentage === 100) {
        setShowCourseComplete(true);
      } else {
        // Move to next lesson
        const currentIndex = lessons.findIndex(l => l._id === currentLesson._id);
        if (currentIndex < lessons.length - 1) {
          setCurrentLesson(lessons[currentIndex + 1]);
        }
      }
    } catch (error) {
      console.error('Error marking lesson complete:', error);
      showNotification('Failed to mark lesson complete', 'error');
    } finally {
      setIsMarkingComplete(false);
    }
  };

  const handleSaveNotes = async (progressId, notes) => {
    try {
      await progressService.updateLessonNotes(progressId, notes);
      showNotification('Notes saved', 'success');
    } catch (error) {
      console.error('Error saving notes:', error);
      showNotification('Failed to save notes', 'error');
    }
  };

  const navigateLesson = (direction) => {
    const currentIndex = lessons.findIndex(l => l._id === currentLesson._id);
    const newIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;

    if (newIndex >= 0 && newIndex < lessons.length) {
      setCurrentLesson(lessons[newIndex]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const getCurrentProgress = () => {
    if (!currentLesson) return null;
    return progress.find(p => (p.lessonId?._id || p.lessonId) === currentLesson._id);
  };

  const isLessonCompleted = (lessonId) => {
    return progress.some(p => (p.lessonId?._id || p.lessonId) === lessonId && p.isCompleted);
  };

  if (loading) return <Loading fullScreen />;

  if (!course || !enrollment) {
    return (
      <div className="course-learning course-learning--error">
        <Card>
          <BookOpen size={48} />
          <h2>Course not found</h2>
          <p>This course doesn't exist or you're not enrolled.</p>
          <Button onClick={() => navigate('/student/courses')}>
            Browse Courses
          </Button>
        </Card>
      </div>
    );
  }

  const currentIndex = lessons.findIndex(l => l._id === currentLesson?._id);
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < lessons.length - 1;
  const currentProgress = getCurrentProgress();

  return (
    <div className="course-learning">
      {/* Header */}
      <div className="course-learning__header">
        <Button variant="outline" size="small" onClick={() => navigate('/student/my-courses')}>
          <ArrowLeft size={16} />
          Back to My Courses
        </Button>
        <div className="header-center">
          <h1>{course.title}</h1>
        </div>
        <div className="header-progress">
          <ProgressBar
            percentage={progressStats.completionPercentage}
            size="small"
            showLabel={false}
          />
          <span>{Math.round(progressStats.completionPercentage)}% complete</span>
        </div>
      </div>

      <div className="course-learning__content">
        {/* Sidebar */}
        <aside className="course-learning__sidebar">
          <LessonSidebar
            lessons={lessons}
            progress={progress}
            currentLessonId={currentLesson?._id}
            onSelectLesson={handleSelectLesson}
          />
        </aside>

        {/* Main Content */}
        <main className="course-learning__main">
          {currentLesson ? (
            <>
              {/* Lesson Header */}
              <div className="lesson-header">
                <div className="lesson-info">
                  <span className="lesson-number">Lesson {currentIndex + 1} of {lessons.length}</span>
                  <h2>{currentLesson.title}</h2>
                </div>
                {isLessonCompleted(currentLesson._id) && (
                  <span className="completed-badge">
                    <CheckCircle size={18} />
                    Completed
                  </span>
                )}
              </div>

              {/* Video Player */}
              {currentLesson.videoUrl && (
                <div className="lesson-video">
                  <VideoPlayer url={currentLesson.videoUrl} title={currentLesson.title} />
                </div>
              )}

              {/* Lesson Content */}
              {currentLesson.content && (
                <Card className="lesson-content">
                  <h3>Lesson Content</h3>
                  <div className="content-text">
                    {currentLesson.content}
                  </div>
                </Card>
              )}

              {/* Resources */}
              {currentLesson.resources && currentLesson.resources.length > 0 && (
                <Card className="lesson-resources">
                  <h3>
                    <Download size={18} />
                    Resources
                  </h3>
                  <ul className="resources-list">
                    {currentLesson.resources.map((resource, index) => (
                      <li key={index}>
                        <a href={resource.url} target="_blank" rel="noopener noreferrer">
                          {resource.name}
                          <ExternalLink size={14} />
                        </a>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}

              {/* Notes */}
              <LessonNotes
                progressId={currentProgress?._id}
                initialNotes={currentProgress?.notes || ''}
                onSave={handleSaveNotes}
              />

              {/* Navigation */}
              <div className="lesson-navigation">
                <Button
                  variant="outline"
                  onClick={() => navigateLesson('prev')}
                  disabled={!hasPrev}
                >
                  <ChevronLeft size={18} />
                  Previous Lesson
                </Button>

                {!isLessonCompleted(currentLesson._id) ? (
                  <Button
                    variant="primary"
                    onClick={handleMarkComplete}
                    disabled={isMarkingComplete}
                  >
                    <CheckCircle size={18} />
                    {isMarkingComplete ? 'Marking...' : 'Mark as Complete'}
                  </Button>
                ) : hasNext ? (
                  <Button variant="primary" onClick={() => navigateLesson('next')}>
                    Next Lesson
                    <ChevronRight size={18} />
                  </Button>
                ) : (
                  <Button variant="primary" disabled>
                    <Award size={18} />
                    Course Completed!
                  </Button>
                )}

                <Button
                  variant="outline"
                  onClick={() => navigateLesson('next')}
                  disabled={!hasNext}
                >
                  Next Lesson
                  <ChevronRight size={18} />
                </Button>
              </div>
            </>
          ) : (
            <Card className="no-lessons">
              <BookOpen size={48} />
              <h2>No lessons available</h2>
              <p>This course doesn't have any published lessons yet.</p>
            </Card>
          )}
        </main>
      </div>

      {/* Course Complete Modal */}
      {showCourseComplete && (
        <div className="course-complete-overlay" onClick={() => setShowCourseComplete(false)}>
          <div className="course-complete-modal" onClick={e => e.stopPropagation()}>
            <div className="celebration">
              <Award size={64} />
            </div>
            <h2>Congratulations!</h2>
            <p>You've completed <strong>{course.title}</strong></p>
            <div className="modal-actions">
              <Button variant="outline" onClick={() => navigate('/student/my-courses')}>
                Back to My Courses
              </Button>
              <Button variant="primary" onClick={() => setShowCourseComplete(false)}>
                Review Course
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseLearning;
