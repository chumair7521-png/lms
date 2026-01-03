import Comment from '../models/Comment.js';

// @desc    Get all comments for a course
// @route   GET /api/comments/course/:courseId
// @access  Public
export const getCourseComments = async (req, res) => {
  try {
    const comments = await Comment.find({ courseId: req.params.courseId })
      .populate('userId', 'firstName lastName role avatar')
      .sort({ createdAt: -1 });

    // Organize comments with their replies
    const commentMap = {};
    const topLevelComments = [];

    // First pass: create map of all comments
    comments.forEach(comment => {
      commentMap[comment._id] = {
        ...comment.toObject(),
        replies: []
      };
    });

    // Second pass: organize into tree structure
    comments.forEach(comment => {
      if (comment.parentId) {
        // This is a reply
        if (commentMap[comment.parentId]) {
          commentMap[comment.parentId].replies.push(commentMap[comment._id]);
        }
      } else {
        // This is a top-level comment
        topLevelComments.push(commentMap[comment._id]);
      }
    });

    res.json({
      success: true,
      data: { comments: topLevelComments, count: comments.length }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create a comment
// @route   POST /api/comments
// @access  Private
export const createComment = async (req, res) => {
  try {
    const { courseId, content, parentId } = req.body;

    const comment = await Comment.create({
      courseId,
      userId: req.user._id,
      content,
      parentId: parentId || null
    });

    const populatedComment = await Comment.findById(comment._id)
      .populate('userId', 'firstName lastName role avatar');

    res.status(201).json({
      success: true,
      data: { comment: populatedComment }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update a comment
// @route   PUT /api/comments/:id
// @access  Private
export const updateComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Check if user is the owner
    if (comment.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this comment'
      });
    }

    comment.content = req.body.content || comment.content;
    comment.isEdited = true;

    const updatedComment = await comment.save();
    const populatedComment = await Comment.findById(updatedComment._id)
      .populate('userId', 'firstName lastName role avatar');

    res.json({
      success: true,
      data: { comment: populatedComment }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete a comment
// @route   DELETE /api/comments/:id
// @access  Private
export const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Check if user is the owner or admin
    const isOwner = comment.userId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this comment'
      });
    }

    // Delete all replies to this comment
    await Comment.deleteMany({ parentId: comment._id });

    // Delete the comment itself
    await comment.deleteOne();

    res.json({
      success: true,
      message: 'Comment and its replies deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
