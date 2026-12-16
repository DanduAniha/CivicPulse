const mongoose = require('mongoose');
const Complaint = require('../models/Complaint');
const Vote = require('../models/Vote');

const ACTIVE_STATUSES = ['open', 'in_review'];

exports.getSupport = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        message: 'Complaint not found',
      });
    }

    const vote = await Vote.exists({
      user: req.user._id,
      complaint: complaint._id,
    });

    res.json({
      supported: Boolean(vote),
      voteCount: complaint.voteCount,
      priorityScore: complaint.priorityScore,
      canSupport: ACTIVE_STATUSES.includes(complaint.status),
    });
  } catch (error) {
    next(error);
  }
};

async function changeSupport(req, res, next, addSupport) {
  let session;

  try {
    session = await mongoose.startSession();

    let result;

    await session.withTransaction(async () => {
      const complaint = await Complaint.findOneAndUpdate(
        {
          _id: req.params.id,
          status: { $in: ACTIVE_STATUSES },
        },
        { $inc: { __v: 1 } },
        { returnDocument: 'after', session }
      );

      if (!complaint) {
        const exists = await Complaint.exists({
          _id: req.params.id,
        }).session(session);

        result = {
          code: exists ? 409 : 404,
          data: {
            message: exists
              ? 'Voting is closed for this complaint'
              : 'Complaint not found',
          },
        };

        return;
      }

      const filter = {
        user: req.user._id,
        complaint: complaint._id,
      };

      if (addSupport) {
        const existing = await Vote.exists(filter).session(session);

        if (!existing) {
          await Vote.create([filter], { session });
        }
      } else {
        await Vote.deleteOne(filter).session(session);
      }

      complaint.voteCount = await Vote.countDocuments({
        complaint: complaint._id,
      }).session(session);

      complaint.updatePriorityScore();

      await Complaint.updateOne(
        { _id: complaint._id },
        {
          $set: {
            voteCount: complaint.voteCount,
            priorityScore: complaint.priorityScore,
          },
        },
        { session }
      );

      result = {
        code: 200,
        data: {
          message: addSupport
            ? 'Complaint supported'
            : 'Support withdrawn',
          complaintId: String(complaint._id),
          supported: addSupport,
          voteCount: complaint.voteCount,
          priorityScore: complaint.priorityScore,
          canSupport: true,
        },
      };
    });

    res.status(result.code).json(result.data);
  } catch (error) {
    next(error);
  } finally {
    if (session) await session.endSession();
  }
}

exports.addSupport = (req, res, next) =>
  changeSupport(req, res, next, true);

exports.removeSupport = (req, res, next) =>
  changeSupport(req, res, next, false);