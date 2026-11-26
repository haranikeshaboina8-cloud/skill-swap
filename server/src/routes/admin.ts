import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma.js';
import { requireAuth, requireAdmin } from '../middlewares/auth.js';

const router = Router();

// Apply auth & admin check to all admin routes
router.use(requireAuth, requireAdmin);

// Real platform statistics from database
router.get('/stats', async (_req: Request, res: Response) => {
  try {
    const [
      totalUsers,
      totalOfferedSkills,
      totalWantedSkills,
      totalRequests,
      activeExchanges,
      completedExchanges,
      totalSessions,
      totalReviews,
      pendingReportsCount,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.offeredSkill.count(),
      prisma.wantedSkill.count(),
      prisma.exchangeRequest.count(),
      prisma.exchangeRequest.count({ where: { status: 'ACCEPTED' } }),
      prisma.exchangeRequest.count({ where: { status: 'COMPLETED' } }),
      prisma.learningSession.count(),
      prisma.review.count(),
      prisma.report.count({ where: { status: 'PENDING' } }),
    ]);

    res.json({
      stats: {
        totalUsers,
        totalOfferedSkills,
        totalWantedSkills,
        totalRequests,
        activeExchanges,
        completedExchanges,
        totalSessions,
        totalReviews,
        pendingReportsCount,
      },
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ error: 'Failed to fetch platform stats' });
  }
});

// View and search users
router.get('/users', async (req: Request, res: Response) => {
  try {
    const query = (req.query.q as string || '').trim().toLowerCase();
    const role = req.query.role as string;
    const status = req.query.status as string; // 'active', 'suspended'

    const where: any = {};
    if (query) {
      where.OR = [
        { email: { contains: query } },
        { profile: { fullName: { contains: query } } },
        { profile: { username: { contains: query } } },
      ];
    }
    if (role) {
      where.role = role;
    }
    if (status === 'suspended') {
      where.isSuspended = true;
    } else if (status === 'active') {
      where.isSuspended = false;
      where.isActive = true;
    }

    const users = await prisma.user.findMany({
      where,
      include: {
        profile: true,
        _count: {
          select: {
            offeredSkills: true,
            wantedSkills: true,
            sentRequests: true,
            receivedRequests: true,
            reviewsReceived: true,
            reportsAgainst: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    res.json({
      users: users.map(u => ({
        id: u.id,
        email: u.email,
        role: u.role,
        isActive: u.isActive,
        isSuspended: u.isSuspended,
        suspensionReason: u.suspensionReason,
        createdAt: u.createdAt.toISOString(),
        fullName: u.profile?.fullName,
        username: u.profile?.username,
        avatarUrl: u.profile?.avatarUrl,
        location: u.profile?.location,
        averageRating: u.profile?.averageRating || 0,
        completedExchanges: u.profile?.completedExchanges || 0,
        counts: u._count,
      })),
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Suspend user
router.post('/users/:id/suspend', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    if (id === req.user!.id) {
      res.status(400).json({ error: 'You cannot suspend your own admin account.' });
      return;
    }

    const user = await prisma.user.update({
      where: { id },
      data: {
        isSuspended: true,
        suspensionReason: reason?.trim() || 'Violated community guidelines',
      },
    });

    res.json({ message: 'User suspended successfully', user });
  } catch (error) {
    res.status(500).json({ error: 'Failed to suspend user' });
  }
});

// Reactivate user
router.post('/users/:id/reactivate', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.update({
      where: { id },
      data: {
        isSuspended: false,
        suspensionReason: null,
      },
    });

    res.json({ message: 'User account reactivated successfully', user });
  } catch (error) {
    res.status(500).json({ error: 'Failed to reactivate user' });
  }
});

// Category management: Add new category
const categorySchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  icon: z.string().optional(),
});

router.post('/categories', async (req: Request, res: Response) => {
  try {
    const validated = categorySchema.parse(req.body);
    const slug = validated.name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');

    const existing = await prisma.skillCategory.findFirst({
      where: { OR: [{ name: validated.name }, { slug }] },
    });

    if (existing) {
      res.status(400).json({ error: 'A category with this name or slug already exists.' });
      return;
    }

    const category = await prisma.skillCategory.create({
      data: {
        name: validated.name.trim(),
        slug,
        description: validated.description?.trim() || null,
        icon: validated.icon?.trim() || 'BookOpen',
      },
    });

    res.status(201).json({ message: 'Category created successfully', category });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json({ error: error.errors[0]?.message });
      return;
    }
    res.status(500).json({ error: 'Failed to create category' });
  }
});

// Edit category
router.put('/categories/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const validated = categorySchema.partial().parse(req.body);

    const updateData: any = {};
    if (validated.name) {
      updateData.name = validated.name.trim();
      updateData.slug = validated.name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
    }
    if (validated.description !== undefined) updateData.description = validated.description?.trim() || null;
    if (validated.icon !== undefined) updateData.icon = validated.icon?.trim() || null;

    const category = await prisma.skillCategory.update({
      where: { id },
      data: updateData,
    });

    res.json({ message: 'Category updated successfully', category });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update category' });
  }
});

// Delete category
router.delete('/categories/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.skillCategory.delete({ where: { id } });
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete category' });
  }
});

// Get reports queue
router.get('/reports', async (req: Request, res: Response) => {
  try {
    const status = (req.query.status as string) || 'PENDING';
    const reports = await prisma.report.findMany({
      where: status !== 'ALL' ? { status } : {},
      include: {
        reporter: {
          select: {
            id: true,
            email: true,
            profile: { select: { fullName: true, username: true } },
          },
        },
        reportedUser: {
          select: {
            id: true,
            email: true,
            isSuspended: true,
            profile: { select: { fullName: true, username: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ reports });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch moderation reports' });
  }
});

// Action a report (Dismiss, Actioned, Warn, Suspend)
router.post('/reports/:id/action', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { action, actionTaken } = req.body; // action: 'DISMISSED' | 'ACTIONED', actionTaken: note

    const report = await prisma.report.findUnique({ where: { id } });
    if (!report) {
      res.status(404).json({ error: 'Report not found' });
      return;
    }

    const updated = await prisma.report.update({
      where: { id },
      data: {
        status: action === 'DISMISSED' ? 'DISMISSED' : 'ACTIONED',
        actionTaken: actionTaken?.trim() || `Report ${action.toLowerCase()} by admin`,
        reviewedAt: new Date(),
      },
    });

    res.json({ message: 'Report actioned successfully', report: updated });
  } catch (error) {
    res.status(500).json({ error: 'Failed to action report' });
  }
});

export default router;
