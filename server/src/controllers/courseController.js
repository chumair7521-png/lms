import Course from '../models/Course.js';
import Lesson from '../models/Lesson.js';

// @desc    Get all courses (published only for public, all for admins)
// @route   GET /api/courses
// @access  Public
export const getCourses = async (req, res) => {
  try {
    const { category, difficulty, search } = req.query;
    let query = {};

    // Only show published courses for non-admin users
    if (!req.user || req.user.role !== 'admin') {
      query.isPublished = true;
    }

    if (category) {
      query.category = category;
    }

    if (difficulty) {
      query.difficulty = difficulty;
    }

    if (search) {
      query.$text = { $search: search };
    }

    const courses = await Course.find(query)
      .populate('instructor', 'firstName lastName avatar')
      .populate('createdBy', 'firstName lastName')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: { courses }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get instructor's courses
// @route   GET /api/courses/my-courses
// @access  Private/Instructor
export const getMyCourses = async (req, res) => {
  try {
    const courses = await Course.find({ instructor: req.user._id })
      .populate('instructor', 'firstName lastName avatar')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: { courses }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get course by ID with lessons
// @route   GET /api/courses/:id
// @access  Public
export const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('instructor', 'firstName lastName avatar bio')
      .populate('createdBy', 'firstName lastName');

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Build lesson query - show all lessons for admins, only published for others
    let lessonQuery = { courseId: course._id };
    if (!req.user || req.user.role !== 'admin') {
      lessonQuery.isPublished = true;
    }

    const lessons = await Lesson.find(lessonQuery).sort({ order: 1 });

    res.json({
      success: true,
      data: { course, lessons }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create new course
// @route   POST /api/courses
// @access  Private/Admin/Instructor
export const createCourse = async (req, res) => {
  try {
    const { title, description, thumbnail, category, difficulty, duration } = req.body;

    const course = await Course.create({
      title,
      description,
      thumbnail,
      category,
      difficulty,
      duration,
      createdBy: req.user._id,
      instructor: req.user.role === 'instructor' ? req.user._id : null
    });

    res.status(201).json({
      success: true,
      data: { course }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private/Admin/Instructor/Owner
export const updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Check if user is authorized to update
    const isOwner = course.createdBy.toString() === req.user._id.toString();
    const isInstructor = course.instructor && course.instructor.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isInstructor && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this course'
      });
    }

    const { title, description, thumbnail, category, difficulty, duration } = req.body;

    course.title = title || course.title;
    course.description = description || course.description;
    course.thumbnail = thumbnail || course.thumbnail;
    course.category = category || course.category;
    course.difficulty = difficulty || course.difficulty;
    course.duration = duration || course.duration;

    const updatedCourse = await course.save();

    res.json({
      success: true,
      data: { course: updatedCourse }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private/Admin/Owner
export const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    const isOwner = course.createdBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this course'
      });
    }

    await Lesson.deleteMany({ courseId: course._id });
    await course.deleteOne();

    res.json({
      success: true,
      message: 'Course and associated lessons deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Assign instructor to course
// @route   PATCH /api/courses/:id/instructor
// @access  Private/Admin
export const assignInstructor = async (req, res) => {
  try {
    const { instructorId } = req.body;

    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    course.instructor = instructorId;
    await course.save();

    res.json({
      success: true,
      data: { course }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Publish/unpublish course
// @route   PATCH /api/courses/:id/publish
// @access  Private/Admin/Owner
export const togglePublish = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    const isOwner = course.createdBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to publish/unpublish this course'
      });
    }

    course.isPublished = !course.isPublished;
    await course.save();

    res.json({
      success: true,
      data: { course }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
