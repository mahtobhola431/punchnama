import { Request, Response } from 'express';
import { User } from '../models/User';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { sendSuccess, sendError } from '../utils/response';
import { AuthRequest } from '../types';

export async function register(req: Request, res: Response): Promise<void> {
  const { username, email, password, role } = req.body;
  const exists = await User.findOne({ $or: [{ email }, { username }] });
  if (exists) {
    sendError(res, 'Email or username already taken', 409);
    return;
  }
  const user = await User.create({ username, email, password, role });
  const payload = { userId: user._id.toString(), role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });
  sendSuccess(res, { accessToken, refreshToken, user: { id: user._id, username: user.username, email: user.email, role: user.role } }, 'Registered successfully', 201);
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password +refreshToken');
  if (!user || !(await user.comparePassword(password))) {
    sendError(res, 'Invalid credentials', 401);
    return;
  }
  if (!user.isActive) {
    sendError(res, 'Account deactivated', 403);
    return;
  }
  const payload = { userId: user._id.toString(), role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });
  sendSuccess(res, { accessToken, refreshToken, user: { id: user._id, username: user.username, email: user.email, role: user.role } });
}

export async function refresh(req: Request, res: Response): Promise<void> {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    sendError(res, 'Refresh token required', 400);
    return;
  }
  try {
    const payload = verifyRefreshToken(refreshToken);
    const user = await User.findById(payload.userId).select('+refreshToken');
    if (!user || user.refreshToken !== refreshToken) {
      sendError(res, 'Invalid refresh token', 401);
      return;
    }
    const newPayload = { userId: user._id.toString(), role: user.role };
    const accessToken = signAccessToken(newPayload);
    const newRefresh = signRefreshToken(newPayload);
    user.refreshToken = newRefresh;
    await user.save({ validateBeforeSave: false });
    sendSuccess(res, { accessToken, refreshToken: newRefresh });
  } catch {
    sendError(res, 'Invalid refresh token', 401);
  }
}

export async function logout(req: AuthRequest, res: Response): Promise<void> {
  await User.findByIdAndUpdate(req.user!.userId, { $unset: { refreshToken: 1 } });
  sendSuccess(res, null, 'Logged out');
}

export async function getMe(req: AuthRequest, res: Response): Promise<void> {
  const user = await User.findById(req.user!.userId);
  if (!user) {
    sendError(res, 'User not found', 404);
    return;
  }
  sendSuccess(res, { id: user._id, username: user.username, email: user.email, role: user.role, avatar: user.avatar, bio: user.bio });
}

export async function updateMe(req: AuthRequest, res: Response): Promise<void> {
  const { username, bio } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user!.userId,
    { ...(username && { username }), ...(bio !== undefined && { bio }) },
    { new: true, runValidators: true }
  );
  if (!user) {
    sendError(res, 'User not found', 404);
    return;
  }
  sendSuccess(res, { id: user._id, username: user.username, email: user.email, role: user.role, avatar: user.avatar, bio: user.bio });
}
