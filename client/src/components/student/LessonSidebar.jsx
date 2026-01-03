import { CheckCircle, PlayCircle, Lock, Clock } from 'lucide-react';
import './LessonSidebar.scss';

const LessonSidebar = ({
  lessons,
  progress = [],
  currentLessonId,
  onSelectLesson,
  isCollapsed = false
}) => {
  const getProgressForLesson = (lessonId) => {
    return progress.find(p =>
      (p.lessonId?._id || p.lessonId) === lessonId
    );
  };

  const formatDuration = (minutes) => {
    if (!minutes) return '';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const completedCount = progress.filter(p => p.isCompleted).length;
  const totalCount = lessons.length;

  return (
    <div className={`lesson-sidebar ${isCollapsed ? 'lesson-sidebar--collapsed' : ''}`}>
      <div className="lesson-sidebar__header">
        <h3>Course Content</h3>
        <span className="lesson-count">
          {completedCount}/{totalCount} completed
        </span>
      </div>

      <div className="lesson-sidebar__progress">
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%` }}
          />
        </div>
      </div>

      <div className="lesson-sidebar__list">
        {lessons.map((lesson, index) => {
          const lessonProgress = getProgressForLesson(lesson._id);
          const isCompleted = lessonProgress?.isCompleted;
          const isCurrent = lesson._id === currentLessonId;
          const isLocked = !lesson.isPublished;

          return (
            <button
              key={lesson._id}
              className={`lesson-item ${isCurrent ? 'lesson-item--active' : ''} ${isCompleted ? 'lesson-item--completed' : ''} ${isLocked ? 'lesson-item--locked' : ''}`}
              onClick={() => !isLocked && onSelectLesson(lesson)}
              disabled={isLocked}
            >
              <div className="lesson-item__number">
                {isCompleted ? (
                  <CheckCircle size={18} />
                ) : isCurrent ? (
                  <PlayCircle size={18} />
                ) : isLocked ? (
                  <Lock size={18} />
                ) : (
                  <span className="number">{index + 1}</span>
                )}
              </div>

              <div className="lesson-item__content">
                <span className="lesson-item__title">{lesson.title}</span>
                {lesson.duration > 0 && (
                  <span className="lesson-item__duration">
                    <Clock size={12} />
                    {formatDuration(lesson.duration)}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default LessonSidebar;
