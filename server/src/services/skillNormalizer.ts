const ALIAS_MAP: Record<string, string> = {
  // Programming & Tech
  'python': 'python',
  'python3': 'python',
  'python programming': 'python',
  'python development': 'python',
  'python developer': 'python',

  'javascript': 'javascript',
  'js': 'javascript',
  'ecmascript': 'javascript',
  'modern javascript': 'javascript',

  'typescript': 'typescript',
  'ts': 'typescript',

  'react': 'react',
  'react.js': 'react',
  'reactjs': 'react',

  'node': 'nodejs',
  'node.js': 'nodejs',
  'nodejs': 'nodejs',

  'web development': 'web-development',
  'web dev': 'web-development',
  'frontend': 'frontend-development',
  'frontend development': 'frontend-development',
  'backend': 'backend-development',
  'backend development': 'backend-development',

  'data science': 'data-science',
  'data analytics': 'data-science',
  'data analysis': 'data-science',

  'machine learning': 'machine-learning',
  'ml': 'machine-learning',
  'ai': 'machine-learning',
  'artificial intelligence': 'machine-learning',

  'sql': 'sql',
  'databases': 'sql',
  'database design': 'sql',

  // Design
  'graphic design': 'graphic-design',
  'graphics design': 'graphic-design',
  'visual design': 'graphic-design',

  'ui/ux': 'ui-ux-design',
  'ui ux': 'ui-ux-design',
  'ui/ux design': 'ui-ux-design',
  'ui design': 'ui-ux-design',
  'ux design': 'ui-ux-design',
  'product design': 'ui-ux-design',
  'figma': 'ui-ux-design',

  // Languages
  'spanish': 'spanish',
  'spanish language': 'spanish',
  'conversational spanish': 'spanish',

  'french': 'french',
  'french language': 'french',

  'german': 'german',
  'german language': 'german',

  'japanese': 'japanese',
  'japanese language': 'japanese',

  'english': 'english',
  'spoken english': 'english',
  'business english': 'english',

  // Communication & Business
  'public speaking': 'public-speaking',
  'presentation skills': 'public-speaking',
  'speech': 'public-speaking',

  'digital marketing': 'digital-marketing',
  'marketing': 'digital-marketing',
  'seo': 'digital-marketing',
  'social media marketing': 'digital-marketing',

  // Music & Creative
  'guitar': 'guitar',
  'acoustic guitar': 'guitar',
  'electric guitar': 'guitar',

  'piano': 'piano',
  'keyboard': 'piano',

  'photography': 'photography',
  'digital photography': 'photography',
  'portrait photography': 'photography',
};

export function normalizeSkillName(name: string): string {
  if (!name) return '';
  const cleaned = name.trim().toLowerCase().replace(/[^a-z0-9\s/]/g, '').replace(/\s+/g, ' ');
  if (ALIAS_MAP[cleaned]) {
    return ALIAS_MAP[cleaned];
  }
  // Try direct match without slashes
  const noSlash = cleaned.replace(/\//g, ' ');
  if (ALIAS_MAP[noSlash]) {
    return ALIAS_MAP[noSlash];
  }
  // Fallback slugification
  return cleaned.replace(/\s+/g, '-');
}

export function areSkillsCompatible(skillA: string, skillB: string): { matches: boolean; score: number } {
  const normA = normalizeSkillName(skillA);
  const normB = normalizeSkillName(skillB);

  if (normA === normB) {
    return { matches: true, score: 1.0 };
  }

  // Token-level comparison
  const tokensA = new Set(skillA.toLowerCase().split(/\s+/));
  const tokensB = new Set(skillB.toLowerCase().split(/\s+/));
  const intersection = new Set([...tokensA].filter(x => tokensB.has(x)));
  const union = new Set([...tokensA, ...tokensB]);

  const jaccard = union.size > 0 ? intersection.size / union.size : 0;
  if (jaccard >= 0.5) {
    return { matches: true, score: 0.85 };
  }

  if (normA.includes(normB) || normB.includes(normA)) {
    return { matches: true, score: 0.75 };
  }

  return { matches: false, score: 0 };
}
