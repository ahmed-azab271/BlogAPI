const User = require("../Model/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const APIError  = require("../helpers/APIError"); 



const signUp = async (data) => 
{
    const { email, password, ...rest } = data;

    const existingUser = await User.findOne({ email });

    if (existingUser) 
        throw new APIError("Email already exists", 409);
    
    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({email, password: hashedPassword, ...rest });

    return user;
};

const signIn = async (email, password) => 
{
    const user = await User.findOne({ email });

    if (!user) 
        throw new APIError("Invalid email or password", 401);
    

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) 
        throw new APIError("Invalid email or password", 401);
    

    const payload = { userId: user._id,  role: user.role};

    const signAsync = require("util").promisify(jwt.sign);
    const token = await signAsync(payload, process.env.JWT_SECRET, { expiresIn: "1h" });

    const userWithoutPassword = user.toObject();
    delete userWithoutPassword.password;

    return { token, user: userWithoutPassword };
};

const getAllUsers = async (query) => 
{
    let { page = 1, limit = 10 } = query;
    page = parseInt(page);
    limit = parseInt(limit);

    const userPromise = User.find({}, { password: 0 }).skip((page - 1) * limit).limit(limit);
    const totalPromise = User.countDocuments();

    const [users, total] = await Promise.all([userPromise, totalPromise]);

    const pagenation = 
    {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
    };

    return { users, pagenation };
};

const getUserById = async (id) => 
{
    const user = await User.findOne({ _id: id });
    if (!user)
        return null;

    return user;
};

const getUserByEmail = async (email) => 
{
    const user = await User.findOne({ email });
    return user;
};

const updateUserById = async (id, data) => 
{
    const { password, passwordResetToken, passwordResetExpires, ...safeData } = data;
    const updatedUser = await User.findOneAndUpdate({ _id: id }, safeData, { new: true });

    if (!updatedUser)
        return null;

    return updatedUser;
};

const deleteUserById = async (id) => 
{
    const deletedUser = await User.findOneAndDelete({ _id: id });

    if (!deletedUser)
        return null;

    return deletedUser;
};

const updateProfilePicture = async (userId, imageUrl) => 
{
  const user = await User.findByIdAndUpdate(userId, { profilePicture: imageUrl }, { new: true });
  return user;
};

const removeProfilePicture = async (userId) => 
{
  const user = await User.findByIdAndUpdate(userId, { profilePicture: null }, { new: true });
  return user;
};

const   searchUsers = async (query) => 
{
  const { q, page = 1, limit = 10 } = query;

  const searchQuery = {
    $text: { $search: q }
  };

  const skip = (page - 1) * limit;
  const usersPromise = User.find(searchQuery, { password: 0 })
    .skip(skip)
    .limit(Number(limit))
    .sort({ score: { $meta: 'textScore' } });
  
  const totalPromise = User.countDocuments(searchQuery);

  const [users, total] = await Promise.all([usersPromise, totalPromise]);

  const pagination = { 
    page: Number(page), 
    limit: Number(limit), 
    total,
    totalPages: Math.ceil(total / limit),
  };

  return { users, pagination };
};

module.exports = { signUp, signIn, getAllUsers, getUserById, getUserByEmail, updateUserById, deleteUserById, updateProfilePicture, removeProfilePicture, searchUsers };

