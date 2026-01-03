import Enrollment from '../models/Enrollment.js';
import Course from '../models/Course.js';
import Progress from '../models/Progress.js';

// @desc    Get student's enrollments
// @route   GET /api/enrollments/my-enrollments
// @access  Private/Student
export const getMyEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ studentId: req.user._id })
      .populate({
        path: 'courseId',
        populate: {
          path: 'instructor',
          select: 'firstName lastName avatar'
        }
      })
      .sort({ enrolledAt: -1 });

    res.json({
      success: true,
      data: { enrollments }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get enrolled students for a course
// @route   GET /api/enrollments/course/:courseId/students
// @access  Private/Instructor/Admin
export const getCourseStudents = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ courseId: req.params.courseId })
      .populate('studentId', 'firstName lastName email avatar')
      .sort({ enrolledAt: -1 });

    res.json({
      success: true,
      data: { enrollments }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Enroll in a course
// @route   POST /api/enrollments/enroll
// @access  Private/Student
export const enrollInCourse = async (req, res) => {
  try {
    const { courseId } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    if (!course.isPublished) {
      return res.status(400).json({
        success: false,
        message: 'Cannot enroll in unpublished course'
      });
    }

    const existingEnrollment = await Enrollment.findOne({
      studentId: req.user._id,
      courseId
    });

    if (existingEnrollment) {
      return res.status(400).json({
        success: false,
        message: 'Already enrolled in this course'
      });
    }

    const enrollment = await Enrollment.create({
      studentId: req.user._id,
      courseId
    });

    const populatedEnrollment = await Enrollment.findById(enrollment._id).populate('courseId');

    res.status(201).json({
      success: true,
      data: { enrollment: populatedEnrollment }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Drop a course
// @route   DELETE /api/enrollments/:id
// @access  Private/Student/Admin
export const dropCourse = async (req, res) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id);

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found'
      });
    }

    const isStudent = enrollment.studentId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isStudent && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to drop this enrollment'
      });
    }

    await Progress.deleteMany({ enrollmentId: enrollment._id });
    await enrollment.deleteOne();

    res.json({
      success: true,
      message: 'Course dropped successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
