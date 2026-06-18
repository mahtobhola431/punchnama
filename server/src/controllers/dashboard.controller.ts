import { Response } from 'express';
import { Project } from '../models/Project';
import { ProjectMember } from '../models/ProjectMember';
import { Suggestion } from '../models/Suggestion';
import { Script } from '../models/Script';
import { Payment } from '../models/Payment';
import { User } from '../models/User';
import { sendSuccess } from '../utils/response';
import { AuthRequest } from '../types';

export async function influencerDashboard(req: AuthRequest, res: Response): Promise<void> {
  const userId = req.user!.userId;
  const [activeProjects, recentSuggestions, purchasedScripts] = await Promise.all([
    Project.find({ owner: userId, status: { $in: ['OPEN', 'IN_PROGRESS'] } }).limit(5).sort({ updatedAt: -1 }),
    Suggestion.find({ project: { $in: await Project.find({ owner: userId }).select('_id') } })
      .populate('author', 'username avatar')
      .populate('project', 'title')
      .sort({ createdAt: -1 })
      .limit(10),
    Script.find({ buyers: userId }).select('-contentKey').populate('seller', 'username'),
  ]);
  sendSuccess(res, { activeProjects, recentSuggestions, purchasedScripts });
}

export async function writerDashboard(req: AuthRequest, res: Response): Promise<void> {
  const userId = req.user!.userId;
  const memberships = await ProjectMember.find({ user: userId, status: 'ACTIVE' }).select('project');
  const projectIds = memberships.map((m) => m.project);

  const [assignedProjects, mySubmissions, myScripts, earnings] = await Promise.all([
    Project.find({ _id: { $in: projectIds } }).limit(5).sort({ updatedAt: -1 }),
    Suggestion.find({ author: userId }).populate('project', 'title').sort({ createdAt: -1 }).limit(10),
    Script.find({ seller: userId }).select('-contentKey').sort({ createdAt: -1 }),
    Payment.aggregate([
      { $match: { seller: userId, status: 'PAID' } },
      { $group: { _id: null, total: { $sum: '$sellerPayout' }, count: { $sum: 1 } } },
    ]),
  ]);

  sendSuccess(res, {
    assignedProjects,
    mySubmissions,
    myScripts,
    earnings: earnings[0] ?? { total: 0, count: 0 },
  });
}

export async function adminDashboard(_req: AuthRequest, res: Response): Promise<void> {
  const [userStats, projectStats, flaggedContent, revenueStats] = await Promise.all([
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    Project.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Promise.all([
      Project.find({ isFlagged: true }).populate('owner', 'username').limit(20),
      Suggestion.find({ isFlagged: true }).populate('author', 'username').populate('project', 'title').limit(20),
      Script.find({ isFlagged: true }).populate('seller', 'username').limit(20),
    ]),
    Payment.aggregate([
      { $match: { status: 'PAID' } },
      { $group: { _id: null, totalRevenue: { $sum: '$amount' }, platformEarnings: { $sum: '$platformFee' }, transactions: { $sum: 1 } } },
    ]),
  ]);

  sendSuccess(res, {
    userStats,
    projectStats,
    flaggedProjects: flaggedContent[0],
    flaggedSuggestions: flaggedContent[1],
    flaggedScripts: flaggedContent[2],
    revenue: revenueStats[0] ?? { totalRevenue: 0, platformEarnings: 0, transactions: 0 },
  });
}

export async function adminUsers(req: AuthRequest, res: Response): Promise<void> {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Number(req.query.limit) || 20);
  const users = await User.find().select('-password -refreshToken').skip((page - 1) * limit).limit(limit).sort({ createdAt: -1 });
  const total = await User.countDocuments();
  sendSuccess(res, { users, total, page, limit });
}

export async function toggleUserActive(req: AuthRequest, res: Response): Promise<void> {
  const user = await User.findById(req.params.userId);
  if (!user) { return; }
  user.isActive = !user.isActive;
  await user.save();
  sendSuccess(res, { isActive: user.isActive }, `User ${user.isActive ? 'activated' : 'deactivated'}`);
}

export async function flagContent(req: AuthRequest, res: Response): Promise<void> {
  const { model, id } = req.params;
  const modelMap: Record<string, typeof Project | typeof Suggestion | typeof Script> = { project: Project, suggestion: Suggestion, script: Script };
  const Model = modelMap[model];
  if (!Model) { return; }
  await (Model as typeof Project).findByIdAndUpdate(id, { isFlagged: true });
  sendSuccess(res, null, 'Content flagged');
}
