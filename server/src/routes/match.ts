import { Router, Request, Response } from 'express';
import { prisma } from '../prisma.js';
import { requireAuth, optionalAuth } from '../middlewares/auth.js';
import { getRecommendationsForUser } from '../services/matchingEngine.js';

const router = Router();

// Get personalized recommendations for authenticated user
router.get('/recommendations', requireAuth, async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string || '20', 10);
    const category = req.query.category as string;
    const format = req.query.format as string;
    const minRating = req.query.minRating ? parseFloat(req.query.minRating as string) : undefined;

    const recommendations = await getRecommendationsForUser(req.user!.id, {
      limit,
      categoryFilter: category,
      formatFilter: format,
      minRating,
    });

    res.json({ recommendations });
  } catch (error) {
    console.error('Recommendations error:', error);
    res.status(500).json({ error: 'Failed to generate recommendations' });
  }
});

// Check compatibility between current user and a target user
router.get('/compatibility/:targetUserId', requireAuth, async (req: Request, res: Response) => {
  try {
    const { targetUserId } = req.params;
    const recommendations = await getRecommendationsForUser(req.user!.id, { limit: 100 });
    const match = recommendations.find(r => r.userId === targetUserId);

    if (match) {
      res.json({ compatibility: match });
    } else {
      res.json({
        compatibility: {
          userId: targetUserId,
          compatibilityScore: 20,
          isReciprocal: false,
          explanation: {
            reciprocal: false,
            theyCanTeachYou: [],
            youCanTeachThem: [],
            formatCompatibility: { compatible: true, reason: 'Open format' },
            availabilityCompatibility: { compatible: true, sharedDays: [], sharedTimes: [] },
            breakdown: { reciprocalScore: 0, directSkillScore: 0, formatScore: 10, availabilityScore: 10, proficiencyScore: 0 },
            summary: 'General community connection.',
          },
        },
      });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to compute compatibility' });
  }
});

// Discover community members with filters, search, and sorting
router.get('/discover', optionalAuth, async (req: Request, res: Response) => {
  try {
    const query = (req.query.q as string || '').trim().toLowerCase();
    const categorySlug = req.query.category as string;
    const proficiency = req.query.proficiency as string;
    const format = req.query.format as string;
    const location = (req.query.location as string || '').trim().toLowerCase();
    const sortBy = req.query.sortBy as string || 'relevance'; // relevance, rating, newest
    const page = parseInt(req.query.page as string || '1', 10);
    const limit = parseInt(req.query.limit as string || '12', 10);
    const skip = (page - 1) * limit;

    // Filter out blocked users if user is logged in
    let excludedIds: string[] = [];
    if (req.user) {
      excludedIds.push(req.user.id);
      const blocks = await prisma.blockedUser.findMany({
        where: {
          OR: [{ blockerId: req.user.id }, { blockedId: req.user.id }],
        },
      });
      blocks.forEach(b => {
        excludedIds.push(b.blockerId, b.blockedId);
      });
    }

    const where: any = {
      id: { notIn: Array.from(new Set(excludedIds)) },
      isActive: true,
      isSuspended: false,
      profile: {
        isPublic: true,
      },
    };

    if (format && format !== 'ALL') {
      where.profile.preferredFormat = { in: [format, 'EITHER'] };
    }

    if (location) {
      where.profile.location = { contains: location };
    }

    if (query) {
      where.OR = [
        { profile: { fullName: { contains: query } } },
        { profile: { username: { contains: query } } },
        { profile: { bio: { contains: query } } },
        { offeredSkills: { some: { name: { contains: query } } } },
        { wantedSkills: { some: { name: { contains: query } } } },
      ];
    }

    if (categorySlug) {
      where.offeredSkills = {
        some: {
          category: { slug: categorySlug },
        },
      };
    }

    if (proficiency) {
      where.offeredSkills = {
        some: {
          proficiency,
        },
      };
    }

    let orderBy: any = { createdAt: 'desc' };
    if (sortBy === 'rating') {
      orderBy = { profile: { averageRating: 'desc' } };
    } else if (sortBy === 'exchanges') {
      orderBy = { profile: { completedExchanges: 'desc' } };
    }

    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        include: {
          profile: true,
          offeredSkills: { include: { category: true } },
          wantedSkills: { include: { category: true } },
        },
        orderBy,
        skip,
        take: limit,
      }),
    ]);

    // If user is logged in and sorted by relevance, calculate compatibility
    let enrichedUsers: any[] = users.map(u => ({
      userId: u.id,
      fullName: u.profile?.fullName,
      username: u.profile?.username,
      avatarUrl: u.profile?.avatarUrl,
      bio: u.profile?.bio,
      location: u.profile?.hideLocation ? null : u.profile?.location,
      preferredFormat: u.profile?.preferredFormat,
      averageRating: u.profile?.averageRating || 0,
      completedExchanges: u.profile?.completedExchanges || 0,
      memberSince: u.createdAt.toISOString(),
      offeredSkills: u.offeredSkills.map(s => ({
        name: s.name,
        proficiency: s.proficiency,
        category: s.category.name,
      })),
      wantedSkills: u.wantedSkills.map(s => ({
        name: s.name,
        targetProficiency: s.targetProficiency,
        category: s.category.name,
      })),
      compatibilityScore: 50,
      isReciprocal: false,
    }));

    if (req.user && sortBy === 'relevance') {
      const recs = await getRecommendationsForUser(req.user.id, { limit: 100 });
      const recMap = new Map(recs.map(r => [r.userId, r]));
      enrichedUsers = enrichedUsers.map(u => {
        const rec = recMap.get(u.userId);
        if (rec) {
          return {
            ...u,
            compatibilityScore: rec.compatibilityScore,
            isReciprocal: rec.isReciprocal,
            explanation: rec.explanation,
          };
        }
        return u;
      });
      enrichedUsers.sort((a, b) => {
        if (a.isReciprocal && !b.isReciprocal) return -1;
        if (!a.isReciprocal && b.isReciprocal) return 1;
        return b.compatibilityScore - a.compatibilityScore;
      });
    }

    res.json({
      members: enrichedUsers,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Discover error:', error);
    res.status(500).json({ error: 'Failed to discover community members' });
  }
});

export default router;
