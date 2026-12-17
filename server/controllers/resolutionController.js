const Complaint = require('../models/Complaint');
const {
  cleanupFiles,
  storeComplaintPhotos,
} = require('../middleware/uploadMiddleware');

const DEPARTMENTS = [
  'roads', 'sanitation', 'water', 'streetlights', 'drainage'
];

async function transition(req, res, next, options) {
  const files = req.files || [];
  let saved = false;

  try {
    const { scope, from, to, defaultNote, requiresNote } = options;

    if (to === 'resolved' && files.length === 0) {
      return res.status(400).json({
        message: 'Upload at least one resolution proof photo',
      });
    }

    if (to !== 'resolved' && files.length > 0) {
      return res.status(400).json({
        message: 'Proof photos are allowed only when resolving a complaint',
      });
    }

    const rawNote = req.body?.note;

    if (rawNote !== undefined && typeof rawNote !== 'string') {
      return res.status(400).json({
        message: 'Invalid note',
      });
    }

    const note = (rawNote || '').trim();

    if (note.length > 500 || (requiresNote && !note)) {
      return res.status(400).json({
        message: requiresNote
          ? 'Enter a note between 1 and 500 characters'
          : 'Note cannot exceed 500 characters',
      });
    }

    const resolutionPhotos = to === 'resolved'
      ? await storeComplaintPhotos(files)
      : undefined;

    const complaint = await Complaint.findOneAndUpdate(
      {
        _id: req.params.id,
        ...scope,
        status: from,
      },
      {
        $set: { status: to },
        $push: {
          statusHistory: {
            status: to,
            changedBy: req.user._id,
            changedAt: new Date(),
            note: note || defaultNote,
            ...(to === 'resolved' ? {
              resolutionPhotos,
            } : {}),
          },
        },
      },
      {
        returnDocument: 'after',
        runValidators: true,
      }
    ).lean();

    if (!complaint) {
      const exists = await Complaint.exists({
        _id: req.params.id,
        ...scope,
      });

      return res.status(exists ? 409 : 404).json({
        message: exists
          ? 'Invalid status transition. Refresh the complaint.'
          : 'Complaint not found or not accessible',
      });
    }

    saved = true;

    res.json({
      message: 'Complaint status updated successfully',
      complaintId: String(complaint._id),
      status: complaint.status,
      statusHistory: complaint.statusHistory.map(
        ({ changedBy, ...entry }) => entry
      ),
    });
  } catch (error) {
    next(error);
  } finally {
    if (!saved) cleanupFiles(files);
  }
}

exports.updateOfficerStatus = (req, res, next) => {
  const department = req.user.department;
  const status = req.body?.status;

  if (!DEPARTMENTS.includes(department)) {
    cleanupFiles(req.files);
    return res.status(403).json({
      message: 'No valid department assigned',
    });
  }

  if (!['in_review', 'resolved'].includes(status)) {
    cleanupFiles(req.files);
    return res.status(400).json({
      message: 'Invalid officer status',
    });
  }

  return transition(req, res, next, {
    scope: { assignedDepartment: department },
    from: status === 'in_review' ? 'open' : 'in_review',
    to: status,
    defaultNote: 'Department updated the complaint',
    requiresNote: status === 'resolved',
  });
};

exports.confirmResolution = (req, res, next) => {
  const action = req.body?.action;

  if (!['close', 'reopen'].includes(action)) {
    return res.status(400).json({
      message: 'Invalid resolution action',
    });
  }

  return transition(req, res, next, {
    scope: { reporter: req.user._id },
    from: 'resolved',
    to: action === 'close' ? 'closed' : 'in_review',
    defaultNote: 'Citizen confirmed the resolution',
    requiresNote: action === 'reopen',
  });
};

exports.getAnalytics = async (req, res, next) => {
  try {
    const feedbackStats = await Complaint.aggregate([
      {
        $match: {
          status: 'closed',
          'feedback.rating': { $exists: true },
        },
      },
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$feedback.rating' },
          count: { $sum: 1 },
        },
      },
    ]);
    const [statuses, departments, priorityComplaints] =
      await Promise.all([
        Complaint.aggregate([
          {
            $group: {
              _id: '$status',
              count: { $sum: 1 },
            },
          },
        ]),

        Complaint.aggregate([
          {
            $group: {
              _id: '$assignedDepartment',
              count: { $sum: 1 },
            },
          },
        ]),

        Complaint.find({
          status: { $in: ['open', 'in_review'] },
        })
          .select('title category priorityScore voteCount assignedDepartment')
          .sort({ priorityScore: -1, createdAt: -1 })
          .limit(5)
          .lean(),
      ]);

    const byStatus = {
      open: 0,
      in_review: 0,
      resolved: 0,
      closed: 0,
    };

    for (const item of statuses) {
      byStatus[item._id] = item.count;
    }

    const byDepartment = Object.fromEntries(
      [...DEPARTMENTS, 'unassigned'].map(d => [d, 0])
    );

    for (const item of departments) {
      byDepartment[item._id || 'unassigned'] = item.count;
    }

    const total = Object.values(byStatus)
      .reduce((sum, count) => sum + count, 0);

    const resolved = byStatus.resolved + byStatus.closed;

    res.json({
      total,
      pending: byStatus.open + byStatus.in_review,
      resolved,
      resolutionRate: total
        ? Math.round((resolved / total) * 100)
        : 0,
      byStatus,
      byDepartment,
      averageRating: feedbackStats.length
        ? Math.round(feedbackStats[0].averageRating * 10) / 10
        : null,
      feedbackCount: feedbackStats[0]?.count || 0,
      priorityComplaints,
    });
  } catch (error) {
    next(error);
  }
};

exports.getFeedback = async (req, res, next) => {
  try {
    const scope = {
      _id: req.params.id,
      status: 'closed',
    };

    if (req.user.role === 'citizen') {
      scope.reporter = req.user._id;
    } else if (
      req.user.role === 'departmentOfficer' &&
      DEPARTMENTS.includes(req.user.department)
    ) {
      scope.assignedDepartment = req.user.department;
    } else {
      return res.status(403).json({
        message: 'Feedback access denied',
      });
    }

    const complaint = await Complaint.findOne(scope)
      .select('+feedback')
      .lean();

    if (!complaint) {
      return res.status(404).json({
        message: 'Closed complaint not found or not accessible',
      });
    }

    res.json({
      feedback: complaint.feedback || null,
    });
  } catch (error) {
    next(error);
  }
};

exports.submitFeedback = async (req, res, next) => {
  try {
    const { rating, comment = '' } = req.body || {};

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        message: 'Rating must be an integer between 1 and 5',
      });
    }

    if (typeof comment !== 'string' || comment.trim().length > 500) {
      return res.status(400).json({
        message: 'Feedback must be at most 500 characters',
      });
    }

    const scope = {
      _id: req.params.id,
      reporter: req.user._id,
      status: 'closed',
    };

    const complaint = await Complaint.findOneAndUpdate(
      {
        ...scope,
        'feedback.rating': { $exists: false },
      },
      {
        $set: {
          feedback: {
            rating,
            comment: comment.trim(),
            submittedAt: new Date(),
          },
        },
      },
      {
        returnDocument: 'after',
        runValidators: true,
      }
    ).select('+feedback').lean();

    if (!complaint) {
      const exists = await Complaint.exists(scope);

      return res.status(exists ? 409 : 404).json({
        message: exists
          ? 'Feedback has already been submitted'
          : 'Closed complaint not found or not accessible',
      });
    }

    res.json({
      message: 'Thank you for your feedback!',
      feedback: complaint.feedback,
    });
  } catch (error) {
    next(error);
  }
};
