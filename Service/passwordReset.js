const crypto = require('crypto');
const User = require('../Model/user');
const bcrypt = require('bcryptjs');
const APIError = require('../helpers/APIError');

const generateResetToken = () => 
{
  return crypto.randomBytes(32).toString('hex');
};

const saveResetToken = async (userId, token) => 
{
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const expires = new Date(Date.now() + 15 * 60 * 1000);

  await User.findByIdAndUpdate(userId, { passwordResetToken: hashedToken,  passwordResetExpires: expires });
};

const verifyResetToken = async (token) => 
{
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({ passwordResetToken: hashedToken, passwordResetExpires: { $gt: Date.now() }});

  return user;
};

const resetPassword = async (token, newPassword) => 
{
  const user = await verifyResetToken(token);

  if (!user) 
    throw new APIError('Invalid or expired reset token', 400);

  const hashedPassword = await bcrypt.hash(newPassword, 12);

  user.password = hashedPassword;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  return user;
};

module.exports = { generateResetToken, saveResetToken, verifyResetToken, resetPassword};
