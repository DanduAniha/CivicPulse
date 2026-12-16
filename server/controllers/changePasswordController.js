const User = require('../models/User');
const bcrypt = require('bcryptjs');

module.exports = async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body || {};

    const minimum = req.user.role === 'citizen' ? 8 : 12;

    if (
      typeof currentPassword !== 'string' ||
      typeof newPassword !== 'string' ||
      !currentPassword ||
      Buffer.byteLength(currentPassword, 'utf8') > 72
    ) {
      return res.status(400).json({
        message: 'Enter valid current and new passwords',
      });
    }

    const valid =
      [...newPassword].length >= minimum &&
      Buffer.byteLength(newPassword, 'utf8') <= 72 &&
      /[A-Z]/.test(newPassword) &&
      /[a-z]/.test(newPassword) &&
      /[0-9]/.test(newPassword) &&
      /[^A-Za-z0-9\s]/.test(newPassword);

    if (!valid) {
      return res.status(400).json({
        message: 'New password does not satisfy the requirements',
      });
    }

    const user = await User.findOne({
      _id: req.user._id,
      status: 'active',
    }).select('+password');

    if (!user) {
      return res.status(403).json({
        message: 'Account is not active',
      });
    }

    const correct = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!correct) {
      return res.status(400).json({
        message: 'Current password is incorrect',
      });
    }

    if (await bcrypt.compare(newPassword, user.password)) {
      return res.status(400).json({
        message: 'New password must differ from the current password',
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    const updated = await User.updateOne(
      {
        _id: user._id,
        password: user.password,
        status: 'active',
      },
      {
        $set: { password: hashedPassword },
      }
    );

    if (!updated.modifiedCount) {
      return res.status(409).json({
        message: 'Account changed. Please try again.',
      });
    }

    res.json({
      message: 'Password changed successfully',
    });
  } catch (error) {
    next(error);
  }
};