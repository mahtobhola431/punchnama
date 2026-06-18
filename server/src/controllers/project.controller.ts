import { Response } from 'express';
import { Project } from '../models/Project';
import { ProjectMember } from '../models/ProjectMember';
import { NDA } from '../models/NDA';
import { User } from '../models/User';
import { Notification } from '../models/Notification';
import { sendSuccess, sendError, sendPaginated } from '../utils/response';
import { AuthRequest } from '../types';

export async function createProject(req: AuthRequest, res: Response): Promise<void> {
  const project = await Project.create({ ...req.body, owner: req.user!.userId });
  await ProjectMember.create({ project: project._id, user: req.user!.userId, role: 'OWNER', status: 'ACTIVE', joinedAt: new Date() });
  sendSuccess(res, project, 'Project created', 201);
}

export async function getProjects(req: AuthRequest, res: Response): Promise<void> {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Number(req.query.limit) || 10);
  const skip = (page - 1) * limit;

  let filter: Record<string, unknown> = {};
  if (req.user!.role === 'INFLUENCER') {
    filter.owner = req.user!.userId;
  } else if (req.user!.role === 'WRITER') {
    const memberships = await ProjectMember.find({ user: req.user!.userId, status: 'ACTIVE' }).select('project');
    filter._id = { $in: memberships.map((m) => m.project) };
  }

  const [projects, total] = await Promise.all([
    Project.find(filter).populate('owner', 'username avatar').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Project.countDocuments(filter),
  ]);
  sendPaginated(res, projects, total, page, limit);
}

export async function getProject(req: AuthRequest, res: Response): Promise<void> {
  const project = await Project.findById(req.params.id).populate('owner', 'username avatar');
  if (!project) { sendError(res, 'Project not found', 404); return; }

  if (req.user!.role !== 'ADMIN') {
    const isMember = await ProjectMember.exists({ project: project._id, user: req.user!.userId, status: 'ACTIVE' });
    if (!isMember) { sendError(res, 'Access denied', 403); return; }
  }

  const members = await ProjectMember.find({ project: project._id }).populate('user', 'username avatar role');
  sendSuccess(res, { project, members });
}

export async function updateProject(req: AuthRequest, res: Response): Promise<void> {
  const project = await Project.findOneAndUpdate(
    { _id: req.params.id, owner: req.user!.userId },
    req.body,
    { new: true, runValidators: true }
  );
  if (!project) { sendError(res, 'Project not found or unauthorized', 404); return; }
  sendSuccess(res, project);
}

export async function inviteWriter(req: AuthRequest, res: Response): Promise<void> {
  const { emailOrUsername } = req.body;
  const project = await Project.findOne({ _id: req.params.id, owner: req.user!.userId });
  if (!project) { sendError(res, 'Project not found or unauthorized', 404); return; }

  const writer = await User.findOne({
    $or: [{ email: emailOrUsername }, { username: emailOrUsername }],
    role: 'WRITER',
    isActive: true,
  });
  if (!writer) { sendError(res, 'Writer not found', 404); return; }

  const existing = await ProjectMember.findOne({ project: project._id, user: writer._id });
  if (existing) { sendError(res, 'Writer already invited or a member', 409); return; }

  await ProjectMember.create({ project: project._id, user: writer._id, role: 'WRITER' });
  await Notification.create({
    recipient: writer._id,
    type: project.confidentiality === 'PRIVATE' ? 'NDA_REQUIRED' : 'PROJECT_INVITE',
    title: 'Project Invitation',
    message: `You have been invited to join "${project.title}"`,
    refId: project._id,
    refModel: 'Project',
  });
  sendSuccess(res, null, 'Writer invited');
}

export async function signNDA(req: AuthRequest, res: Response): Promise<void> {
  const project = await Project.findById(req.params.id);
  if (!project) { sendError(res, 'Project not found', 404); return; }

  const membership = await ProjectMember.findOne({ project: project._id, user: req.user!.userId });
  if (!membership) { sendError(res, 'Not invited to this project', 403); return; }

  const existing = await NDA.findOne({ user: req.user!.userId, project: project._id });
  if (existing) { sendError(res, 'NDA already signed', 409); return; }

  await NDA.create({
    user: req.user!.userId,
    project: project._id,
    ipAddress: req.ip || req.socket.remoteAddress || 'unknown',
    userAgent: req.headers['user-agent'] || 'unknown',
  });

  membership.status = 'ACTIVE';
  membership.joinedAt = new Date();
  await membership.save();

  sendSuccess(res, null, 'NDA accepted, you can now access the project');
}
