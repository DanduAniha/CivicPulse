const Complaint = require('../models/Complaint');

const DEPARTMENTS = [
  'roads', 'sanitation', 'water', 'streetlights', 'drainage'
];

async function transition(req, res, next, options) {
  try {
    const { scope, from, to, defaultNote, requiresNote } = options;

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
  }
}

exports.updateOfficerStatus = (req, res, next) => {
  const department = req.user.department;
  const status = req.body?.status;

  if (!DEPARTMENTS.includes(department)) {
    return res.status(403).json({
      message: 'No valid department assigned',
    });
  }

  if (!['in_review', 'resolved'].includes(status)) {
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
      priorityComplaints,
    });
  } catch (error) {
    next(error);
  }
};