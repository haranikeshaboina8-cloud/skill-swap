import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma.js';
import { requireAuth } from '../middlewares/auth.js';
import { normalizeSkillName } from '../services/skillNormalizer.js';

const router = Router();

// GET all categories
router.get('/categories', async (_req: Request, res: Response) => {
  try {
    const categories = await prisma.skillCategory.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: {
            offeredSkills: true,
            wantedSkills: true,
          },
        },
      },
    });

    res.json({ categories });
  } catch (error) {
    console.error('Fetch categories error:', error);
    res.status(500).json({ error: 'Failed to load categories' });
  }
});

// Search skills across platform
router.get('/search', async (req: Request, res: Response) => {
  try {
    const query = (req.query.q as string || '').trim().toLowerCase();
    const categoryId = req.query.categoryId as string;

    const where: any = {};
    if (query) {
      where.OR = [
        { name: { contains: query } },
        { normalizedName: { contains: query } },
        { description: { contains: query } },
      ];
    }
    if (categoryId) {
      where.categoryId = categoryId;
    }

    const skills = await prisma.offeredSkill.findMany({
      where,
      select: {
        id: true,
        name: true,
        normalizedName: true,
        category: {
          select: { id: true, name: true, slug: true },
        },
      },
      distinct: ['normalizedName'],
      take: 20,
    });

    res.json({ skills });
  } catch (error) {
    res.status(500).json({ error: 'Failed to search skills' });
  }
});

// Add offered skill
const offeredSkillSchema = z.object({
  name: z.string().min(2, 'Skill name must be at least 2 characters'),
  categoryId: z.string().min(1, 'Category is required'),
  proficiency: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']).default('INTERMEDIATE'),
  description: z.string().max(500).optional(),
  yearsExperience: z.number().int().min(0).max(50).optional().nullable(),
});

router.post('/offered', requireAuth, async (req: Request, res: Response) => {
  try {
    const validated = offeredSkillSchema.parse(req.body);
    const normalizedName = normalizeSkillName(validated.name);

    // Check duplicate for this user
    const existing = await prisma.offeredSkill.findFirst({
      where: {
        userId: req.user!.id,
        normalizedName,
      },
    });

    if (existing) {
      res.status(400).json({ error: `You have already added "${validated.name}" to your teaching skills.` });
      return;
    }

    const skill = await prisma.offeredSkill.create({
      data: {
        userId: req.user!.id,
        categoryId: validated.categoryId,
        name: validated.name.trim(),
        normalizedName,
        proficiency: validated.proficiency,
        description: validated.description?.trim() || null,
        yearsExperience: validated.yearsExperience || null,
      },
      include: {
        category: true,
      },
    });

    res.status(201).json({ message: 'Teaching skill added successfully', skill });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json({ error: error.errors[0]?.message || 'Validation error' });
      return;
    }
    console.error('Add offered skill error:', error);
    res.status(500).json({ error: 'Failed to add skill' });
  }
});

// Update offered skill
router.put('/offered/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const validated = offeredSkillSchema.partial().parse(req.body);

    const existing = await prisma.offeredSkill.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== req.user!.id) {
      res.status(404).json({ error: 'Skill not found or unauthorized' });
      return;
    }

    const updateData: any = {};
    if (validated.name) {
      updateData.name = validated.name.trim();
      updateData.normalizedName = normalizeSkillName(validated.name);
    }
    if (validated.categoryId) updateData.categoryId = validated.categoryId;
    if (validated.proficiency) updateData.proficiency = validated.proficiency;
    if (validated.description !== undefined) updateData.description = validated.description?.trim() || null;
    if (validated.yearsExperience !== undefined) updateData.yearsExperience = validated.yearsExperience;

    const skill = await prisma.offeredSkill.update({
      where: { id },
      data: updateData,
      include: { category: true },
    });

    res.json({ message: 'Teaching skill updated successfully', skill });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update skill' });
  }
});

// Delete offered skill
router.delete('/offered/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const existing = await prisma.offeredSkill.findUnique({ where: { id } });

    if (!existing || existing.userId !== req.user!.id) {
      res.status(404).json({ error: 'Skill not found or unauthorized' });
      return;
    }

    await prisma.offeredSkill.delete({ where: { id } });
    res.json({ message: 'Skill removed successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete skill' });
  }
});

// Add wanted skill
const wantedSkillSchema = z.object({
  name: z.string().min(2, 'Skill name must be at least 2 characters'),
  categoryId: z.string().min(1, 'Category is required'),
  targetProficiency: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']).default('BEGINNER'),
  learningGoals: z.string().max(500).optional(),
});

router.post('/wanted', requireAuth, async (req: Request, res: Response) => {
  try {
    const validated = wantedSkillSchema.parse(req.body);
    const normalizedName = normalizeSkillName(validated.name);

    const existing = await prisma.wantedSkill.findFirst({
      where: {
        userId: req.user!.id,
        normalizedName,
      },
    });

    if (existing) {
      res.status(400).json({ error: `You have already added "${validated.name}" to your learning interests.` });
      return;
    }

    const skill = await prisma.wantedSkill.create({
      data: {
        userId: req.user!.id,
        categoryId: validated.categoryId,
        name: validated.name.trim(),
        normalizedName,
        targetProficiency: validated.targetProficiency,
        learningGoals: validated.learningGoals?.trim() || null,
      },
      include: {
        category: true,
      },
    });

    res.status(201).json({ message: 'Learning interest added successfully', skill });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json({ error: error.errors[0]?.message || 'Validation error' });
      return;
    }
    console.error('Add wanted skill error:', error);
    res.status(500).json({ error: 'Failed to add learning interest' });
  }
});

// Update wanted skill
router.put('/wanted/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const validated = wantedSkillSchema.partial().parse(req.body);

    const existing = await prisma.wantedSkill.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.user!.id) {
      res.status(404).json({ error: 'Skill not found or unauthorized' });
      return;
    }

    const updateData: any = {};
    if (validated.name) {
      updateData.name = validated.name.trim();
      updateData.normalizedName = normalizeSkillName(validated.name);
    }
    if (validated.categoryId) updateData.categoryId = validated.categoryId;
    if (validated.targetProficiency) updateData.targetProficiency = validated.targetProficiency;
    if (validated.learningGoals !== undefined) updateData.learningGoals = validated.learningGoals?.trim() || null;

    const skill = await prisma.wantedSkill.update({
      where: { id },
      data: updateData,
      include: { category: true },
    });

    res.json({ message: 'Learning interest updated successfully', skill });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update skill' });
  }
});

// Delete wanted skill
router.delete('/wanted/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const existing = await prisma.wantedSkill.findUnique({ where: { id } });

    if (!existing || existing.userId !== req.user!.id) {
      res.status(404).json({ error: 'Skill not found or unauthorized' });
      return;
    }

    await prisma.wantedSkill.delete({ where: { id } });
    res.json({ message: 'Learning interest removed successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete skill' });
  }
});

export default router;
