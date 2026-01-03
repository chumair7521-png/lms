import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  BookOpen, Clock, BarChart3, User, Calendar,
  CheckCircle, PlayCircle, Lock, ArrowLeft, Plus, Edit2, Trash2, MessageCircle, Send
} from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loading from '../../components/common/Loading';
import Modal from '../../components/common/Modal';
import AddLessonForm from '../../components/forms/AddLessonForm';
import { courseService } from '../../services/courseService';
import { lessonService } from '../../services/lessonService';
import { commentService } from '../../services/commentService';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import './CourseDetail.scss';

const CourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isLessonModalOpen, setIsLessonModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    fetchCourseDetail();
  }, [id]);

  const fetchCourseDetail = async () => {
    try {
      const [courseResponse, commentsResponse] = await Promise.all([
        courseService.getCourseById(id),
        commentService.getCourseComments(id)
      ]);
      setCourse(courseResponse.data.course);
      setLessons(courseResponse.data.lessons || []);
      setComments(commentsResponse.data.comments || []);
    } catch (error) {
      console.error('Error fetching course:', error);
      showNotification('Failed to load course details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLesson = async (lessonData) => {
    setIsSubmitting(true);
    try {
      await lessonService.createLesson({
        ...lessonData,
        courseId: id
      });
      showNotification('Lesson created successfully', 'success');
      setIsLessonModalOpen(false);
      fetchCourseDetail();
    } catch (error) {
      console.error('Error creating lesson:', error);
      showNotification(error.response?.data?.message || 'Failed to create lesson', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateLesson = async (lessonData) => {
    setIsSubmitting(true);
    try {
      await lessonService.updateLesson(editingLesson._id, lessonData);
      showNotification('Lesson updated successfully', 'success');
      setIsLessonModalOpen(false);
      setEditingLesson(null);
      fetchCourseDetail();
    } catch (error) {
      console.error('Error updating lesson:', error);
      showNotification(error.response?.data?.message || 'Failed to update lesson', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteLesson = async (lessonId) => {
    if (!window.confirm('Are you sure you want to delete this lesson?')) return;

    try {
      await lessonService.deleteLesson(lessonId);
      showNotification('Lesson deleted successfully', 'success');
      fetchCourseDetail();
    } catch (error) {
      console.error('Error deleting lesson:', error);
      showNotification('Failed to delete lesson', 'error');
    }
  };

  const handleToggleLessonPublish = async (lessonId) => {
    try {
      await lessonService.togglePublish(lessonId);
      showNotification('Lesson status updated successfully', 'success');
      fetchCourseDetail();
    } catch (error) {
      console.error('Error toggling lesson status:', error);
      showNotification('Failed to update lesson status', 'error');
    }
  };

  const openEditModal = (lesson) => {
    setEditingLesson(lesson);
    setIsLessonModalOpen(true);
  };

  const closeModal = () => {
    setIsLessonModalOpen(false);
    setEditingLesson(null);
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      await commentService.createComment({
        courseId: id,
        content: newComment
      });
      setNewComment('');
      showNotification('Comment added successfully', 'success');
      fetchCourseDetail();
    } catch (error) {
      console.error('Error adding comment:', error);
      showNotification('Failed to add comment', 'error');
    }
  };

  const handleReply = async (e, parentId) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    try {
      await commentService.createComment({
        courseId: id,
        content: replyText,
        parentId
      });
      setReplyText('');
      setReplyingTo(null);
      showNotification('Reply added successfully', 'success');
      fetchCourseDetail();
    } catch (error) {
      console.error('Error adding reply:', error);
      showNotification('Failed to add reply', 'error');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;

    try {
      await commentService.deleteComment(commentId);
      showNotification('Comment deleted successfully', 'success');
      fetchCourseDetail();
    } catch (error) {
      console.error('Error deleting comment:', error);
      showNotification('Failed to delete comment', 'error');
    }
  };

  const formatDuration = (minutes) => {
    if (!minutes) return 'N/A';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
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

  if (!course) {
    return (
      <div className="course-not-found">
        <h2>Course not found</h2>
        <Button onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    );
  }

  return (
    <div className="course-detail">
      {/* Header Section with Background Image */}
      <div
        className="course-header"
        style={{
          backgroundImage: `url(${course.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200'})`,
        }}
      >
        <div className="header-overlay"></div>
        <div className="header-content">
          <Button
            variant="outline"
            className="back-button"
            onClick={() => navigate(-1)}
          >
            <span>Back</span>
          </Button>
          <div className="header-info">
            <div className="course-meta-badges">
              <span className="category-badge">{course.category}</span>
              <span
                className="difficulty-badge"
                style={{ background: getDifficultyColor(course.difficulty) }}
              >
                {course.difficulty}
              </span>
              {course.isPublished ? (
                <span className="status-badge published">Published</span>
              ) : (
                <span className="status-badge draft">Draft</span>
              )}
            </div>
            <h1 className="course-title">{course.title}</h1>
            {course.instructor && (
              <div className="instructor-info">
                <User size={18} />
                <span>
                  {course.instructor.firstName} {course.instructor.lastName}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="course-content-wrapper">
        <div className="container">
          {/* Course Stats */}
          <div className="course-stats">
            <div className="stat-item">
              <Clock size={20} />
              <div className="stat-info">
                <span className="stat-label">Duration</span>
                <span className="stat-value">{formatDuration(course.duration)}</span>
              </div>
            </div>
            <div className="stat-item">
              <BookOpen size={20} />
              <div className="stat-info">
                <span className="stat-label">Lessons</span>
                <span className="stat-value">{lessons.length}</span>
              </div>
            </div>
            <div className="stat-item">
              <BarChart3 size={20} />
              <div className="stat-info">
                <span className="stat-label">Level</span>
                <span className="stat-value">{course.difficulty}</span>
              </div>
            </div>
            <div className="stat-item">
              <Calendar size={20} />
              <div className="stat-info">
                <span className="stat-label">Created</span>
                <span className="stat-value">{formatDate(course.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* Two Column Layout */}
          <div className="detail-grid">
            {/* Left Column - Course Description */}
            <div className="left-column">
              <Card className="description-card">
                <h2>About This Course</h2>
                <p>{course.description}</p>
              </Card>

              {/* Course Progress - Only for Students */}
              {user?.role === 'student' && (
                <Card className="progress-card">
                  <h2>Your Progress</h2>
                  <div className="progress-container">
                    <div className="progress-header">
                      <span className="progress-label">Course Completion</span>
                      <span className="progress-percentage">0%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: '0%' }}></div>
                    </div>
                    <div className="progress-stats">
                      <div className="stat">
                        <CheckCircle size={16} />
                        <span>0 of {lessons.length} lessons completed</span>
                      </div>
                      <div className="stat">
                        <Clock size={16} />
                        <span>{formatDuration(course.duration)} remaining</span>
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              {/* What's Included */}
              <Card className="included-card">
                <h2>What's Included</h2>
                <div className="included-list">
                  <div className="included-item">
                    <CheckCircle size={18} color="#00C853" />
                    <span>{lessons.length} on-demand lessons</span>
                  </div>
                  {lessons.some(l => l.videoUrl) && (
                    <div className="included-item">
                      <CheckCircle size={18} color="#00C853" />
                      <span>Video content</span>
                    </div>
                  )}
                  {lessons.some(l => l.resources && l.resources.length > 0) && (
                    <div className="included-item">
                      <CheckCircle size={18} color="#00C853" />
                      <span>Downloadable resources</span>
                    </div>
                  )}
                  <div className="included-item">
                    <CheckCircle size={18} color="#00C853" />
                    <span>Full lifetime access</span>
                  </div>
                  <div className="included-item">
                    <CheckCircle size={18} color="#00C853" />
                    <span>Access on mobile and desktop</span>
                  </div>
                </div>
              </Card>

              {/* Comments Section */}
              <Card className="comments-card">
                <div className="comments-header">
                  <h2>
                    <MessageCircle size={20} />
                    Comments ({comments.length})
                  </h2>
                </div>

                {/* Add Comment Form */}
                {user && (
                  <form className="add-comment-form" onSubmit={handleAddComment}>
                    <div className="user-avatar">
                      {user.firstName?.[0]}{user.lastName?.[0]}
                    </div>
                    <div className="comment-input-wrapper">
                      <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Add a comment..."
                        rows="3"
                      />
                      <Button type="submit" variant="primary" size="small" disabled={!newComment.trim()}>
                        <Send size={16} />
                        <span>Comment</span>
                      </Button>
                    </div>
                  </form>
                )}

                {/* Comments List */}
                <div className="comments-list">
                  {comments.length > 0 ? (
                    comments.map((comment) => (
                      <div key={comment._id} className="comment-thread">
                        <div className="comment">
                          <div className="comment-avatar">
                            {comment.userId.firstName?.[0]}{comment.userId.lastName?.[0]}
                          </div>
                          <div className="comment-content">
                            <div className="comment-header">
                              <div className="author-info">
                                <span className="author-name">
                                  {comment.userId.firstName} {comment.userId.lastName}
                                </span>
                                <span className={`role-badge ${comment.userId.role}`}>
                                  {comment.userId.role}
                                </span>
                                <span className="comment-date">
                                  {formatDate(comment.createdAt)}
                                </span>
                              </div>
                              {(user?._id === comment.userId._id || user?.role === 'admin') && (
                                <button
                                  className="delete-btn"
                                  onClick={() => handleDeleteComment(comment._id)}
                                  title="Delete comment"
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </div>
                            <p className="comment-text">{comment.content}</p>
                            <button
                              className="reply-btn"
                              onClick={() => setReplyingTo(comment._id)}
                            >
                              <MessageCircle size={14} />
                              Reply
                            </button>

                            {/* Reply Form */}
                            {replyingTo === comment._id && user && (
                              <form
                                className="reply-form"
                                onSubmit={(e) => handleReply(e, comment._id)}
                              >
                                <div className="user-avatar small">
                                  {user.firstName?.[0]}{user.lastName?.[0]}
                                </div>
                                <div className="reply-input-wrapper">
                                  <textarea
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    placeholder="Write a reply..."
                                    rows="2"
                                    autoFocus
                                  />
                                  <div className="reply-actions">
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="small"
                                      onClick={() => {
                                        setReplyingTo(null);
                                        setReplyText('');
                                      }}
                                    >
                                      Cancel
                                    </Button>
                                    <Button
                                      type="submit"
                                      variant="primary"
                                      size="small"
                                      disabled={!replyText.trim()}
                                    >
                                      <Send size={14} />
                                      Reply
                                    </Button>
                                  </div>
                                </div>
                              </form>
                            )}
                          </div>
                        </div>

                        {/* Replies */}
                        {comment.replies && comment.replies.length > 0 && (
                          <div className="replies">
                            {comment.replies.map((reply) => (
                              <div key={reply._id} className="comment reply">
                                <div className="comment-avatar small">
                                  {reply.userId.firstName?.[0]}{reply.userId.lastName?.[0]}
                                </div>
                                <div className="comment-content">
                                  <div className="comment-header">
                                    <div className="author-info">
                                      <span className="author-name">
                                        {reply.userId.firstName} {reply.userId.lastName}
                                      </span>
                                      <span className={`role-badge ${reply.userId.role}`}>
                                        {reply.userId.role}
                                      </span>
                                      <span className="comment-date">
                                        {formatDate(reply.createdAt)}
                                      </span>
                                    </div>
                                    {(user?._id === reply.userId._id || user?.role === 'admin') && (
                                      <button
                                        className="delete-btn"
                                        onClick={() => handleDeleteComment(reply._id)}
                                        title="Delete reply"
                                      >
                                        <Trash2 size={14} />
                                      </button>
                                    )}
                                  </div>
                                  <p className="comment-text">{reply.content}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="no-comments">
                      <MessageCircle size={48} />
                      <p>No comments yet. Be the first to comment!</p>
                    </div>
                  )}
                </div>
              </Card>

              {/* Instructor Details */}
              {course.instructor && (
                <Card className="instructor-card">
                  <h2>Instructor</h2>
                  <div className="instructor-details">
                    <div className="instructor-avatar">
                      {course.instructor.firstName?.[0]}{course.instructor.lastName?.[0]}
                    </div>
                    <div className="instructor-text">
                      <h3>{course.instructor.firstName} {course.instructor.lastName}</h3>
                      {course.instructor.bio && <p>{course.instructor.bio}</p>}
                    </div>
                  </div>
                </Card>
              )}
            </div>

            {/* Right Column - Lessons Timeline */}
            <div className="right-column">
              <Card className="lessons-card">
                <div className="lessons-header">
                  <div className="header-left">
                    <h2>Course Content</h2>
                    <span className="lessons-count">{lessons.length} Lessons</span>
                  </div>
                  {user?.role === 'admin' && (
                    <Button
                      variant="primary"
                      size="small"
                      onClick={() => setIsLessonModalOpen(true)}
                    >
                      <Plus size={16} />
                      <span>Add Lesson</span>
                    </Button>
                  )}
                </div>

                {lessons.length > 0 ? (
                  <div className="lessons-timeline">
                    {lessons.map((lesson, index) => (
                      <div key={lesson._id} className="lesson-item">
                        <div className="lesson-number">
                          {lesson.isPublished ? (
                            <div className="lesson-icon published">
                              <PlayCircle size={18} />
                            </div>
                          ) : (
                            <div className="lesson-icon draft">
                              <Lock size={18} />
                            </div>
                          )}
                          <span className="number">{index + 1}</span>
                        </div>
                        <div className="lesson-content">
                          <div className="lesson-header">
                            <h4>{lesson.title}</h4>
                            <div className="lesson-actions">
                              {user?.role === 'admin' && (
                                <>
                                  <button
                                    className="action-btn publish"
                                    onClick={() => handleToggleLessonPublish(lesson._id)}
                                    title={lesson.isPublished ? 'Unpublish' : 'Publish'}
                                  >
                                    {lesson.isPublished ? (
                                      <Lock size={14} />
                                    ) : (
                                      <CheckCircle size={14} />
                                    )}
                                  </button>
                                  <button
                                    className="action-btn edit"
                                    onClick={() => openEditModal(lesson)}
                                    title="Edit lesson"
                                  >
                                    <Edit2 size={14} />
                                  </button>
                                  <button
                                    className="action-btn delete"
                                    onClick={() => handleDeleteLesson(lesson._id)}
                                    title="Delete lesson"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                          {lesson.description && (
                            <p className="lesson-description">{lesson.description}</p>
                          )}
                          <div className="lesson-meta">
                            {lesson.duration && (
                              <span className="duration">
                                <Clock size={14} />
                                {formatDuration(lesson.duration)}
                              </span>
                            )}
                            {lesson.videoUrl && (
                              <span className="video-indicator">
                                <PlayCircle size={14} />
                                Video
                              </span>
                            )}
                            {lesson.resources && lesson.resources.length > 0 && (
                              <span className="resources-indicator">
                                <BookOpen size={14} />
                                {lesson.resources.length} Resource{lesson.resources.length > 1 ? 's' : ''}
                              </span>
                            )}
                            {!lesson.isPublished && (
                              <span className="draft-label">Draft</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="no-lessons">
                    <BookOpen size={48} />
                    <p>No lessons added yet</p>
                  </div>
                )}
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Lesson Modal */}
      <Modal
        isOpen={isLessonModalOpen}
        onClose={closeModal}
        title={editingLesson ? 'Edit Lesson' : 'Add New Lesson'}
        size="large"
      >
        <AddLessonForm
          onSubmit={editingLesson ? handleUpdateLesson : handleCreateLesson}
          onCancel={closeModal}
          loading={isSubmitting}
          initialData={editingLesson}
          lessonCount={lessons.length}
        />
      </Modal>
    </div>
  );
};

export default CourseDetail;
