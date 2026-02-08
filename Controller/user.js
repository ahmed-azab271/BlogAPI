const userServices = require("../Service/user");
const passwordResetService = require("../Service/passwordReset");
const emailService = require("../Service/email");
const imageKitService = require("../Service/imageKit");
const APIError = require("../helpers/APIError");




const signUp = async (req, res, next) => 
{
    try 
    {
        const user = await userServices.signUp(req.body);
        console.log(user)
        emailService.sendWelcomeEmail(user).catch((err) => console.error('Welcome email failed:', err.message));
        res.status(201).json({ message: "User created successfully", data: user })
    } catch (error) 
    {
        next(error);
    }
}


const signIn = async (req, res, next) =>
{
    try 
    {
        const data = await userServices.signIn(req.body.email, req.body.password);
        res.status(200).json({ message: "User signed in successfully", data })
    } 
    catch (error) 
    {
        next(error);
    }
}


const getAllUsers = async (req, res, next) =>
{
    try 
    {
        const { users, pagenation } = await userServices.getAllUsers(req.query);
        res.status(200).json({ message: "Users fetched successfully", data: users, pagenation })
    } 
    catch (error) 
    {
        next(error);
    }
}


const getUserById = async (req, res, next) =>
{
    try
    {
        const user = await userServices.getUserById(req.params.id);
        if (!user) throw new APIError("User not found", 404);
        const userObj = user.toObject();
        delete userObj.password;
        res.status(200).json({ message: "User fetched successfully", data: userObj });
    } 
    catch (error) 
    {
        next(error);
    }
}


const updateUserById = async (req, res, next) =>
{
    try 
    {
        const updatedUser = await userServices.updateUserById(req.params.id , req.body);
        if (!updatedUser) throw new APIError("User not found", 404);
        const userObj = updatedUser.toObject();
        delete userObj.password;
        res.status(200).json({ message: "User updated successfully", data: userObj });
    } 
    catch (error) 
    {
        next(error);
    }
}

const deleteUserById = async (req, res, next) =>
{
    try 
    {
        const deletedUser = await userServices.deleteUserById(req.params.id);
        if (!deletedUser) throw new APIError("User not found", 404);
        res.status(200).json({ message: "User deleted successfully" });
    } 
    catch (error) 
    {
        next(error);
    }
}


const forgotPassword = async (req, res, next) => 
{
  try 
  {
    const user = await userServices.getUserByEmail(req.body.email);
    if (!user) 
      return res.status(200).json({ message: 'If email exists, reset link will be sent' });
    
    const token = passwordResetService.generateResetToken();
    await passwordResetService.saveResetToken(user._id, token);
    emailService.sendPasswordResetEmail(user, token).catch((err) => console.error('Reset email failed:', err.message));
    res.status(200).json({ message: 'If email exists, reset link will be sent' });
  } 
  catch (error) 
  {
    next(error);
  }
};

const resetPassword = async (req, res, next) => 
{
  try 
  {
    const { token, newPassword } = req.body;
    const user = await passwordResetService.resetPassword(token, newPassword);
    emailService.sendPasswordResetConfirmation(user).catch((err) => console.error('Confirmation email failed:', err.message));
    res.status(200).json({ message: 'Password reset successfully' });
  } 
  catch (error) 
  {
    next(error);
  }
};

const changePassword = async (req, res, next) => 
{
  try 
  {
    const userId = req.user.userId;
    const { currentPassword, newPassword } = req.body;
    const user = await userServices.getUserById(userId);

    if (!user) throw new APIError('User not found', 404);

    const bcrypt = require('bcryptjs');
    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) throw new APIError('Current password is incorrect', 401);

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    user.password = hashedPassword;
    await user.save();
    res.status(200).json({ message: 'Password changed successfully' });
  } 
  catch (error) 
  {
    next(error);
  }
};

const uploadProfilePicture = async (req, res, next) => 
{
  try 
  {
    if (!req.file) throw new APIError('No file uploaded', 400);

    const userId = req.user.userId;
    const ext = req.file.originalname.split('.').pop() || 'jpg';
    const fileName = `profile-${userId}-${Date.now()}.${ext}`;

    const result = await imageKitService.uploadImage(req.file.buffer, 'profiles', fileName);
    await userServices.updateProfilePicture(userId, result.url);

    const user = await userServices.getUserById(userId);
    const userObj = user.toObject();
    delete userObj.password;
    
    res.status(200).json({ message: 'Profile picture uploaded', data: userObj });
  } 
  catch (error) 
  {
    next(error);
  }
};

const deleteProfilePicture = async (req, res, next) => 
{
  try 
  {
    const userId = req.user.userId;
    await userServices.removeProfilePicture(userId);
    res.status(200).json({ message: 'Profile picture deleted' });
  } 
  catch (error) 
  {
    next(error);
  }
};

const searchUsers = async (req, res, next) => 
{
  try 
  {
    const { users, pagination } = await userServices.searchUsers(req.query);
    res.status(200).json({ message: 'Users found', data: users, pagination });
  } 
  catch (error) 
  {
    next(error);
  }
};

module.exports = {
  signUp, signIn, getAllUsers, getUserById, updateUserById, deleteUserById,
  forgotPassword, resetPassword, changePassword, uploadProfilePicture, deleteProfilePicture, searchUsers
};   