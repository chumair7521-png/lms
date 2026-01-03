import Lesson from '../models/Lesson.js';
import Course from '../models/Course.js';

// @desc    Get all lessons for a course
// @route   GET /api/lessons/course/:courseId
// @access  Public
export const getLessonsByCourse = async (req, res) => {
  try {
    const lessons = await Lesson.find({
      courseId: req.params.courseId,
      isPublished: true
    }).sort({ order: 1 });

    res.json({
      success: true,
      data: { lessons }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get lesson by ID
// @route   GET /api/lessons/:id
// @access  Public
export const getLessonById = async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id).populate('courseId', 'title instructor');

    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: 'Lesson not found'
      });
    }

    res.json({
      success: true,
      data: { lesson }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create new lesson
// @route   POST /api/lessons
// @access  Private/Admin/Instructor/Course Owner
export const createLesson = async (req, res) => {
  try {
    const { courseId, title, description, content, videoUrl, order, duration, resources } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Check authorization
    const isOwner = course.createdBy.toString() === req.user._id.toString();
    const isInstructor = course.instructor && course.instructor.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isInstructor && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to create lessons for this course'
      });
    }

    const lesson = await Lesson.create({
      courseId,
      title,
      description,
      content,
      videoUrl,
      order,
      duration,
      resources
    });

    res.status(201).json({
      success: true,
      data: { lesson }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update lesson
// @route   PUT /api/lessons/:id
// @access  Private/Admin/Instructor/Course Owner
export const updateLesson = async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id).populate('courseId');

    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: 'Lesson not found'
      });
    }

    const course = lesson.courseId;
    const isOwner = course.createdBy.toString() === req.user._id.toString();
    const isInstructor = course.instructor && course.instructor.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isInstructor && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this lesson'
      });
    }

    const { title, description, content, videoUrl, order, duration, resources } = req.body;

    lesson.title = title || lesson.title;
    lesson.description = description || lesson.description;
    lesson.content = content !== undefined ? content : lesson.content;
    lesson.videoUrl = videoUrl !== undefined ? videoUrl : lesson.videoUrl;
    lesson.order = order !== undefined ? order : lesson.order;
    lesson.duration = duration || lesson.duration;
    lesson.resources = resources || lesson.resources;

    const updatedLesson = await lesson.save();

    res.json({
      success: true,
      data: { lesson: updatedLesson }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete lesson
// @route   DELETE /api/lessons/:id
// @access  Private/Admin/Owner
export const deleteLesson = async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id).populate('courseId');

    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: 'Lesson not found'
      });
    }

    const course = lesson.courseId;
    const isOwner = course.createdBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this lesson'
      });
    }

    await lesson.deleteOne();

    res.json({
      success: true,
      message: 'Lesson deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Publish/unpublish lesson
// @route   PATCH /api/lessons/:id/publish
// @access  Private/Admin/Instructor/Owner
export const toggleLessonPublish = async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id).populate('courseId');

    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: 'Lesson not found'
      });
    }

    const course = lesson.courseId;
    const isOwner = course.createdBy.toString() === req.user._id.toString();
    const isInstructor = course.instructor && course.instructor.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isInstructor && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to publish/unpublish this lesson'
      });
    }

    lesson.isPublished = !lesson.isPublished;
    await lesson.save();

    res.json({
      success: true,
      data: { lesson }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
