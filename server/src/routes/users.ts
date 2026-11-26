import { Router, Request, Response } from 'express';
import { z } from 'zod';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { prisma } from '../prisma.js';
import { requireAuth, optionalAuth } from '../middlewares/auth.js';

const router = Router();

// Configure avatar upload
const uploadDir = path.resolve(
  process.env.UPLOADS_DIR || path.resolve(process.cwd(), 'uploads'),
  'avatars'
);
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `avatar-${uniqueSuffix}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (_req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|gif/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) {
      cb(null, true);
    } else {
      cb(new Error('Only image files (JPEG, PNG, WebP, GIF) are allowed.'));
    }
  },
});

// GET public profile by username
router.get('/profile/:username', optionalAuth, async (req: Request, res: Response) => {
  try {
    const { username } = req.params;

    const profile = await prisma.profile.findUnique({
      where: { username },
      include: {
        user: {
          select: {
            id: true,
            createdAt: true,
            role: true,
            isActive: true,
            isSuspended: true,
            offeredSkills: {
              include: { category: true },
            },
            wantedSkills: {
              include: { category: true },
            },
            reviewsReceived: {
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
            },
          },
        },
      },
    });

    if (!profile || !profile.user || !profile.user.isActive || profile.user.isSuspended) {
      res.status(404).json({ error: 'User profile not found or unavailable.' });
      return;
    }

    // Check if viewer has blocked or is blocked by this user
    let isBlocked = false;
    if (req.user) {
      const block = await prisma.blockedUser.findFirst({
        where: {
          OR: [
            { blockerId: req.user.id, blockedId: profile.userId },
            { blockerId: profile.userId, blockedId: req.user.id },
          ],
        },
      });
      if (block) isBlocked = true;
    }

    const isOwnProfile = req.user?.id === profile.userId;

    res.json({
      profile: {
        userId: profile.userId,
        fullName: profile.fullName,
        username: profile.username,
        avatarUrl: profile.avatarUrl,
        bio: profile.bio,
        location: profile.hideLocation && !isOwnProfile ? null : profile.location,
        interests: profile.interests ? profile.interests.split(',').map(s => s.trim()).filter(Boolean) : [],
        preferredFormat: profile.preferredFormat,
        availabilityDays: profile.hideAvailability && !isOwnProfile ? null : (profile.availabilityDays ? JSON.parse(profile.availabilityDays) : []),
        availabilityTimes: profile.hideAvailability && !isOwnProfile ? null : (profile.availabilityTimes ? JSON.parse(profile.availabilityTimes) : []),
        hideLocation: profile.hideLocation,
        hideAvailability: profile.hideAvailability,
        isPublic: profile.isPublic,
        averageRating: profile.averageRating,
        completedExchanges: profile.completedExchanges,
        memberSince: profile.user.createdAt.toISOString(),
        isOwnProfile,
        isBlocked,
      },
      offeredSkills: profile.user.offeredSkills.map(s => ({
        id: s.id,
        name: s.name,
        proficiency: s.proficiency,
        description: s.description,
        yearsExperience: s.yearsExperience,
        category: s.category.name,
        categorySlug: s.category.slug,
      })),
      wantedSkills: profile.user.wantedSkills.map(s => ({
        id: s.id,
        name: s.name,
        targetProficiency: s.targetProficiency,
        learningGoals: s.learningGoals,
        category: s.category.name,
        categorySlug: s.category.slug,
      })),
      reviews: profile.user.reviewsReceived.map(r => ({
        id: r.id,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt.toISOString(),
        reviewerName: r.reviewer.profile?.fullName || 'Community Member',
        reviewerUsername: r.reviewer.profile?.username,
        reviewerAvatar: r.reviewer.profile?.avatarUrl,
      })),
    });
  } catch (error) {
    console.error('Fetch profile error:', error);
    res.status(500).json({ error: 'Failed to load profile' });
  }
});

// Update own profile
const updateProfileSchema = z.object({
  fullName: z.string().min(2).optional(),
  bio: z.string().max(1000).optional().nullable(),
  location: z.string().max(100).optional().nullable(),
  interests: z.string().optional().nullable(),
  preferredFormat: z.enum(['ONLINE', 'IN_PERSON', 'EITHER']).optional(),
  availabilityDays: z.array(z.string()).optional(),
  availabilityTimes: z.array(z.string()).optional(),
  hideLocation: z.boolean().optional(),
  hideAvailability: z.boolean().optional(),
  isPublic: z.boolean().optional(),
  avatarUrl: z.string().optional().nullable(),
});

router.put('/profile', requireAuth, async (req: Request, res: Response) => {
  try {
    const validated = updateProfileSchema.parse(req.body);

    const updateData: any = {};
    if (validated.fullName !== undefined) updateData.fullName = validated.fullName.trim();
    if (validated.bio !== undefined) updateData.bio = validated.bio ? validated.bio.trim() : null;
    if (validated.location !== undefined) updateData.location = validated.location ? validated.location.trim() : null;
    if (validated.interests !== undefined) updateData.interests = validated.interests ? validated.interests.trim() : null;
    if (validated.preferredFormat !== undefined) updateData.preferredFormat = validated.preferredFormat;
    if (validated.availabilityDays !== undefined) updateData.availabilityDays = JSON.stringify(validated.availabilityDays);
    if (validated.availabilityTimes !== undefined) updateData.availabilityTimes = JSON.stringify(validated.availabilityTimes);
    if (validated.hideLocation !== undefined) updateData.hideLocation = validated.hideLocation;
    if (validated.hideAvailability !== undefined) updateData.hideAvailability = validated.hideAvailability;
    if (validated.isPublic !== undefined) updateData.isPublic = validated.isPublic;
    if (validated.avatarUrl !== undefined) updateData.avatarUrl = validated.avatarUrl;

    const profile = await prisma.profile.update({
      where: { userId: req.user!.id },
      data: updateData,
    });

    res.json({ message: 'Profile updated successfully', profile });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json({ error: error.errors[0]?.message || 'Invalid input' });
      return;
    }
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Upload avatar
router.post('/avatar', requireAuth, upload.single('avatar'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No image file uploaded.' });
      return;
    }

    const avatarUrl = `/uploads/avatars/${req.file.filename}`;

    await prisma.profile.update({
      where: { userId: req.user!.id },
      data: { avatarUrl },
    });

    res.json({ message: 'Avatar uploaded successfully', avatarUrl });
  } catch (error: any) {
    console.error('Avatar upload error:', error);
    res.status(500).json({ error: error.message || 'Failed to upload avatar.' });
  }
});

// Block user
router.post('/block/:targetUserId', requireAuth, async (req: Request, res: Response) => {
  try {
    const { targetUserId } = req.params;
    if (targetUserId === req.user!.id) {
      res.status(400).json({ error: 'You cannot block yourself.' });
      return;
    }

    await prisma.blockedUser.upsert({
      where: {
        blockerId_blockedId: {
          blockerId: req.user!.id,
          blockedId: targetUserId,
        },
      },
      update: {},
      create: {
        blockerId: req.user!.id,
        blockedId: targetUserId,
      },
    });

    res.json({ message: 'User blocked successfully.' });
  } catch (error) {
    console.error('Block user error:', error);
    res.status(500).json({ error: 'Failed to block user.' });
  }
});

// Unblock user
router.delete('/block/:targetUserId', requireAuth, async (req: Request, res: Response) => {
  try {
    const { targetUserId } = req.params;

    await prisma.blockedUser.deleteMany({
      where: {
        blockerId: req.user!.id,
        blockedId: targetUserId,
      },
    });

    res.json({ message: 'User unblocked successfully.' });
  } catch (error) {
    console.error('Unblock user error:', error);
    res.status(500).json({ error: 'Failed to unblock user.' });
  }
});

// Get blocked users
router.get('/blocks', requireAuth, async (req: Request, res: Response) => {
  try {
    const blocks = await prisma.blockedUser.findMany({
      where: { blockerId: req.user!.id },
      include: {
        blocked: {
          include: {
            profile: true,
          },
        },
      },
    });

    res.json({
      blocks: blocks.map(b => ({
        id: b.id,
        blockedUserId: b.blockedId,
        fullName: b.blocked.profile?.fullName || 'User',
        username: b.blocked.profile?.username,
        avatarUrl: b.blocked.profile?.avatarUrl,
        blockedAt: b.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch blocked users' });
  }
});

// Report user/content
const reportSchema = z.object({
  targetType: z.enum(['USER', 'PROFILE', 'MESSAGE', 'REVIEW']),
  targetId: z.string().min(1),
  reportedUserId: z.string().optional().nullable(),
  reason: z.string().min(3, 'Please provide a clear reason for the report'),
  details: z.string().optional(),
});

router.post('/report', requireAuth, async (req: Request, res: Response) => {
  try {
    const validated = reportSchema.parse(req.body);

    const report = await prisma.report.create({
      data: {
        reporterId: req.user!.id,
        reportedUserId: validated.reportedUserId || null,
        targetType: validated.targetType,
        targetId: validated.targetId,
        reason: validated.reason.trim(),
        details: validated.details?.trim() || null,
        status: 'PENDING',
      },
    });

    res.status(201).json({
      message: 'Report submitted successfully. Our moderation team will review it.',
      reportId: report.id,
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json({ error: error.errors[0]?.message || 'Validation error' });
      return;
    }
    console.error('Report submission error:', error);
    res.status(500).json({ error: 'Failed to submit report.' });
  }
});

export default router;
