import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma.js';
import { requireAuth } from '../middlewares/auth.js';
import { createNotification } from '../services/notificationService.js';

const router = Router();

const createReviewSchema = z.object({
  exchangeRequestId: z.string().min(1, 'Exchange request ID is required'),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(5, 'Review comment must be at least 5 characters').max(1000),
});

// Submit a review for a completed exchange
router.post('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const validated = createReviewSchema.parse(req.body);
    const reviewerId = req.user!.id;

    const exchange = await prisma.exchangeRequest.findUnique({
      where: { id: validated.exchangeRequestId },
      include: {
        sender: { include: { profile: true } },
        receiver: { include: { profile: true } },
      },
    });

    if (!exchange || (exchange.senderId !== reviewerId && exchange.receiverId !== reviewerId)) {
      res.status(404).json({ error: 'Exchange request not found or you are not a participant.' });
      return;
    }

    if (exchange.status !== 'COMPLETED') {
      res.status(400).json({ error: 'You can only leave a review after the skill exchange is marked as completed.' });
      return;
    }

    const reviewedUserId = exchange.senderId === reviewerId ? exchange.receiverId : exchange.senderId;
    const reviewerName = exchange.senderId === reviewerId ? exchange.sender.profile?.fullName : exchange.receiver.profile?.fullName;

    // Check duplicate review
    const existing = await prisma.review.findUnique({
      where: {
        exchangeRequestId_reviewerId: {
          exchangeRequestId: exchange.id,
          reviewerId,
        },
      },
    });

    if (existing) {
      res.status(400).json({ error: 'You have already submitted a review for this exchange.' });
      return;
    }

    const review = await prisma.review.create({
      data: {
        exchangeRequestId: exchange.id,
        reviewerId,
        reviewedUserId,
        rating: validated.rating,
        comment: validated.comment.trim(),
      },
      include: {
        reviewer: { select: { id: true, profile: true } },
      },
    });

    // Recalculate average rating for the reviewed user
    const userReviews = await prisma.review.findMany({
      where: { reviewedUserId },
      select: { rating: true },
    });

    const totalRatings = userReviews.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = parseFloat((totalRatings / userReviews.length).toFixed(1));

    await prisma.profile.update({
      where: { userId: reviewedUserId },
      data: { averageRating: avgRating },
    });

    // Notify reviewed user
    await createNotification({
      userId: reviewedUserId,
      type: 'REVIEW_RECEIVED',
      title: 'New Review Received',
      message: `${reviewerName || 'Your exchange partner'} rated your exchange ${validated.rating} stars: "${validated.comment.slice(0, 60)}${validated.comment.length > 60 ? '...' : ''}"`,
      link: `/profile/${exchange.senderId === reviewerId ? exchange.receiver.profile?.username : exchange.sender.profile?.username}`,
      metadata: { reviewId: review.id, rating: validated.rating },
    });

    res.status(201).json({
      message: 'Review submitted successfully! Thank you for supporting the community.',
      review,
      updatedAverageRating: avgRating,
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json({ error: error.errors[0]?.message || 'Validation error' });
      return;
    }
    console.error('Submit review error:', error);
    res.status(500).json({ error: 'Failed to submit review' });
  }
});

// Get reviews received by a user
router.get('/user/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const reviews = await prisma.review.findMany({
      where: { reviewedUserId: userId },
      include: {
        reviewer: {
          select: {
            id: true,
            profile: {
              select: {
                fullName: true,
                username: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ reviews });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load reviews' });
  }
});

export default router;
