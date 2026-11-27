import crypto from "node:crypto";
import User from "./auth.model.js";
import ApiError from "../../common/utils/ApiError.js";
import jwt from "jsonwebtoken";


const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const generateTokens = (userId) => {
  const accessToken = jwt.sign(
    { id: userId },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN } // "15m"
  );

  const refreshToken = jwt.sign(
    { id: userId },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN } // "30d"
  );

  return { accessToken, refreshToken };
};


export const signup = async ({ username, email, password }) => {

  const existing = await User.findOne({ email });
  if (existing) throw ApiError.conflict("Email is already registered");

  
  const user = await User.create({ username, email, password });

 
  return {
    id: user._id,
    username: user.username,
    email: user.email,
  };
};


export const login = async ({ email, password }) => {
  
  const user = await User.findOne({ email }).select("+password +refreshTokenHash");
  
  
  if (!user) throw ApiError.unauthorized("Invalid email or password");

 
  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw ApiError.unauthorized("Invalid email or password");

  
  const { accessToken, refreshToken } = generateTokens(user._id);

  
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();

  return {
    accessToken,
    refreshToken,
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
  };
};


export const refresh = async (incomingRefreshToken) => {
  if (!incomingRefreshToken) throw ApiError.unauthorized("No refresh token");


  let decoded;
  try {
    decoded = jwt.verify(incomingRefreshToken, process.env.JWT_REFRESH_SECRET);
  } catch {
    throw ApiError.unauthorized("Invalid or expired refresh token");
  }

  
  const user = await User.findById(decoded.id).select("+refreshTokenHash");
  if (!user) throw ApiError.unauthorized("User not found");

  
  const incomingHash = hashToken(incomingRefreshToken);
  if (incomingHash !== user.refreshTokenHash) {
   
    user.refreshTokenHash = null;
    await user.save();
    throw ApiError.unauthorized("Refresh token reuse detected. Please login again.");
  }

 
  const { accessToken, refreshToken: newRefreshToken } = generateTokens(user._id);

  
  user.refreshTokenHash = hashToken(newRefreshToken);
  await user.save();

  return { accessToken, refreshToken: newRefreshToken };
};


export const getMe = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound("User not found");

  return {
    id: user._id,
    username: user.username,
    email: user.email,
    isVerified: user.isVerified,
    createdAt: user.createdAt,
  };
};