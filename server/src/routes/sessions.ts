import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma.js';
import { requireAuth } from '../middlewares/auth.js';
import { createNotification } from '../services/notificationService.js';

const router = Router();

const createSessionSchema = z.object({
  exchangeRequestId: z.string().min(1, 'Exchange request ID is required'),
  skillName: z.string().min(1, 'Skill name is required'),
  title: z.string().min(2, 'Title must be at least 2 characters').max(100),
  description: z.string().max(500).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be formatted as YYYY-MM-DD'),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Start time must be formatted as HH:MM'),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, 'End time must be formatted as HH:MM'),
  meetingMethod: z.enum(['ONLINE', 'IN_PERSON']).default('ONLINE'),
  meetingLocation: z.string().max(300).optional(),
});

// Propose a learning session
router.post('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const validated = createSessionSchema.parse(req.body);
    const currentUserId = req.user!.id;

    // Validate exchange request exists and is ACCEPTED
    const exchange = await prisma.exchangeRequest.findUnique({
      where: { id: validated.exchangeRequestId },
      include: {
        sender: { include: { profile: true } },
        receiver: { include: { profile: true } },
      },
    });

    if (!exchange || (exchange.senderId !== currentUserId && exchange.receiverId !== currentUserId)) {
      res.status(404).json({ error: 'Valid accepted skill exchange required to schedule sessions.' });
      return;
    }

    if (exchange.status !== 'ACCEPTED') {
      res.status(400).json({ error: 'Sessions can only be scheduled for accepted active exchanges.' });
      return;
    }

    const partnerId = exchange.senderId === currentUserId ? exchange.receiverId : exchange.senderId;
    const partner = exchange.senderId === currentUserId ? exchange.receiver : exchange.sender;
    const currentUserName = exchange.senderId === currentUserId ? exchange.sender.profile?.fullName : exchange.receiver.profile?.fullName;

    // Validate time sequence
    if (validated.startTime >= validated.endTime) {
      res.status(400).json({ error: 'Start time must be earlier than end time.' });
      return;
    }

    // Check for scheduling conflicts on the same date for either participant
    const existingConflicts = await prisma.learningSession.findFirst({
      where: {
        date: validated.date,
        status: { in: ['PROPOSED', 'CONFIRMED'] },
        OR: [
          { creatorId: currentUserId },
          { partnerId: currentUserId },
          { creatorId: partnerId },
          { partnerId: partnerId },
        ],
        AND: [
          { startTime: { lt: validated.endTime } },
          { endTime: { gt: validated.startTime } },
        ],
      },
    });

    if (existingConflicts) {
      res.status(400).json({
        error: `A scheduling conflict was detected on ${validated.date} between ${existingConflicts.startTime} and ${existingConflicts.endTime}. Please pick another time slot.`,
      });
      return;
    }

    const session = await prisma.learningSession.create({
      data: {
        exchangeRequestId: exchange.id,
        creatorId: currentUserId,
        partnerId,
        skillName: validated.skillName.trim(),
        title: validated.title.trim(),
        description: validated.description?.trim() || null,
        date: validated.date,
        startTime: validated.startTime,
        endTime: validated.endTime,
        meetingMethod: validated.meetingMethod,
        meetingLocation: validated.meetingLocation?.trim() || null,
        status: 'PROPOSED',
      },
      include: {
        creator: { select: { id: true, profile: true } },
        partner: { select: { id: true, profile: true } },
      },
    });

    // Notify partner
    await createNotification({
      userId: partnerId,
      type: 'SESSION_PROPOSED',
      title: 'New Learning Session Proposed',
      message: `${currentUserName || 'Your partner'} proposed a session "${validated.title}" on ${validated.date} from ${validated.startTime} to ${validated.endTime}.`,
      link: '/sessions',
      metadata: { sessionId: session.id },
    });

    res.status(201).json({
      message: 'Learning session proposed successfully!',
      session,
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json({ error: error.errors[0]?.message || 'Validation error' });
      return;
    }
    console.error('Create session error:', error);
    res.status(500).json({ error: 'Failed to schedule learning session' });
  }
});

// Get all sessions for current user (upcoming & past)
router.get('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const currentUserId = req.user!.id;

    const sessions = await prisma.learningSession.findMany({
      where: {
        OR: [
          { creatorId: currentUserId },
          { partnerId: currentUserId },
        ],
      },
      include: {
        creator: { select: { id: true, profile: true } },
        partner: { select: { id: true, profile: true } },
        exchangeRequest: { select: { id: true, offeredSkillName: true, requestedSkillName: true } },
      },
      orderBy: [
        { date: 'asc' },
        { startTime: 'asc' },
      ],
    });

    const enriched = sessions.map(s => {
      const isCreator = s.creatorId === currentUserId;
      const otherUser = isCreator ? s.partner : s.creator;
      return {
        id: s.id,
        exchangeRequestId: s.exchangeRequestId,
        skillName: s.skillName,
        title: s.title,
        description: s.description,
        date: s.date,
        startTime: s.startTime,
        endTime: s.endTime,
        meetingMethod: s.meetingMethod,
        meetingLocation: s.meetingLocation,
        status: s.status,
        isCreator,
        partner: {
          id: otherUser.id,
          fullName: otherUser.profile?.fullName || 'Partner',
          username: otherUser.profile?.username,
          avatarUrl: otherUser.profile?.avatarUrl,
        },
        createdAt: s.createdAt,
      };
    });

    res.json({ sessions: enriched });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
});

// Confirm / Accept proposed session
router.post('/:id/accept', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const session = await prisma.learningSession.findUnique({
      where: { id },
      include: {
        creator: { include: { profile: true } },
        partner: { include: { profile: true } },
      },
    });

    if (!session || (session.partnerId !== req.user!.id && session.creatorId !== req.user!.id)) {
      res.status(404).json({ error: 'Session not found or unauthorized' });
      return;
    }

    if (session.status !== 'PROPOSED') {
      res.status(400).json({ error: `Cannot accept session with status ${session.status}` });
      return;
    }

    const updated = await prisma.learningSession.update({
      where: { id },
      data: { status: 'CONFIRMED' },
    });

    const otherUserId = req.user!.id === session.creatorId ? session.partnerId : session.creatorId;
    const responderName = req.user!.id === session.creatorId ? session.creator.profile?.fullName : session.partner.profile?.fullName;

    await createNotification({
      userId: otherUserId,
      type: 'SESSION_CONFIRMED',
      title: 'Session Confirmed!',
      message: `${responderName || 'Your partner'} confirmed the session "${session.title}" on ${session.date}.`,
      link: '/sessions',
      metadata: { sessionId: session.id },
    });

    res.json({ message: 'Session confirmed successfully!', session: updated });
  } catch (error) {
    res.status(500).json({ error: 'Failed to confirm session' });
  }
});

// Decline proposed session
router.post('/:id/decline', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const session = await prisma.learningSession.findUnique({
      where: { id },
      include: {
        creator: { include: { profile: true } },
        partner: { include: { profile: true } },
      },
    });

    if (!session || (session.partnerId !== req.user!.id && session.creatorId !== req.user!.id)) {
      res.status(404).json({ error: 'Session not found or unauthorized' });
      return;
    }

    const updated = await prisma.learningSession.update({
      where: { id },
      data: { status: 'DECLINED' },
    });

    const otherUserId = req.user!.id === session.creatorId ? session.partnerId : session.creatorId;
    await createNotification({
      userId: otherUserId,
      type: 'SESSION_DECLINED',
      title: 'Session Declined',
      message: `The proposed session "${session.title}" on ${session.date} was declined. You can propose a different time.`,
      link: '/sessions',
      metadata: { sessionId: session.id },
    });

    res.json({ message: 'Session declined.', session: updated });
  } catch (error) {
    res.status(500).json({ error: 'Failed to decline session' });
  }
});

// Cancel session
router.post('/:id/cancel', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const session = await prisma.learningSession.findUnique({
      where: { id },
      include: {
        creator: { include: { profile: true } },
        partner: { include: { profile: true } },
      },
    });

    if (!session || (session.partnerId !== req.user!.id && session.creatorId !== req.user!.id)) {
      res.status(404).json({ error: 'Session not found or unauthorized' });
      return;
    }

    const updated = await prisma.learningSession.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });

    const otherUserId = req.user!.id === session.creatorId ? session.partnerId : session.creatorId;
    await createNotification({
      userId: otherUserId,
      type: 'SESSION_CANCELLED',
      title: 'Session Cancelled',
      message: `The session "${session.title}" scheduled for ${session.date} has been cancelled.`,
      link: '/sessions',
      metadata: { sessionId: session.id },
    });

    res.json({ message: 'Session cancelled.', session: updated });
  } catch (error) {
    res.status(500).json({ error: 'Failed to cancel session' });
  }
});

// Mark session as completed
router.post('/:id/complete', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const session = await prisma.learningSession.findUnique({
      where: { id },
      include: {
        creator: { include: { profile: true } },
        partner: { include: { profile: true } },
      },
    });

    if (!session || (session.partnerId !== req.user!.id && session.creatorId !== req.user!.id)) {
      res.status(404).json({ error: 'Session not found or unauthorized' });
      return;
    }

    const updated = await prisma.learningSession.update({
      where: { id },
      data: { status: 'COMPLETED' },
    });

    res.json({ message: 'Session marked as completed.', session: updated });
  } catch (error) {
    res.status(500).json({ error: 'Failed to complete session' });
  }
});

export default router;
