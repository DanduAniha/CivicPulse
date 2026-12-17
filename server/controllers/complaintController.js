const Complaint = require('../models/Complaint');

const {
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
} = require('../models/Complaint');

const {
  cleanupFiles,
  storeComplaintPhotos,
} = require('../middleware/uploadMiddleware');

const {
  findDuplicates,
  suggestedDepartment,
  hasCoordinates,
  referenceSuffix,
} = require('../utils/complaintUtils');

const DUPLICATE_DISTANCE_METERS = Number(
  process.env.DUPLICATE_DISTANCE_METERS || 200
);

const DUPLICATE_SIMILARITY = Number(
  process.env.DUPLICATE_SIMILARITY_THRESHOLD || 0.5
);

// Parse GPS coordinates
function parseCoordinates(body) {
  const raw = body.location;

  if (raw === undefined || raw === null || raw === '') {
    return undefined;
  }

  let parsed = raw;

  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return {
        error: 'location must be valid JSON coordinates',
      };
    }
  }

  const coords = Array.isArray(parsed)
    ? parsed
    : parsed?.coordinates;

  if (!Array.isArray(coords) || coords.length !== 2) {
    return {
      error: 'location coordinates must be [longitude, latitude]',
    };
  }

  const [lng, lat] = coords.map(Number);

  if (
    !Number.isFinite(lng) ||
    !Number.isFinite(lat) ||
    lng < -180 ||
    lng > 180 ||
    lat < -90 ||
    lat > 90
  ) {
    return {
      error: 'Coordinates out of range: longitude -180..180, latitude -90..90',
    };
  }

  return {
    type: 'Point',
    coordinates: [lng, lat],
  };
}

// Parse human-readable address
function parseAddress(body) {
  const pick = (key) =>
    typeof body[key] === 'string'
      ? body[key].trim().slice(0, 200)
      : '';

  return {
    line: pick('addressLine'),
    locality: pick('locality'),
    city: pick('city'),
    state: pick('state'),
    landmark: pick('landmark'),
  };
}

// Generate complaint reference ID
function referenceId(complaint) {
  return `CP-${String(complaint._id)
    .slice(-6)
    .toUpperCase()}`;
}

// Privacy-safe complaint serialization
function serialize(
  complaint,
  reporterName,
  { includeCoords = false } = {}
) {
  const obj = complaint.toObject
    ? complaint.toObject()
    : { ...complaint };

  const {
    reporter,
    location,
    statusHistory,
    ...rest
  } = obj;

  return {
    ...rest,

    referenceId: referenceId(obj),

    ...(reporterName ? { reporterName } : {}),

    ...(includeCoords && location
      ? { location }
      : {}),

    statusHistory: (statusHistory || []).map(
      ({ changedBy, ...history }) => history
    ),
  };
}

// Retrieve reporter names for admin views
async function reporterNameMap(complaints) {
  const ids = [
    ...new Set(
      complaints.map((c) => String(c.reporter))
    ),
  ];

  if (ids.length === 0) {
    return new Map();
  }

  const User = require('../models/User');

  const users = await User.find({
    _id: { $in: ids },
  })
    .select('name')
    .lean();

  return new Map(
    users.map((u) => [String(u._id), u.name])
  );
}

// Check duplicate complaints
exports.checkDuplicates = async (req, res, next) => {
  try {
    const coords = parseCoordinates(req.body);

    if (coords?.error) {
      return res.status(400).json({
        message: coords.error,
      });
    }

    const draft = {
      title: req.body.title || '',
      description: req.body.description || '',
      category: req.body.category || 'other',
      location: coords,
      address: parseAddress(req.body),
    };

    const candidates = await Complaint.find({
      category: draft.category,
      status: {
        $nin: ['resolved', 'closed'],
      },
    })
      .select(
        'title description category location address status voteCount createdAt reporter'
      )
      .lean();

    const matches = findDuplicates(
      draft,
      candidates,
      {
        distanceThresholdMeters:
          DUPLICATE_DISTANCE_METERS,

        similarityThreshold:
          DUPLICATE_SIMILARITY,
      }
    ).slice(0, 5);

    return res.json({
      status: 'success',

      threshold: DUPLICATE_SIMILARITY,

      distanceMeters:
        DUPLICATE_DISTANCE_METERS,

      duplicates: matches.map((m) => ({
        complaint: serialize(m.complaint),

        reasons: m.reasons,

        distanceMeters:
          m.distanceMeters ?? null,

        similarity:
          Math.round(m.similarity * 100) / 100,
      })),
    });
  } catch (error) {
    next(error);
  }
};

// Create complaint
exports.createComplaint = async (req, res, next) => {
  const uploaded = req.files || [];
  let saved = false;

  try {
    const coords = parseCoordinates(req.body);

    if (coords?.error) {
      cleanupFiles(uploaded);

      return res.status(400).json({
        message: coords.error,
      });
    }

    const address = parseAddress(req.body);

    const hasAddress = Object.values(address)
      .some(Boolean);

    if (!hasCoordinates(coords) && !hasAddress) {
      cleanupFiles(uploaded);

      return res.status(400).json({
        message:
          'Provide either GPS coordinates or a human-readable address',
      });
    }

    const complaintData = {
      title: req.body.title.trim(),

      description: req.body.description.trim(),

      reporter: req.user._id,

      category: req.body.category,

      photos: await storeComplaintPhotos(uploaded),

      address,
    };

    // Include location only when coordinates exist.
    // Prevents invalid GeoJSON and MongoDB index errors.
    if (coords) {
      complaintData.location = coords;
    }

    const complaint = new Complaint(
      complaintData
    );

    complaint.updatePriorityScore();

    complaint.addStatusHistory(
      'open',
      req.user._id,
      'Complaint submitted'
    );

    await complaint.save();
    saved = true;

    return res.status(201).json({
      status: 'success',

      message:
        'Complaint submitted successfully',

      complaint: serialize(complaint),
    });
  } catch (error) {
    if (!saved) cleanupFiles(uploaded);
    next(error);
  }
};

// Common complaint listing and search
async function listComplaints(
  req,
  res,
  next,
  baseFilter
) {
  try {
    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(
        1,
        parseInt(req.query.limit, 10) || 12
      )
    );

    const filter = { ...baseFilter };

    // Category filter
    if (
      req.query.category &&
      COMPLAINT_CATEGORIES.includes(
        req.query.category
      )
    ) {
      filter.category = req.query.category;
    }

    // Status filter
    if (
      req.query.status &&
      COMPLAINT_STATUSES.includes(
        req.query.status
      )
    ) {
      filter.status = req.query.status;
    }

    // Search by title, description, address
    // or complaint reference ID
    if (
      req.query.search &&
      req.query.search.trim()
    ) {
      const term = req.query.search.trim();

      const escapedTerm = term.replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&'
      );

      const rx = new RegExp(
        escapedTerm,
        'i'
      );

      filter.$or = [
        { title: rx },
        { description: rx },
        { 'address.line': rx },
        { 'address.locality': rx },
        { 'address.city': rx },
      ];

      const suffix = referenceSuffix(term);

      // FIX: MongoDB ObjectId must be converted
      // to a string before regex matching.
      if (suffix) {
        filter.$or.push({
          $expr: {
            $regexMatch: {
              input: {
                $toString: '$_id',
              },

              regex: suffix + '$',

              options: 'i',
            },
          },
        });
      }
    }

    const total =
      await Complaint.countDocuments(filter);

    const complaints = await Complaint.find(
      filter
    )
      .sort({
        priorityScore: -1,
        createdAt: -1,
      })
      .skip((page - 1) * limit)
      .limit(limit);

    const isAdminList =
      baseFilter &&
      Object.keys(baseFilter).length === 0;

    const names = isAdminList
      ? await reporterNameMap(complaints)
      : new Map();

    return res.json({
      status: 'success',

      page,

      limit,

      total,

      totalPages: Math.max(
        1,
        Math.ceil(total / limit)
      ),

      complaints: complaints.map((c) =>
        serialize(
          c,
          isAdminList
            ? names.get(String(c.reporter))
            : undefined
        )
      ),
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/complaints
// Community complaints
exports.listComplaints = (req, res, next) =>
  listComplaints(req, res, next, {
    status: {
      $nin: ['closed'],
    },
  });

// GET /api/complaints/mine
// Citizen's own complaints
exports.listMyComplaints = (req, res, next) =>
  listComplaints(req, res, next, {
    reporter: req.user._id,
  });

// GET /api/complaints/admin
// Admin complaint list
exports.listAdminComplaints = (req, res, next) =>
  listComplaints(req, res, next, {});

// GET /api/complaints/:id
// Complaint details
exports.getComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(
      req.params.id
    );

    if (!complaint) {
      return res.status(404).json({
        message: 'Complaint not found',
      });
    }

    const isOwner =
      String(complaint.reporter) ===
      String(req.user._id);

    const isAdmin =
      req.user.role === 'admin';

    // Public complaint summary
    if (!isOwner && !isAdmin) {
      return res.json({
        status: 'success',

        complaint: {
          _id: complaint._id,

          referenceId:
            referenceId(complaint),

          title: complaint.title,

          description:
            complaint.description,

          category: complaint.category,

          status: complaint.status,

          priorityScore:
            complaint.priorityScore,

          voteCount: complaint.voteCount,

          photos: complaint.photos,

          address: complaint.address,

          createdAt: complaint.createdAt,

          suggestedDepartment:
            suggestedDepartment(
              complaint.category
            ),
        },
      });
    }

    const names = isAdmin
      ? await reporterNameMap([complaint])
      : new Map();

    return res.json({
      status: 'success',

      complaint: {
        ...serialize(
          complaint,

          isAdmin
            ? names.get(
                String(complaint.reporter)
              )
            : undefined,

          {
            includeCoords: true,
          }
        ),

        suggestedDepartment:
          suggestedDepartment(
            complaint.category
          ),
      },
    });
  } catch (error) {
    next(error);
  }
};