import Progress from '../models/Progress.js';
import Enrollment from '../models/Enrollment.js';
import Lesson from '../models/Lesson.js';

// @desc    Get progress for an enrollment
// @route   GET /api/progress/enrollment/:enrollmentId
// @access  Private
export const getProgressByEnrollment = async (req, res) => {
  try {
    const progress = await Progress.find({ enrollmentId: req.params.enrollmentId })
      .populate('lessonId', 'title order duration')
      .sort({ 'lessonId.order': 1 });

    res.json({
      success: true,
      data: { progress }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get student's progress in a course
// @route   GET /api/progress/course/:courseId
// @access  Private/Student
export const getProgressByCourse = async (req, res) => {
  try {
    const enrollment = await Enrollment.findOne({
      studentId: req.user._id,
      courseId: req.params.courseId
    });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Not enrolled in this course'
      });
    }

    const progress = await Progress.find({ enrollmentId: enrollment._id })
      .populate('lessonId', 'title order duration')
      .sort({ 'lessonId.order': 1 });

    const lessons = await Lesson.find({ courseId: req.params.courseId }).countDocuments();
    const completedLessons = progress.filter(p => p.isCompleted).length;
    const completionPercentage = lessons > 0 ? Math.round((completedLessons / lessons) * 100) : 0;

    res.json({
      success: true,
      data: {
        progress,
        stats: {
          totalLessons: lessons,
          completedLessons,
          completionPercentage
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Mark lesson as complete
// @route   POST /api/progress/mark-complete
// @access  Private/Student
export const markLessonComplete = async (req, res) => {
  try {
    const { enrollmentId, lessonId } = req.body;

    const enrollment = await Enrollment.findById(enrollmentId);
    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    if (enrollment.studentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    let progress = await Progress.findOne({ enrollmentId, lessonId });

    if (progress) {
      progress.isCompleted = true;
      progress.completedAt = new Date();
      progress.lastAccessedAt = new Date();
      await progress.save();
    } else {
      progress = await Progress.create({
        enrollmentId,
        lessonId,
        isCompleted: true,
        completedAt: new Date(),
        lastAccessedAt: new Date()
      });
    }

    res.json({
      success: true,
      data: { progress }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update lesson notes
// @route   PUT /api/progress/:id/notes
// @access  Private/Student
export const updateLessonNotes = async (req, res) => {
  try {
    const { notes } = req.body;

    const progress = await Progress.findById(req.params.id).populate('enrollmentId');

    if (!progress) {
      return res.status(404).json({
        success: false,
        message: 'Progress record not found'
      });
    }

    if (progress.enrollmentId.studentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    progress.notes = notes;
    progress.lastAccessedAt = new Date();
    await progress.save();

    res.json({
      success: true,
      data: { progress }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
