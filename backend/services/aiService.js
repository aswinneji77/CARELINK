// AI SERVICE - classifies the problem description into an assistance category.
//
// IMPORTANT: AI only decides WHAT help is needed (category).
// WHO can help is decided by matchingService.js using location + availability.
// This is NOT medical diagnosis.
//
// To use a real AI API later: write classifyWithRealAI(description) below,
// set AI_PROVIDER=openai (or similar) in .env, and the rest of the app keeps working.

const RULES = [
  { category: 'Puncture / Tyre Problem', keywords: ['puncture', 'flat tyre', 'flat tire', 'tyre', 'tire', 'wheel', 'punctured'] },
  { category: 'Battery Problem', keywords: ['battery', 'dead battery', 'jump start', 'jumpstart', 'charge', 'not charging'] },
  { category: 'Vehicle Breakdown', keywords: ['car', 'bike', 'scooter', 'vehicle', 'engine', 'auto', 'stopped', "won't start", 'wont start', 'not starting', 'breakdown', 'broke down', 'overheating', 'brake'] },
  { category: 'Electrical Problem', keywords: ['electricity', 'electric', 'power cut', 'no power', 'light', 'fan', 'switch', 'socket', 'wiring', 'fuse', 'short circuit', 'current'] },
  { category: 'Plumbing Problem', keywords: ['pipe', 'leak', 'leaking', 'tap', 'water', 'plumber', 'drain', 'toilet', 'tank', 'flush', 'blocked', 'clogged'] },
  { category: 'Technical Assistance', keywords: ['laptop', 'computer', 'phone', 'mobile', 'tv', 'television', 'wifi', 'internet', 'router', 'printer', 'app', 'software', 'not working'] },
  { category: 'Home Assistance', keywords: ['groceries', 'shopping', 'cleaning', 'furniture', 'door', 'lock', 'window', 'repair', 'household', 'carry'] },
  { category: 'General Assistance', keywords: ['stay with', 'company', 'alone', 'lonely', 'need help', 'someone to', 'accompany', 'hospital visit', 'walk with'] },
];

// Words that suggest a real medical/life-threatening emergency.
// CARELINK is NOT an emergency service, so we only show a safety warning (no diagnosis).
const URGENT_WORDS = ['chest pain', 'heart attack', 'unconscious', 'not breathing', 'cannot breathe', "can't breathe", 'stroke', 'bleeding', 'fainted', 'seizure', 'fell down', 'fire', 'accident'];

// Simple local keyword classifier (works with no API key)
const classifyLocally = (description) => {
  const text = description.toLowerCase();
  let best = null;
  let bestScore = 0;

  RULES.forEach((rule) => {
    const hits = rule.keywords.filter((word) => text.includes(word)).length;
    if (hits > bestScore) {
      best = rule;
      bestScore = hits;
    }
  });

  if (!best) return { category: 'General Assistance', confidence: 0.3 };
  return { category: best.category, confidence: Math.min(0.55 + bestScore * 0.15, 0.95) };
};

// PLACEHOLDER for a real AI API (not used unless AI_PROVIDER is changed)
// const classifyWithRealAI = async (description) => { /* call your AI API here */ };

exports.classifyProblem = async (description) => {
  const text = String(description || '').toLowerCase();
  const medicalWarning = URGENT_WORDS.some((word) => text.includes(word));

  // if (process.env.AI_PROVIDER === 'openai') { result = await classifyWithRealAI(description); }
  const result = classifyLocally(description);

  return {
    category: result.category,
    confidence: Number(result.confidence.toFixed(2)),
    source: 'local-keyword-classifier',
    medicalWarning,
  };
};
