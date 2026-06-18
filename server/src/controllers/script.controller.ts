import { Response } from 'express';
import { Script } from '../models/Script';
import { Payment } from '../models/Payment';
import { Notification } from '../models/Notification';
import { sendSuccess, sendError, sendPaginated } from '../utils/response';
import { AuthRequest } from '../types';
import { razorpay, verifyPaymentSignature, calculateFees } from '../utils/razorpay';
import { getSignedUrl } from '../utils/s3';

export async function createScript(req: AuthRequest, res: Response): Promise<void> {
  const script = await Script.create({ ...req.body, seller: req.user!.userId });
  sendSuccess(res, script, 'Script listed', 201);
}

export async function getScripts(req: AuthRequest, res: Response): Promise<void> {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Number(req.query.limit) || 12);
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = { isPublished: true, isFlagged: false };
  if (req.query.category) filter.category = req.query.category;
  if (req.query.licenseType) filter.licenseType = req.query.licenseType;
  if (req.query.minPrice || req.query.maxPrice) {
    filter.price = {};
    if (req.query.minPrice) (filter.price as Record<string, number>).$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) (filter.price as Record<string, number>).$lte = Number(req.query.maxPrice);
  }

  const [scripts, total] = await Promise.all([
    Script.find(filter).select('-contentKey').populate('seller', 'username avatar').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Script.countDocuments(filter),
  ]);
  sendPaginated(res, scripts, total, page, limit);
}

export async function getScript(req: AuthRequest, res: Response): Promise<void> {
  const script = await Script.findOne({ _id: req.params.id, isPublished: true }).populate('seller', 'username avatar bio');
  if (!script) { sendError(res, 'Script not found', 404); return; }

  // seller is populated so access ._id, not .toString() which gives [object Object]
  const sellerIdStr = (script.seller as unknown as { _id: { toString(): string } })._id?.toString() ?? script.seller.toString();
  const hasBought = req.user && (sellerIdStr === req.user.userId || script.buyers.some((b) => b.toString() === req.user!.userId));

  if (hasBought) {
    const fullScript = await Script.findById(script._id).select('+contentKey');
    let contentUrl: string | null = null;
    try {
      contentUrl = await getSignedUrl(fullScript!.contentKey);
    } catch {
      // S3 not configured or key missing — buyer still sees purchase confirmed
    }
    sendSuccess(res, { ...script.toObject(), contentUrl });
  } else {
    const { contentKey: _, buyers: __, ...publicData } = script.toObject() as Record<string, unknown>;
    void _; void __;
    sendSuccess(res, publicData);
  }
}

export async function getMyScripts(req: AuthRequest, res: Response): Promise<void> {
  const scripts = await Script.find({ seller: req.user!.userId }).sort({ createdAt: -1 });
  sendSuccess(res, scripts);
}

export async function updateScript(req: AuthRequest, res: Response): Promise<void> {
  const script = await Script.findOneAndUpdate(
    { _id: req.params.id, seller: req.user!.userId },
    req.body,
    { new: true, runValidators: true }
  );
  if (!script) { sendError(res, 'Script not found or unauthorized', 404); return; }
  sendSuccess(res, script);
}

export async function createOrder(req: AuthRequest, res: Response): Promise<void> {
  const script = await Script.findOne({ _id: req.params.id, isPublished: true });
  if (!script) { sendError(res, 'Script not found', 404); return; }
  if (script.seller.toString() === req.user!.userId) { sendError(res, 'Cannot buy your own script', 400); return; }
  if (script.buyers.some((b) => b.toString() === req.user!.userId)) { sendError(res, 'Already purchased', 409); return; }
  if (script.licenseType === 'EXCLUSIVE' && script.buyers.length > 0) { sendError(res, 'Script already sold exclusively', 410); return; }

  const { platformFee, sellerPayout } = calculateFees(script.price);
  // Razorpay receipt must be ≤40 chars
  const receipt = `pa_${script._id.toString().slice(-8)}_${Date.now().toString().slice(-8)}`;
  const order = await razorpay.orders.create({
    amount: script.price * 100,
    currency: 'INR',
    receipt,
  });

  await Payment.create({
    buyer: req.user!.userId,
    seller: script.seller,
    script: script._id,
    amount: script.price,
    platformFee,
    sellerPayout,
    razorpayOrderId: order.id,
  });

  sendSuccess(res, { orderId: order.id, amount: order.amount, currency: order.currency, razorpayKeyId: process.env.RAZORPAY_KEY_ID });
}

export async function verifyOrder(req: AuthRequest, res: Response): Promise<void> {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

  if (!verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature)) {
    sendError(res, 'Invalid payment signature', 400);
    return;
  }

  const payment = await Payment.findOneAndUpdate(
    { razorpayOrderId, buyer: req.user!.userId, status: 'CREATED' },
    { status: 'PAID', razorpayPaymentId, razorpaySignature },
    { new: true }
  );
  if (!payment) { sendError(res, 'Payment record not found', 404); return; }

  await Script.findByIdAndUpdate(payment.script, { $addToSet: { buyers: req.user!.userId } });

  await Notification.create({
    recipient: payment.seller,
    type: 'SCRIPT_PURCHASED',
    title: 'Script Sold',
    message: 'Your script was purchased',
    refId: payment.script,
    refModel: 'Script',
  });

  sendSuccess(res, null, 'Payment verified, script unlocked');
}
