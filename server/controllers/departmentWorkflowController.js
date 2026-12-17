const Complaint = require('../models/Complaint');

const DEPARTMENTS = [
  'roads',
  'sanitation',
  'water',
  'streetlights',
  'drainage',
];

exports.assignDepartment = async (req, res, next) => {
  try {
    const { department } = req.body;

    if (!DEPARTMENTS.includes(department)) {
      return res.status(400).json({
        message: 'Select a valid department',
      });
    }

    const complaint = await Complaint.findOneAndUpdate(
      {
        _id: req.params.id,
        status: { $in: ['open', 'in_review'] },
      },
      {
        $set: { assignedDepartment: department },
      },
      {
        returnDocument: 'after',
        runValidators: true,
      }
    ).select('-reporter -location -statusHistory.changedBy');

    if (!complaint) {
      const exists = await Complaint.exists({
        _id: req.params.id,
      });

      return res.status(exists ? 409 : 404).json({
        message: exists
          ? 'Resolved or closed complaints cannot be assigned'
          : 'Complaint not found',
      });
    }

    res.json({
      message: 'Department assigned successfully',
      complaint,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAssignedComplaints = async (req, res, next) => {
  try {
    const department = req.user.department;

    if (!DEPARTMENTS.includes(department)) {
      return res.status(403).json({
        message: 'No valid department assigned to this officer',
      });
    }

    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(1, parseInt(req.query.limit, 10) || 12)
    );

    const filter = {
      assignedDepartment: department,
    };

    if (req.query.queue === 'pending') {
      filter.status = { $in: ['open', 'in_review'] };
    } else if (req.query.queue === 'resolved') {
      filter.status = { $in: ['resolved', 'closed'] };
    } else if (Complaint.COMPLAINT_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }

    if (Complaint.COMPLAINT_CATEGORIES.includes(req.query.category)) {
      filter.category = req.query.category;
    }

    if (typeof req.query.search === 'string' && req.query.search.trim()) {
      const term = req.query.search.trim().slice(0, 100);

      const escaped = term.replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&'
      );

      const regex = new RegExp(escaped, 'i');

      filter.$or = [
        { title: regex },
        { description: regex },
        { 'address.locality': regex },
        { 'address.city': regex },
      ];
    }

    const [complaints, total] = await Promise.all([
      Complaint.find(filter)
        .select('-reporter -location -statusHistory.changedBy')
        .sort({ priorityScore: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Complaint.countDocuments(filter),
    ]);

    res.json({
      department,
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      complaints: complaints.map(complaint => ({
        ...complaint,
        referenceId:
          `CP-${String(complaint._id).slice(-6).toUpperCase()}`,
      })),
    });
  } catch (error) {
    next(error);
  }
};