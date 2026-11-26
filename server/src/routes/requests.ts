import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma.js';
import { requireAuth } from '../middlewares/auth.js';
import { createNotification } from '../services/notificationService.js';

const router = Router();

const createRequestSchema = z.object({
  receiverId: z.string().min(1, 'Receiver ID is required'),
  offeredSkillName: z.string().min(1, 'Offered skill is required'),
  requestedSkillName: z.string().min(1, 'Requested skill is required'),
  message: z.string().max(1000).optional(),
});

// Create exchange request
router.post('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const validated = createRequestSchema.parse(req.body);
    const senderId = req.user!.id;

    if (senderId === validated.receiverId) {
      res.status(400).json({ error: 'You cannot initiate a skill exchange with yourself.' });
      return;
    }

    // Check if blocked
    const isBlocked = await prisma.blockedUser.findFirst({
      where: {
        OR: [
          { blockerId: senderId, blockedId: validated.receiverId },
          { blockerId: validated.receiverId, blockedId: senderId },
        ],
      },
    });

    if (isBlocked) {
      res.status(403).json({ error: 'Cannot send an exchange request to this user.' });
      return;
    }

    // Check if receiver exists and is active
    const receiver = await prisma.user.findUnique({
      where: { id: validated.receiverId },
      include: { profile: true },
    });

    if (!receiver || !receiver.isActive || receiver.isSuspended) {
      res.status(404).json({ error: 'Selected user is not available.' });
      return;
    }

    // Check duplicate active/pending request
    const existing = await prisma.exchangeRequest.findFirst({
      where: {
        senderId,
        receiverId: validated.receiverId,
        status: { in: ['PENDING', 'ACCEPTED'] },
      },
    });

    if (existing) {
      res.status(400).json({ error: 'You already have an active or pending exchange request with this user.' });
      return;
    }

    const exchangeRequest = await prisma.exchangeRequest.create({
      data: {
        senderId,
        receiverId: validated.receiverId,
        offeredSkillName: validated.offeredSkillName.trim(),
        requestedSkillName: validated.requestedSkillName.trim(),
        message: validated.message?.trim() || null,
        status: 'PENDING',
      },
      include: {
        sender: { include: { profile: true } },
        receiver: { include: { profile: true } },
      },
    });

    // Notify receiver
    await createNotification({
      userId: validated.receiverId,
      type: 'REQUEST_RECEIVED',
      title: 'New Skill Exchange Request',
      message: `${exchangeRequest.sender.profile?.fullName || 'A member'} wants to learn ${validated.requestedSkillName} and offers ${validated.offeredSkillName}.`,
      link: '/requests',
      metadata: { requestId: exchangeRequest.id },
    });

    res.status(201).json({
      message: 'Exchange request sent successfully!',
      request: exchangeRequest,
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json({ error: error.errors[0]?.message || 'Validation error' });
      return;
    }
    console.error('Create request error:', error);
    res.status(500).json({ error: 'Failed to send exchange request' });
  }
});

// Incoming requests for current user
router.get('/incoming', requireAuth, async (req: Request, res: Response) => {
  try {
    const requests = await prisma.exchangeRequest.findMany({
      where: {
        receiverId: req.user!.id,
        status: 'PENDING',
      },
      include: {
        sender: {
          select: {
            id: true,
            email: false,
            profile: true,
            offeredSkills: { include: { category: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ requests });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch incoming requests' });
  }
});

// Sent requests by current user
router.get('/sent', requireAuth, async (req: Request, res: Response) => {
  try {
    const requests = await prisma.exchangeRequest.findMany({
      where: {
        senderId: req.user!.id,
      },
      include: {
        receiver: {
          select: {
            id: true,
            email: false,
            profile: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ requests });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sent requests' });
  }
});

// Active accepted exchanges
router.get('/active', requireAuth, async (req: Request, res: Response) => {
  try {
    const exchanges = await prisma.exchangeRequest.findMany({
      where: {
        status: 'ACCEPTED',
        OR: [
          { senderId: req.user!.id },
          { receiverId: req.user!.id },
        ],
      },
      include: {
        sender: { select: { id: true, profile: true } },
        receiver: { select: { id: true, profile: true } },
        sessions: {
          orderBy: { date: 'asc' },
        },
        conversation: { select: { id: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });

    res.json({ exchanges });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch active exchanges' });
  }
});

// Completed exchanges
router.get('/completed', requireAuth, async (req: Request, res: Response) => {
  try {
    const exchanges = await prisma.exchangeRequest.findMany({
      where: {
        status: 'COMPLETED',
        OR: [
          { senderId: req.user!.id },
          { receiverId: req.user!.id },
        ],
      },
      include: {
        sender: { select: { id: true, profile: true } },
        receiver: { select: { id: true, profile: true } },
        reviews: true,
      },
      orderBy: { completedAt: 'desc' },
    });

    res.json({ exchanges });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch completed exchanges' });
  }
});

// Get request details
router.get('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const request = await prisma.exchangeRequest.findUnique({
      where: { id },
      include: {
        sender: { select: { id: true, profile: true } },
        receiver: { select: { id: true, profile: true } },
        conversation: true,
        sessions: true,
        reviews: true,
      },
    });

    if (!request || (request.senderId !== req.user!.id && request.receiverId !== req.user!.id)) {
      res.status(404).json({ error: 'Exchange request not found or unauthorized' });
      return;
    }

    res.json({ request });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load request details' });
  }
});

// Accept request
router.post('/:id/accept', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const exchange = await prisma.exchangeRequest.findUnique({
      where: { id },
      include: {
        sender: { include: { profile: true } },
        receiver: { include: { profile: true } },
      },
    });

    if (!exchange || exchange.receiverId !== req.user!.id) {
      res.status(404).json({ error: 'Request not found or you are not authorized to accept it.' });
      return;
    }

    if (exchange.status !== 'PENDING') {
      res.status(400).json({ error: `Cannot accept a request with status ${exchange.status}.` });
      return;
    }

    const updated = await prisma.exchangeRequest.update({
      where: { id },
      data: { status: 'ACCEPTED' },
    });

    // Ensure conversation exists between the two users
    let user1Id = exchange.senderId;
    let user2Id = exchange.receiverId;
    if (user1Id > user2Id) {
      [user1Id, user2Id] = [user2Id, user1Id];
    }

    let conversation = await prisma.conversation.findFirst({
      where: { user1Id, user2Id },
    });

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          user1Id,
          user2Id,
          exchangeRequestId: exchange.id,
        },
      });
    }

    // Notify sender that request was accepted
    await createNotification({
      userId: exchange.senderId,
      type: 'REQUEST_ACCEPTED',
      title: 'Skill Exchange Accepted!',
      message: `${exchange.receiver.profile?.fullName || 'Your partner'} accepted your exchange request for ${exchange.offeredSkillName} & ${exchange.requestedSkillName}. You can now message and schedule sessions!`,
      link: '/messages',
      metadata: { requestId: exchange.id, conversationId: conversation.id },
    });

    res.json({
      message: 'Exchange request accepted! You can now message each other and schedule sessions.',
      request: updated,
      conversationId: conversation.id,
    });
  } catch (error) {
    console.error('Accept request error:', error);
    res.status(500).json({ error: 'Failed to accept request' });
  }
});

// Reject request
router.post('/:id/reject', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const exchange = await prisma.exchangeRequest.findUnique({
      where: { id },
      include: { receiver: { include: { profile: true } } },
    });

    if (!exchange || exchange.receiverId !== req.user!.id) {
      res.status(404).json({ error: 'Request not found or unauthorized' });
      return;
    }

    if (exchange.status !== 'PENDING') {
      res.status(400).json({ error: `Cannot reject request with status ${exchange.status}` });
      return;
    }

    const updated = await prisma.exchangeRequest.update({
      where: { id },
      data: { status: 'REJECTED' },
    });

    // Notify sender politely
    await createNotification({
      userId: exchange.senderId,
      type: 'REQUEST_REJECTED',
      title: 'Exchange Request Declined',
      message: `${exchange.receiver.profile?.fullName || 'The requested member'} was unable to accept your skill exchange request at this time.`,
      link: '/discover',
      metadata: { requestId: exchange.id },
    });

    res.json({ message: 'Request declined.', request: updated });
  } catch (error) {
    res.status(500).json({ error: 'Failed to decline request' });
  }
});

// Cancel request (by sender)
router.post('/:id/cancel', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const exchange = await prisma.exchangeRequest.findUnique({ where: { id } });

    if (!exchange || exchange.senderId !== req.user!.id) {
      res.status(404).json({ error: 'Request not found or unauthorized' });
      return;
    }

    if (exchange.status !== 'PENDING') {
      res.status(400).json({ error: 'Can only cancel pending requests' });
      return;
    }

    const updated = await prisma.exchangeRequest.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });

    res.json({ message: 'Request cancelled successfully', request: updated });
  } catch (error) {
    res.status(500).json({ error: 'Failed to cancel request' });
  }
});

// Complete exchange
router.post('/:id/complete', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const exchange = await prisma.exchangeRequest.findUnique({
      where: { id },
      include: {
        sender: { include: { profile: true } },
        receiver: { include: { profile: true } },
      },
    });

    if (!exchange || (exchange.senderId !== req.user!.id && exchange.receiverId !== req.user!.id)) {
      res.status(404).json({ error: 'Exchange not found or unauthorized' });
      return;
    }

    if (exchange.status !== 'ACCEPTED') {
      res.status(400).json({ error: 'Only accepted active exchanges can be completed.' });
      return;
    }

    const updated = await prisma.exchangeRequest.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
      },
    });

    // Increment completed exchanges count on both profiles
    await Promise.all([
      prisma.profile.update({
        where: { userId: exchange.senderId },
        data: { completedExchanges: { increment: 1 } },
      }),
      prisma.profile.update({
        where: { userId: exchange.receiverId },
        data: { completedExchanges: { increment: 1 } },
      }),
    ]);

    const otherUserId = req.user!.id === exchange.senderId ? exchange.receiverId : exchange.senderId;
    const currentUserName = req.user!.id === exchange.senderId ? exchange.sender.profile?.fullName : exchange.receiver.profile?.fullName;

    // Notify other participant
    await createNotification({
      userId: otherUserId,
      type: 'SYSTEM',
      title: 'Skill Exchange Completed!',
      message: `${currentUserName || 'Your partner'} marked your exchange as completed. Please take a moment to leave a review!`,
      link: '/requests',
      metadata: { requestId: exchange.id },
    });

    res.json({
      message: 'Exchange marked as completed! Both participants can now submit reviews.',
      request: updated,
    });
  } catch (error) {
    console.error('Complete exchange error:', error);
    res.status(500).json({ error: 'Failed to mark exchange as completed' });
  }
});

export default router;
