import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma.js';
import { requireAuth } from '../middlewares/auth.js';
import { createNotification } from '../services/notificationService.js';

const router = Router();

// Get all conversations for current user
router.get('/conversations', requireAuth, async (req: Request, res: Response) => {
  try {
    const currentUserId = req.user!.id;

    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [
          { user1Id: currentUserId },
          { user2Id: currentUserId },
        ],
      },
      include: {
        user1: { select: { id: true, profile: true } },
        user2: { select: { id: true, profile: true } },
        exchangeRequest: { select: { id: true, offeredSkillName: true, requestedSkillName: true, status: true } },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    const enriched = conversations.map(c => {
      const partner = c.user1Id === currentUserId ? c.user2 : c.user1;
      const lastMessage = c.messages[0] || null;

      return {
        id: c.id,
        exchangeRequestId: c.exchangeRequestId,
        exchangeDetails: c.exchangeRequest,
        partner: {
          id: partner.id,
          fullName: partner.profile?.fullName || 'Community Member',
          username: partner.profile?.username,
          avatarUrl: partner.profile?.avatarUrl,
        },
        lastMessage: lastMessage ? {
          id: lastMessage.id,
          content: lastMessage.content,
          senderId: lastMessage.senderId,
          createdAt: lastMessage.createdAt,
          isRead: lastMessage.isRead,
        } : null,
        updatedAt: c.updatedAt,
      };
    });

    res.json({ conversations: enriched });
  } catch (error) {
    console.error('Fetch conversations error:', error);
    res.status(500).json({ error: 'Failed to fetch conversations' });
  }
});

// Get messages for a specific conversation
router.get('/:conversationId', requireAuth, async (req: Request, res: Response) => {
  try {
    const { conversationId } = req.params;
    const currentUserId = req.user!.id;

    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        user1: { select: { id: true, profile: true } },
        user2: { select: { id: true, profile: true } },
        exchangeRequest: { select: { id: true, offeredSkillName: true, requestedSkillName: true, status: true } },
      },
    });

    if (!conversation || (conversation.user1Id !== currentUserId && conversation.user2Id !== currentUserId)) {
      res.status(404).json({ error: 'Conversation not found or unauthorized' });
      return;
    }

    // Mark unread messages sent to current user as read
    await prisma.message.updateMany({
      where: {
        conversationId,
        receiverId: currentUserId,
        isRead: false,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    const messages = await prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
    });

    const partner = conversation.user1Id === currentUserId ? conversation.user2 : conversation.user1;

    res.json({
      conversation: {
        id: conversation.id,
        exchangeRequestId: conversation.exchangeRequestId,
        exchangeDetails: conversation.exchangeRequest,
        partner: {
          id: partner.id,
          fullName: partner.profile?.fullName,
          username: partner.profile?.username,
          avatarUrl: partner.profile?.avatarUrl,
        },
      },
      messages: messages.map(m => ({
        id: m.id,
        conversationId: m.conversationId,
        senderId: m.senderId,
        receiverId: m.receiverId,
        content: m.content,
        isRead: m.isRead,
        readAt: m.readAt,
        createdAt: m.createdAt,
        isMine: m.senderId === currentUserId,
      })),
    });
  } catch (error) {
    console.error('Fetch messages error:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Send a message
const sendMessageSchema = z.object({
  content: z.string().min(1, 'Message cannot be empty').max(3000),
});

router.post('/:conversationId', requireAuth, async (req: Request, res: Response) => {
  try {
    const { conversationId } = req.params;
    const validated = sendMessageSchema.parse(req.body);
    const currentUserId = req.user!.id;

    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        user1: { include: { profile: true } },
        user2: { include: { profile: true } },
      },
    });

    if (!conversation || (conversation.user1Id !== currentUserId && conversation.user2Id !== currentUserId)) {
      res.status(404).json({ error: 'Conversation not found or unauthorized' });
      return;
    }

    const receiverId = conversation.user1Id === currentUserId ? conversation.user2Id : conversation.user1Id;
    const sender = conversation.user1Id === currentUserId ? conversation.user1 : conversation.user2;

    // Check if receiver has blocked or is blocked by sender
    const isBlocked = await prisma.blockedUser.findFirst({
      where: {
        OR: [
          { blockerId: currentUserId, blockedId: receiverId },
          { blockerId: receiverId, blockedId: currentUserId },
        ],
      },
    });

    if (isBlocked) {
      res.status(403).json({ error: 'Cannot send message to this user.' });
      return;
    }

    const [message] = await prisma.$transaction([
      prisma.message.create({
        data: {
          conversationId,
          senderId: currentUserId,
          receiverId,
          content: validated.content.trim(),
        },
      }),
      prisma.conversation.update({
        where: { id: conversationId },
        data: {
          lastMessageAt: new Date(),
          updatedAt: new Date(),
        },
      }),
    ]);

    // Send notification to receiver
    await createNotification({
      userId: receiverId,
      type: 'MESSAGE_RECEIVED',
      title: 'New Message',
      message: `${sender.profile?.fullName || 'Your partner'}: ${validated.content.slice(0, 80)}${validated.content.length > 80 ? '...' : ''}`,
      link: `/messages?c=${conversationId}`,
      metadata: { conversationId, messageId: message.id },
    });

    res.status(201).json({
      message: 'Message sent successfully',
      data: {
        id: message.id,
        conversationId: message.conversationId,
        senderId: message.senderId,
        receiverId: message.receiverId,
        content: message.content,
        isRead: message.isRead,
        createdAt: message.createdAt,
        isMine: true,
      },
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json({ error: error.errors[0]?.message || 'Validation error' });
      return;
    }
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

export default router;
