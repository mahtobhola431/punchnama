import { Response } from 'express';
import { Suggestion } from '../models/Suggestion';
import { ProjectMember } from '../models/ProjectMember';
import { Project } from '../models/Project';
import { Notification } from '../models/Notification';
import { sendSuccess, sendError, sendPaginated } from '../utils/response';
import { AuthRequest } from '../types';
import { Server as SocketServer } from 'socket.io';

function getIO(req: AuthRequest): SocketServer | undefined {
  return (req.app as unknown as { io?: SocketServer }).io;
}

export async function createSuggestion(req: AuthRequest, res: Response): Promise<void> {
  const project = await Project.findById(req.params.projectId);
  if (!project) { sendError(res, 'Project not found', 404); return; }

  const isMember = await ProjectMember.exists({ project: project._id, user: req.user!.userId, status: 'ACTIVE' });
  if (!isMember) { sendError(res, 'Access denied', 403); return; }

  const suggestion = await Suggestion.create({
    project: project._id,
    author: req.user!.userId,
    content: req.body.content,
  });

  await suggestion.populate('author', 'username avatar');

  await Notification.create({
    recipient: project.owner,
    type: 'SUGGESTION_ADDED',
    title: 'New Suggestion',
    message: `A new suggestion has been added to "${project.title}"`,
    refId: suggestion._id,
    refModel: 'Suggestion',
  });

  getIO(req)?.to(`project:${project._id}`).emit('suggestion:new', suggestion);
  sendSuccess(res, suggestion, 'Suggestion submitted', 201);
}

export async function getSuggestions(req: AuthRequest, res: Response): Promise<void> {
  const project = await Project.findById(req.params.projectId);
  if (!project) { sendError(res, 'Project not found', 404); return; }

  if (req.user!.role !== 'ADMIN') {
    const isMember = await ProjectMember.exists({ project: project._id, user: req.user!.userId, status: 'ACTIVE' });
    if (!isMember) { sendError(res, 'Access denied', 403); return; }
  }

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Number(req.query.limit) || 20);
  const skip = (page - 1) * limit;
  const filter: Record<string, unknown> = { project: project._id };
  if (req.query.status) filter.status = req.query.status;

  const [suggestions, total] = await Promise.all([
    Suggestion.find(filter)
      .populate('author', 'username avatar')
      .populate('comments.author', 'username avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Suggestion.countDocuments(filter),
  ]);
  sendPaginated(res, suggestions, total, page, limit);
}

export async function reviewSuggestion(req: AuthRequest, res: Response): Promise<void> {
  const { status } = req.body;
  const project = await Project.findOne({ _id: req.params.projectId, owner: req.user!.userId });
  if (!project) { sendError(res, 'Project not found or unauthorized', 404); return; }

  const suggestion = await Suggestion.findOneAndUpdate(
    { _id: req.params.suggestionId, project: project._id },
    { status, reviewedBy: req.user!.userId, reviewedAt: new Date() },
    { new: true }
  ).populate('author', 'username avatar');

  if (!suggestion) { sendError(res, 'Suggestion not found', 404); return; }

  await Notification.create({
    recipient: suggestion.author,
    type: status === 'APPROVED' ? 'SUGGESTION_APPROVED' : 'SUGGESTION_REJECTED',
    title: `Suggestion ${status.toLowerCase()}`,
    message: `Your suggestion on "${project.title}" was ${status.toLowerCase()}`,
    refId: suggestion._id,
    refModel: 'Suggestion',
  });

  getIO(req)?.to(`project:${project._id}`).emit('suggestion:updated', suggestion);
  sendSuccess(res, suggestion);
}

export async function addComment(req: AuthRequest, res: Response): Promise<void> {
  const project = await Project.findById(req.params.projectId);
  if (!project) { sendError(res, 'Project not found', 404); return; }

  const isMember = await ProjectMember.exists({ project: project._id, user: req.user!.userId, status: 'ACTIVE' });
  if (!isMember) { sendError(res, 'Access denied', 403); return; }

  const suggestion = await Suggestion.findOneAndUpdate(
    { _id: req.params.suggestionId, project: project._id },
    { $push: { comments: { author: req.user!.userId, text: req.body.text } } },
    { new: true }
  ).populate('comments.author', 'username avatar');

  if (!suggestion) { sendError(res, 'Suggestion not found', 404); return; }

  const newComment = suggestion.comments[suggestion.comments.length - 1];
  getIO(req)?.to(`project:${project._id}`).emit('suggestion:comment', { suggestionId: suggestion._id, comment: newComment });
  sendSuccess(res, newComment, 'Comment added', 201);
}
