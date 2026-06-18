import { Response } from 'express';
import { Notification } from '../models/Notification';
import { sendSuccess } from '../utils/response';
import { AuthRequest } from '../types';

export async function getNotifications(req: AuthRequest, res: Response): Promise<void> {
  const notifications = await Notification.find({ recipient: req.user!.userId })
    .sort({ createdAt: -1 })
    .limit(50);
  sendSuccess(res, notifications);
}

export async function markRead(req: AuthRequest, res: Response): Promise<void> {
  await Notification.updateMany({ recipient: req.user!.userId, isRead: false }, { isRead: true });
  sendSuccess(res, null, 'All notifications marked as read');
}
