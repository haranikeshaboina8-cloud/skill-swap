import { prisma } from '../prisma.js';
import { areSkillsCompatible } from './skillNormalizer.js';

export interface MatchExplanation {
  reciprocal: boolean;
  theyCanTeachYou: { name: string; proficiency: string; category: string }[];
  youCanTeachThem: { name: string; proficiency: string; category: string }[];
  formatCompatibility: { compatible: boolean; reason: string };
  availabilityCompatibility: { compatible: boolean; sharedDays: string[]; sharedTimes: string[] };
  breakdown: {
    reciprocalScore: number;
    directSkillScore: number;
    formatScore: number;
    availabilityScore: number;
    proficiencyScore: number;
  };
  summary: string;
}

export interface RecommendationResult {
  userId: string;
  fullName: string;
  username: string;
  avatarUrl: string | null;
  bio: string | null;
  location: string | null;
  preferredFormat: string;
  averageRating: number;
  completedExchanges: number;
  memberSince: string;
  offeredSkills: Array<{ name: string; proficiency: string; category: string }>;
  wantedSkills: Array<{ name: string; targetProficiency: string; category: string }>;
  compatibilityScore: number; // 0 to 100
  isReciprocal: boolean;
  explanation: MatchExplanation;
}

const PROFICIENCY_RANK: Record<string, number> = {
  BEGINNER: 1,
  INTERMEDIATE: 2,
  ADVANCED: 3,
  EXPERT: 4,
};

export async function getRecommendationsForUser(
  currentUserId: string,
  options: {
    limit?: number;
    categoryFilter?: string;
    formatFilter?: string;
    minRating?: number;
  } = {}
): Promise<RecommendationResult[]> {
  const { limit = 20, categoryFilter, formatFilter, minRating } = options;

  // 1. Fetch current user with their offered and wanted skills, profile, and blocks
  const currentUser = await prisma.user.findUnique({
    where: { id: currentUserId },
    include: {
      profile: true,
      offeredSkills: { include: { category: true } },
      wantedSkills: { include: { category: true } },
      blocksSent: true,
      blocksReceived: true,
    },
  });

  if (!currentUser) return [];

  // Exclude blocked user IDs and self
  const blockedIds = new Set<string>([
    currentUserId,
    ...currentUser.blocksSent.map(b => b.blockedId),
    ...currentUser.blocksReceived.map(b => b.blockerId),
  ]);

  // 2. Fetch candidates (active, non-suspended, public profiles)
  const candidates = await prisma.user.findMany({
    where: {
      id: { notIn: Array.from(blockedIds) },
      isActive: true,
      isSuspended: false,
      profile: {
        isPublic: true,
      },
    },
    include: {
      profile: true,
      offeredSkills: { include: { category: true } },
      wantedSkills: { include: { category: true } },
    },
  });

  const myDays: string[] = currentUser.profile?.availabilityDays ? JSON.parse(currentUser.profile.availabilityDays) : [];
  const myTimes: string[] = currentUser.profile?.availabilityTimes ? JSON.parse(currentUser.profile.availabilityTimes) : [];
  const myFormat = currentUser.profile?.preferredFormat || 'EITHER';

  const results: RecommendationResult[] = [];

  for (const candidate of candidates) {
    if (!candidate.profile) continue;

    // Optional filters
    if (minRating && candidate.profile.averageRating < minRating) continue;
    if (formatFilter && candidate.profile.preferredFormat !== 'EITHER' && candidate.profile.preferredFormat !== formatFilter) continue;

    // Check skills candidate can teach the current user
    // Candidate's offered skills vs Current user's wanted skills
    const theyCanTeachYou: { name: string; proficiency: string; category: string }[] = [];
    let directSkillScore = 0;
    let proficiencyScore = 0;

    for (const wanted of currentUser.wantedSkills) {
      for (const candOffered of candidate.offeredSkills) {
        const { matches, score } = areSkillsCompatible(wanted.name, candOffered.name);
        if (matches) {
          theyCanTeachYou.push({
            name: candOffered.name,
            proficiency: candOffered.proficiency,
            category: candOffered.category.name,
          });
          directSkillScore = Math.max(directSkillScore, score * 35); // up to 35 points

          // Proficiency alignment: candidate should ideally be equal or higher
          const candRank = PROFICIENCY_RANK[candOffered.proficiency] || 2;
          const wantRank = PROFICIENCY_RANK[wanted.targetProficiency] || 1;
          if (candRank >= wantRank) {
            proficiencyScore = Math.max(proficiencyScore, 10);
          } else {
            proficiencyScore = Math.max(proficiencyScore, 5);
          }
        }
      }
    }

    // Check skills current user can teach the candidate
    // Current user's offered skills vs Candidate's wanted skills
    const youCanTeachThem: { name: string; proficiency: string; category: string }[] = [];
    let reverseSkillScore = 0;

    for (const myOffered of currentUser.offeredSkills) {
      for (const candWanted of candidate.wantedSkills) {
        const { matches, score } = areSkillsCompatible(myOffered.name, candWanted.name);
        if (matches) {
          youCanTeachThem.push({
            name: myOffered.name,
            proficiency: myOffered.proficiency,
            category: myOffered.category.name,
          });
          reverseSkillScore = Math.max(reverseSkillScore, score * 35); // up to 35 points
        }
      }
    }

    // Check if category matches if specific filter applied
    if (categoryFilter) {
      const hasCat = candidate.offeredSkills.some(s => s.category.slug === categoryFilter || s.category.name.toLowerCase() === categoryFilter.toLowerCase()) ||
                     candidate.wantedSkills.some(s => s.category.slug === categoryFilter || s.category.name.toLowerCase() === categoryFilter.toLowerCase());
      if (!hasCat) continue;
    }

    // Reciprocal matching: both can teach each other!
    const isReciprocal = theyCanTeachYou.length > 0 && youCanTeachThem.length > 0;
    const reciprocalScore = isReciprocal ? 35 : 0;

    // Format compatibility
    const candFormat = candidate.profile.preferredFormat || 'EITHER';
    let formatScore = 0;
    let formatReason = 'Compatible formats';
    if (myFormat === 'EITHER' || candFormat === 'EITHER' || myFormat === candFormat) {
      formatScore = 10;
      formatReason = myFormat === candFormat && myFormat !== 'EITHER' ? `Both prefer ${myFormat.toLowerCase().replace('_', ' ')}` : 'Flexible format matching';
    } else {
      formatScore = 2;
      formatReason = `You prefer ${myFormat.toLowerCase().replace('_', ' ')}, they prefer ${candFormat.toLowerCase().replace('_', ' ')}`;
    }

    // Availability compatibility
    const candDays: string[] = candidate.profile.availabilityDays ? JSON.parse(candidate.profile.availabilityDays) : [];
    const candTimes: string[] = candidate.profile.availabilityTimes ? JSON.parse(candidate.profile.availabilityTimes) : [];
    const sharedDays = myDays.filter(d => candDays.includes(d));
    const sharedTimes = myTimes.filter(t => candTimes.includes(t));

    let availabilityScore = 5; // base score
    if (sharedDays.length > 0 || sharedTimes.length > 0) {
      availabilityScore = 10;
    }

    // Total compatibility calculation (normalized 0 - 100)
    // Reciprocal match (35) + Direct match (35) + Reverse match (up to 15) + Proficiency (up to 10) + Format (10) + Availability (10)
    // For pure one-way match: Direct (35) + Proficiency (10) + Format (10) + Availability (10) + Category synergy (15) -> max 80
    // For reciprocal match: 35 (reciprocal bonus) + 25 (direct) + 20 (reverse) + 10 (format) + 10 (availability) -> up to 100
    let totalScore = 0;
    if (isReciprocal) {
      totalScore = Math.min(100, Math.round(reciprocalScore + directSkillScore * 0.7 + reverseSkillScore * 0.7 + proficiencyScore + formatScore + availabilityScore));
    } else if (theyCanTeachYou.length > 0) {
      totalScore = Math.min(85, Math.round(directSkillScore + proficiencyScore + formatScore + availabilityScore + 10));
    } else if (youCanTeachThem.length > 0) {
      totalScore = Math.min(75, Math.round(reverseSkillScore + formatScore + availabilityScore + 5));
    } else {
      // General community discovery score based on interest/category/format overlap
      const sharedCategories = currentUser.wantedSkills.filter(w =>
        candidate.offeredSkills.some(o => o.categoryId === w.categoryId)
      ).length;
      totalScore = Math.min(50, 15 + sharedCategories * 10 + formatScore + availabilityScore);
    }

    // Build plain English explanation
    let summary = '';
    if (isReciprocal) {
      const teachMe = theyCanTeachYou[0].name;
      const teachThem = youCanTeachThem[0].name;
      summary = `High reciprocal match! ${candidate.profile.fullName} can teach you ${teachMe} and wants to learn ${teachThem} from you.`;
    } else if (theyCanTeachYou.length > 0) {
      summary = `${candidate.profile.fullName} can teach you ${theyCanTeachYou[0].name} (${theyCanTeachYou[0].proficiency.toLowerCase()}).`;
    } else if (youCanTeachThem.length > 0) {
      summary = `You can teach ${candidate.profile.fullName} ${youCanTeachThem[0].name}, which they want to learn.`;
    } else {
      summary = `${candidate.profile.fullName} is an active member in complementary skill categories.`;
    }

    results.push({
      userId: candidate.id,
      fullName: candidate.profile.fullName,
      username: candidate.profile.username,
      avatarUrl: candidate.profile.avatarUrl,
      bio: candidate.profile.bio,
      location: candidate.profile.hideLocation ? null : candidate.profile.location,
      preferredFormat: candidate.profile.preferredFormat,
      averageRating: candidate.profile.averageRating,
      completedExchanges: candidate.profile.completedExchanges,
      memberSince: candidate.createdAt.toISOString(),
      offeredSkills: candidate.offeredSkills.map(s => ({
        name: s.name,
        proficiency: s.proficiency,
        category: s.category.name,
      })),
      wantedSkills: candidate.wantedSkills.map(s => ({
        name: s.name,
        targetProficiency: s.targetProficiency,
        category: s.category.name,
      })),
      compatibilityScore: Math.max(10, Math.min(100, totalScore)),
      isReciprocal,
      explanation: {
        reciprocal: isReciprocal,
        theyCanTeachYou,
        youCanTeachThem,
        formatCompatibility: {
          compatible: formatScore > 2,
          reason: formatReason,
        },
        availabilityCompatibility: {
          compatible: sharedDays.length > 0 || sharedTimes.length > 0,
          sharedDays,
          sharedTimes,
        },
        breakdown: {
          reciprocalScore,
          directSkillScore: Math.round(directSkillScore),
          formatScore,
          availabilityScore,
          proficiencyScore,
        },
        summary,
      },
    });
  }

  // Sort: Reciprocal first, then higher compatibility score, then average rating
  results.sort((a, b) => {
    if (a.isReciprocal && !b.isReciprocal) return -1;
    if (!a.isReciprocal && b.isReciprocal) return 1;
    if (b.compatibilityScore !== a.compatibilityScore) {
      return b.compatibilityScore - a.compatibilityScore;
    }
    return b.averageRating - a.averageRating;
  });

  return results.slice(0, limit);
}
