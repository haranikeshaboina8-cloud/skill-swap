import bcrypt from 'bcryptjs';
import { prisma } from '../prisma.js';
import { normalizeSkillName } from '../services/skillNormalizer.js';

async function seed() {
  console.log('[Seed] Starting database seed...');

  if (await prisma.user.count()) {
    console.log('[Seed] Existing users found; leaving the database unchanged.');
    return;
  }

  // 1. Seed Categories
  const categoriesData = [
    { name: 'Programming & Tech', slug: 'programming-tech', icon: 'Code', description: 'Software development, web design, databases, and computer systems' },
    { name: 'Design & Creative', slug: 'design-creative', icon: 'Palette', description: 'UI/UX design, visual design, graphic arts, illustration, and 3D modeling' },
    { name: 'Business & Entrepreneurship', slug: 'business-entrepreneurship', icon: 'Briefcase', description: 'Product management, startup strategy, finance, and leadership' },
    { name: 'Languages & Culture', slug: 'languages-culture', icon: 'Globe', description: 'Conversational foreign languages, grammar, pronunciation, and cultural exchange' },
    { name: 'Communication & Writing', slug: 'communication-writing', icon: 'MessageSquare', description: 'Public speaking, presentation design, copy editing, and technical writing' },
    { name: 'Photography & Video', slug: 'photography-video', icon: 'Camera', description: 'Digital camera operations, lighting, portraiture, video editing, and color grading' },
    { name: 'Music & Audio', slug: 'music-audio', icon: 'Music', description: 'Instruments, music theory, vocal technique, audio mixing, and production' },
    { name: 'Academics & Science', slug: 'academics-science', icon: 'GraduationCap', description: 'Mathematics, physics, statistics, biology, and academic research' },
    { name: 'Marketing & Growth', slug: 'marketing-growth', icon: 'TrendingUp', description: 'Content marketing, SEO, social media strategy, analytics, and branding' },
    { name: 'Personal Development', slug: 'personal-development', icon: 'Heart', description: 'Productivity workflows, time management, wellness, mindfulness, and public presence' },
  ];

  const categoriesMap = new Map<string, string>();
  for (const cat of categoriesData) {
    const record = await prisma.skillCategory.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categoriesMap.set(cat.slug, record.id);
  }
  console.log(`[Seed] Seeded ${categoriesData.length} categories.`);

  if (process.env.NODE_ENV !== 'production') {
    // Keep the published demo admin credentials out of production databases.
    const adminPassword = await bcrypt.hash('AdminPassword123!', 10);
    await prisma.user.upsert({
      where: { email: 'admin@skillswap.local' },
      update: {
        passwordHash: adminPassword,
        role: 'ADMIN',
        isActive: true,
        isSuspended: false,
      },
      create: {
        email: 'admin@skillswap.local',
        passwordHash: adminPassword,
        role: 'ADMIN',
        isActive: true,
        profile: {
          create: {
            fullName: 'Platform Administrator',
            username: 'admin',
            bio: 'Official platform moderation and administration account for Skill Swap.',
            location: 'Platform HQ',
            preferredFormat: 'EITHER',
            isPublic: true,
          },
        },
      },
    });
    console.log('[Seed] Admin demo account ready.');
  }

  // Common password for demo users
  const demoPassword = await bcrypt.hash('Password123!', 10);

  // Helper to create demo users
  async function createDemoUser(userData: {
    email: string;
    fullName: string;
    username: string;
    bio: string;
    location: string;
    preferredFormat: string;
    availabilityDays: string[];
    availabilityTimes: string[];
    offered: Array<{ name: string; categorySlug: string; proficiency: string; description: string }>;
    wanted: Array<{ name: string; categorySlug: string; targetProficiency: string; goals: string }>;
    avatarUrl?: string;
  }) {
    const existing = await prisma.user.findUnique({ where: { email: userData.email } });
    if (existing) {
      await prisma.user.delete({ where: { id: existing.id } });
    }

    const user = await prisma.user.create({
      data: {
        email: userData.email,
        passwordHash: demoPassword,
        role: 'USER',
        profile: {
          create: {
            fullName: userData.fullName,
            username: userData.username,
            bio: userData.bio,
            location: userData.location,
            preferredFormat: userData.preferredFormat,
            availabilityDays: JSON.stringify(userData.availabilityDays),
            availabilityTimes: JSON.stringify(userData.availabilityTimes),
            avatarUrl: userData.avatarUrl || null,
            isPublic: true,
          },
        },
      },
    });

    for (const off of userData.offered) {
      const categoryId = categoriesMap.get(off.categorySlug) || '';
      await prisma.offeredSkill.create({
        data: {
          userId: user.id,
          categoryId,
          name: off.name,
          normalizedName: normalizeSkillName(off.name),
          proficiency: off.proficiency,
          description: off.description,
          yearsExperience: off.proficiency === 'EXPERT' ? 5 : off.proficiency === 'ADVANCED' ? 3 : 1,
        },
      });
    }

    for (const wan of userData.wanted) {
      const categoryId = categoriesMap.get(wan.categorySlug) || '';
      await prisma.wantedSkill.create({
        data: {
          userId: user.id,
          categoryId,
          name: wan.name,
          normalizedName: normalizeSkillName(wan.name),
          targetProficiency: wan.targetProficiency,
          learningGoals: wan.goals,
        },
      });
    }

    return user;
  }

  // Demo User 1: Alex Rivera (Python, React -> wants Graphic Design)
  const alex = await createDemoUser({
    email: 'alex@example.com',
    fullName: 'Alex Rivera',
    username: 'alexrivera',
    bio: 'Software engineer passionate about backend architecture, data pipelines, and clean code. Looking to learn visual design to make my applications look polished.',
    location: 'Austin, TX',
    preferredFormat: 'ONLINE',
    availabilityDays: ['MONDAY', 'WEDNESDAY', 'SATURDAY'],
    availabilityTimes: ['EVENING'],
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=faces',
    offered: [
      { name: 'Python', categorySlug: 'programming-tech', proficiency: 'EXPERT', description: '5 years developing Python services, FastAPI, and data scripts.' },
      { name: 'React', categorySlug: 'programming-tech', proficiency: 'ADVANCED', description: 'Modern React with TypeScript, hooks, state management.' },
    ],
    wanted: [
      { name: 'Graphic Design', categorySlug: 'design-creative', targetProficiency: 'INTERMEDIATE', goals: 'Want to understand layout principles, typography, and color harmony.' },
      { name: 'UI/UX Design', categorySlug: 'design-creative', targetProficiency: 'INTERMEDIATE', goals: 'Master wireframing and user research methods in Figma.' },
    ],
  });

  // Demo User 2: Elena Rostova (Graphic Design, UI/UX -> wants Python)
  const elena = await createDemoUser({
    email: 'elena@example.com',
    fullName: 'Elena Rostova',
    username: 'elenarostova',
    bio: 'Product designer with 4 years in design agencies. I want to learn Python scripting to automate design workflows and build custom plugins.',
    location: 'Seattle, WA',
    preferredFormat: 'ONLINE',
    availabilityDays: ['TUESDAY', 'THURSDAY', 'SATURDAY'],
    availabilityTimes: ['EVENING', 'AFTERNOON'],
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&h=150&fit=crop&crop=faces',
    offered: [
      { name: 'Graphic Design', categorySlug: 'design-creative', proficiency: 'EXPERT', description: 'Branding, typography, layout composition, and Adobe Suite.' },
      { name: 'UI/UX Design', categorySlug: 'design-creative', proficiency: 'ADVANCED', description: 'Figma component systems, user research, wireframes, and prototypes.' },
    ],
    wanted: [
      { name: 'Python', categorySlug: 'programming-tech', targetProficiency: 'BEGINNER', goals: 'Learn basic scripting, loops, and file handling for automating design assets.' },
    ],
  });

  // Demo User 3: Marcus Chen (Data Science, SQL -> wants Spanish)
  const marcus = await createDemoUser({
    email: 'marcus@example.com',
    fullName: 'Marcus Chen',
    username: 'marcuschen',
    bio: 'Data scientist working with machine learning models and SQL analytics. Planning a trip to South America and eager to practice conversational Spanish.',
    location: 'Chicago, IL',
    preferredFormat: 'EITHER',
    availabilityDays: ['SATURDAY', 'SUNDAY'],
    availabilityTimes: ['MORNING', 'AFTERNOON'],
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=faces',
    offered: [
      { name: 'Data Science', categorySlug: 'programming-tech', proficiency: 'ADVANCED', description: 'Pandas, data modeling, exploratory analysis, and visualization.' },
      { name: 'SQL', categorySlug: 'programming-tech', proficiency: 'EXPERT', description: 'Complex queries, indexing, joins, and PostgreSQL database design.' },
    ],
    wanted: [
      { name: 'Spanish', categorySlug: 'languages-culture', targetProficiency: 'INTERMEDIATE', goals: 'Fluent everyday conversation, travel vocabulary, and correct verb tenses.' },
    ],
  });

  // Demo User 4: Sofia Patel (Spanish, Digital Marketing -> wants Data Science)
  const sofia = await createDemoUser({
    email: 'sofia@example.com',
    fullName: 'Sofia Patel',
    username: 'sofiapatel',
    bio: 'Native Spanish speaker and digital marketing lead. I want to learn SQL and data science to analyze campaign metrics and customer behavior.',
    location: 'Denver, CO',
    preferredFormat: 'ONLINE',
    availabilityDays: ['WEEKEND', 'SUNDAY'],
    availabilityTimes: ['MORNING', 'EVENING'],
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=faces',
    offered: [
      { name: 'Spanish', categorySlug: 'languages-culture', proficiency: 'EXPERT', description: 'Native speaker with grammar coaching and colloquial nuance experience.' },
      { name: 'Digital Marketing', categorySlug: 'marketing-growth', proficiency: 'ADVANCED', description: 'Growth funnel optimization, content distribution, and SEO basics.' },
    ],
    wanted: [
      { name: 'Data Science', categorySlug: 'programming-tech', targetProficiency: 'BEGINNER', goals: 'Understanding data distributions, regression, and customer retention metrics.' },
    ],
  });

  // Demo User 5: Liam Johnson (Digital Photography -> wants Acoustic Guitar)
  const liam = await createDemoUser({
    email: 'liam@example.com',
    fullName: 'Liam Johnson',
    username: 'liamjohnson',
    bio: 'Freelance portrait photographer. I love live music and have had a guitar sitting in my room for two years—ready to learn basic chords and strumming.',
    location: 'Boston, MA',
    preferredFormat: 'EITHER',
    availabilityDays: ['FRIDAY', 'SATURDAY'],
    availabilityTimes: ['AFTERNOON'],
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=faces',
    offered: [
      { name: 'Digital Photography', categorySlug: 'photography-video', proficiency: 'ADVANCED', description: 'Camera settings (shutter, aperture, ISO), framing, Lightroom color grading.' },
    ],
    wanted: [
      { name: 'Acoustic Guitar', categorySlug: 'music-audio', targetProficiency: 'BEGINNER', goals: 'Learn open chords, rhythm patterns, and fingerpicking fundamentals.' },
    ],
  });

  // Demo User 6: Chloe Davis (Acoustic Guitar -> wants Photography)
  const chloe = await createDemoUser({
    email: 'chloe@example.com',
    fullName: 'Chloe Davis',
    username: 'chloedavis',
    bio: 'Music teacher and acoustic guitarist. Want to learn digital photography to take good promotional photos and concert stills.',
    location: 'Boston, MA',
    preferredFormat: 'IN_PERSON',
    availabilityDays: ['FRIDAY', 'SATURDAY'],
    availabilityTimes: ['AFTERNOON', 'EVENING'],
    avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=faces',
    offered: [
      { name: 'Acoustic Guitar', categorySlug: 'music-audio', proficiency: 'ADVANCED', description: 'Chords, music theory, fingerstyle patterns, and song learning.' },
    ],
    wanted: [
      { name: 'Digital Photography', categorySlug: 'photography-video', targetProficiency: 'BEGINNER', goals: 'Camera controls, low-light concert photography, and portrait framing.' },
    ],
  });

  // 3. Seed an active exchange & conversation between Alex and Elena
  const exchangeAlexElena = await prisma.exchangeRequest.create({
    data: {
      senderId: alex.id,
      receiverId: elena.id,
      offeredSkillName: 'Python',
      requestedSkillName: 'Graphic Design',
      message: 'Hi Elena! I saw your graphic design profile. I would love to learn foundational layout design and in return teach you Python scripting for automation.',
      status: 'ACCEPTED',
    },
  });

  const conversation = await prisma.conversation.create({
    data: {
      exchangeRequestId: exchangeAlexElena.id,
      user1Id: alex.id < elena.id ? alex.id : elena.id,
      user2Id: alex.id < elena.id ? elena.id : alex.id,
      lastMessageAt: new Date(),
    },
  });

  await prisma.message.createMany({
    data: [
      {
        conversationId: conversation.id,
        senderId: alex.id,
        receiverId: elena.id,
        content: "Hi Elena! Excited to connect. When would be a good time to set up our first session?",
        createdAt: new Date(Date.now() - 86400000 * 2),
      },
      {
        conversationId: conversation.id,
        senderId: elena.id,
        receiverId: alex.id,
        content: "Hey Alex! Saturday evening works great for me. I can show you typography and color systems first, and you can introduce Python environment setup!",
        createdAt: new Date(Date.now() - 86400000 * 1),
      },
      {
        conversationId: conversation.id,
        senderId: alex.id,
        receiverId: elena.id,
        content: "Sounds perfect. I will schedule a session on the platform now.",
        createdAt: new Date(Date.now() - 3600000 * 4),
      },
    ],
  });

  // Seed a learning session
  await prisma.learningSession.create({
    data: {
      exchangeRequestId: exchangeAlexElena.id,
      creatorId: alex.id,
      partnerId: elena.id,
      skillName: 'Graphic Design',
      title: 'Session 1: Typography and Visual Hierarchy',
      description: 'Covering type scales, font pairing rules, and practical visual balance in layouts.',
      date: '2026-11-14',
      startTime: '18:00',
      endTime: '19:30',
      meetingMethod: 'ONLINE',
      meetingLocation: 'https://meet.skillswap.local/room/alex-elena-session1',
      status: 'CONFIRMED',
    },
  });

  // Seed a completed exchange between Marcus and Sofia with reviews
  const completedExchange = await prisma.exchangeRequest.create({
    data: {
      senderId: marcus.id,
      receiverId: sofia.id,
      offeredSkillName: 'Data Science',
      requestedSkillName: 'Spanish',
      message: 'Hi Sofia! Looking to practice conversational Spanish in exchange for Data Science and SQL mentoring.',
      status: 'COMPLETED',
      completedAt: new Date(Date.now() - 86400000 * 7),
    },
  });

  await prisma.review.create({
    data: {
      exchangeRequestId: completedExchange.id,
      reviewerId: marcus.id,
      reviewedUserId: sofia.id,
      rating: 5,
      comment: 'Sofia is an amazing Spanish teacher! Extremely patient, natural conversational exercises, and helped me build confidence in speaking. Highly recommend!',
    },
  });

  await prisma.review.create({
    data: {
      exchangeRequestId: completedExchange.id,
      reviewerId: sofia.id,
      reviewedUserId: marcus.id,
      rating: 5,
      comment: 'Marcus made SQL concepts so clear and approachable! We wrote real queries for my marketing spreadsheets. Best skill swap experience ever.',
    },
  });

  // Update profile metrics for completed users
  await prisma.profile.update({
    where: { userId: sofia.id },
    data: { averageRating: 5.0, completedExchanges: 1 },
  });

  await prisma.profile.update({
    where: { userId: marcus.id },
    data: { averageRating: 5.0, completedExchanges: 1 },
  });

  console.log('[Seed] Database seed completed successfully!');
}

seed()
  .catch((e) => {
    console.error('[Seed] Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
