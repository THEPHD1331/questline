import type { MotivationPopupData, RankTier, Task } from '../types.ts';

export const DEMO_EMAIL = 'demo@mail.com';
export const DEMO_PASSWORD = 'Admin@123';

export const RANK_TIERS: RankTier[] = [
  { name: 'Apprentice', minLevel: 1, maxLevel: 5, title: 'Wandering Blade', accent: '#38bdf8' },
  { name: 'Builder', minLevel: 6, maxLevel: 15, title: 'Iron Discipline', accent: '#22d3ee' },
  { name: 'Practitioner', minLevel: 16, maxLevel: 30, title: 'Steel Resolve', accent: '#2dd4bf' },
  { name: 'Artisan', minLevel: 31, maxLevel: 50, title: 'Three-Sword Flow', accent: '#10b981' },
  { name: 'Master', minLevel: 51, maxLevel: 75, title: 'Demon Aura', accent: '#00ff9d' },
  { name: 'Virtuoso', minLevel: 76, maxLevel: 99, title: 'Storm Breaker', accent: '#00f0ff' },
  { name: 'Paragon', minLevel: 100, maxLevel: 100, title: 'King of Hell', accent: '#a7f3d0' },
];

// Each level requires 150 EXP so progress feels snappy, rewarding, and competitive.
// Level 100 cap at 14,850 EXP.
export const EXP_PER_LEVEL = 150;
export const MAX_LEVEL = 100;

export function getLevelInfo(totalExp: number) {
  const safeExp = Math.max(0, totalExp);
  const rawLevel = Math.floor(safeExp / EXP_PER_LEVEL) + 1;
  const level = Math.min(MAX_LEVEL, rawLevel);
  const expIntoLevel = level === MAX_LEVEL ? EXP_PER_LEVEL : safeExp % EXP_PER_LEVEL;
  const expForNext = EXP_PER_LEVEL;
  const progressPercent = level === MAX_LEVEL ? 100 : Math.round((expIntoLevel / expForNext) * 100);
  const rank =
    RANK_TIERS.find((tier) => level >= tier.minLevel && level <= tier.maxLevel) ?? RANK_TIERS[0];

  return {
    level,
    rank,
    expIntoLevel,
    expForNext,
    progressPercent,
    totalExp: safeExp,
    isMaxLevel: level === MAX_LEVEL,
  };
}

const quests: [string, string, 'C' | 'B' | 'A' | 'S', string, string][] = [
  ['curl', 'Arms', 'C', 'Biceps curls', 'Practice two short sets of slow curls with light resistance.'],
  ['triceps', 'Arms', 'B', 'Triceps extensions', 'Complete three controlled sets of band extensions and log the resistance.'],
  ['arms', 'Arms', 'A', 'Arm supersets', 'Alternate hammer curls and triceps extensions for three rounds.'],
  ['arm-tempo', 'Arms', 'S', 'Tempo challenge', 'Combine three curl variations with slow lowering phases. Track consistency across sets.'],
  ['lunge', 'Legs', 'B', 'Reverse lunges', 'Alternate legs for three sets and record reps on each side.'],
  ['split', 'Legs', 'A', 'Split squat practice', 'Complete three sets per leg, matching depth on both sides.'],
  ['legs', 'Legs', 'S', 'Lower body circuit', 'Combine squats, step-ups and glute bridges. Record your time for three rounds.'],
  ['wall', 'Chest', 'C', 'Wall push-ups', 'Practice two sets of wall push-ups at a steady pace.'],
  ['press', 'Chest', 'A', 'Floor press', 'Perform three controlled sets and record weight and reps.'],
  ['chest', 'Chest', 'S', 'Push-up ladder', 'Build a ladder of incline, standard and paused push-ups. Log each variation.'],
  ['walk', 'Cardio', 'C', 'Brisk walk', 'Walk for ten minutes at a comfortable pace.'],
  ['retract', 'Back', 'C', 'Scapular squeezes', 'Practice two sets of shoulder blade squeezes with a pause.'],
  ['row', 'Back', 'B', 'Band rows', 'Complete three sets of rows with a brief pause on every pull.'],
  ['pull', 'Back', 'S', 'Pulling circuit', 'Alternate rows, assisted pull-ups and reverse flyes for three rounds.'],
  ['slides', 'Shoulder', 'C', 'Wall slides', 'Complete two sets of slow wall slides within a comfortable range.'],
  ['raises', 'Shoulder', 'B', 'Lateral raises', 'Perform three sets with light resistance and controlled lowering.'],
  ['overhead', 'Shoulder', 'A', 'Shoulder press', 'Complete three sets of presses and compare reps across sets.'],
  ['shoulder', 'Shoulder', 'S', 'Shoulder circuit', 'Combine presses, lateral raises and rear delt flyes. Record each round.'],
  ['balance', 'Misc', 'A', 'Balance and core', 'Combine bird dogs, dead bugs and single-leg balances for three rounds.'],
  ['stability', 'Misc', 'S', 'Core stability circuit', 'Alternate side planks, hollow holds and mountain climbers for three rounds.'],
];
const study: typeof quests = [
  ['endpoint', 'Backend', 'C', 'Build a JSON endpoint', 'Return a list of books and verify the status code and content type.'],
  ['paging', 'Backend', 'B', 'Paginate an API', 'Implement cursor pagination and test the final page.'],
  ['worker', 'Backend', 'A', 'Background jobs', 'Build a worker with bounded retries and test duplicate deliveries.'],
  ['array', 'DSA', 'C', 'Two pointers', 'Reverse an array in place and explain the space complexity.'],
  ['window', 'DSA', 'B', 'Sliding window', 'Find the longest substring without repeating characters. Test edge cases.'],
  ['paths', 'DSA', 'S', 'Shortest paths', 'Implement Dijkstra with a priority queue and test disconnected graphs.'],
  ['class', 'LLD', 'C', 'Model a library', 'Sketch classes for books, members and loans. Define their responsibilities.'],
  ['strategy', 'LLD', 'B', 'Pricing strategies', 'Implement two interchangeable discount rules with unit tests.'],
  ['parking', 'LLD', 'A', 'Parking lot design', 'Model vehicle types, allocation, ticketing and payment interfaces.'],
  ['booking', 'LLD', 'S', 'Concurrent reservations', 'Model seat holds and expiry. Write a test for competing bookings.'],
  ['request', 'HLD', 'C', 'Trace a request', 'Diagram the steps from browser to load balancer, service and database.'],
  ['cache', 'HLD', 'B', 'Cache design', 'Design a cache for product pages and explain invalidation.'],
  ['records', 'Java', 'C', 'Java records', 'Replace a data class with a record and test equality.'],
  ['threads', 'Java', 'S', 'Java concurrency', 'Build a bounded job queue and test cancellation and graceful shutdown.'],
  ['join', 'Database', 'C', 'Join two tables', 'List customers with no orders using a left join.'],
  ['transaction', 'Database', 'A', 'Isolation levels', 'Use two local sessions to compare read committed and repeatable read.'],
  ['partition', 'Database', 'S', 'Partitioning lab', 'Partition a sample event table by month and compare query plans.'],
  ['form', 'Frontend', 'C', 'Accessible form', 'Build a labelled sign-up form and test keyboard navigation.'],
  ['filter', 'Frontend', 'B', 'React filters', 'Build a searchable list with category filters and an empty state.'],
  ['loading', 'Frontend', 'A', 'Async dashboard', 'Build loading, error and retry states. Cancel stale fetches.'],
  ['virtual', 'Frontend', 'S', 'Virtualized table', 'Render a large dataset with windowing and measure scrolling performance.'],
];

function ranked(rows: typeof quests, category: Task['category']): Task[] {
  return rows.map(([key, tag, rank, title, description]) => ({
    id: category + '-' + key, title, description, category, tag,
    difficulty: `${rank}-RANK` as const,
    exp: {C:35, B:55, A:80, S:105}[rank],
    estimatedTime: {C:'10 min', B:'20 min', A:'35 min', S:'50 min'}[rank],
  }));
}

export const INITIAL_TASKS: Task[] = [
  // PHYSICAL GROWTH
  {
    id: 'phys-pushups',
    title: '100 Pushups Gauntlet',
    description: 'Complete 4 sets of 25 strict chest-to-floor pushups with 60s rest.',
    category: 'physical',
    tag: 'Chest',
    difficulty: 'B-RANK',
    exp: 60,
    estimatedTime: '15 min',
  },
  {
    id: 'phys-jumps',
    title: 'Explosive Jump Squats',
    description: '5 sets of 20 plyometric jump squats focusing on soft landings and max height.',
    category: 'physical',
    tag: 'Legs',
    difficulty: 'C-RANK',
    exp: 45,
    estimatedTime: '12 min',
  },
  {
    id: 'phys-running',
    title: '5K Tempo Run',
    description: 'Run 5 kilometers at a disciplined, steady pace. No walking breaks.',
    category: 'physical',
    tag: 'Cardio',
    difficulty: 'A-RANK',
    exp: 90,
    estimatedTime: '30 min',
  },
  {
    id: 'phys-pullups',
    title: '50 Pull-ups / Dead Hangs',
    description: 'Accumulate 50 clean pull-ups (or assisted) + 2 minutes total dead hang.',
    category: 'physical',
    tag: 'Back',
    difficulty: 'A-RANK',
    exp: 80,
    estimatedTime: '20 min',
  },
  {
    id: 'phys-sprints',
    title: 'HIIT Sprint Intervals',
    description: '8 rounds of 30s all-out sprints followed by 60s active jog recovery.',
    category: 'physical',
    tag: 'Cardio',
    difficulty: 'S-RANK',
    exp: 110,
    estimatedTime: '20 min',
  },
  {
    id: 'phys-core',
    title: 'Iron Core & Plank Hold',
    description: '3 min cumulative plank hold, 50 leg raises, and 60 Russian twists.',
    category: 'physical',
    tag: 'Misc',
    difficulty: 'C-RANK',
    exp: 43,
    estimatedTime: '12 min',
  },
  {
    id: 'phys-jumprope',
    title: 'Jump Rope Footwork',
    description: '10 minutes of rhythmic skipping with double-under attempts every minute.',
    category: 'physical',
    tag: 'Cardio',
    difficulty: 'B-RANK',
    exp: 55,
    estimatedTime: '10 min',
  },
  {
    id: 'phys-burpees',
    title: '50 Burpee Finisher',
    description: 'Non-stop mental toughness drill. Chest to floor, explosive vertical jump.',
    category: 'physical',
    tag: 'Misc',
    difficulty: 'B-RANK',
    exp: 65,
    estimatedTime: '10 min',
  },

  // CAREER GROWTH (2 YOE Java / Spring / Oracle)
  {
    id: 'car-microservices',
    title: 'Microservices Decomposition',
    description: 'Design service boundaries, API Gateway routing, and Saga pattern for an order system.',
    category: 'career',
    tag: 'HLD',
    difficulty: 'A-RANK',
    exp: 95,
    estimatedTime: '45 min',
  },
  {
    id: 'car-distributed',
    title: 'Distributed Systems & CAP',
    description: 'Master CAP theorem, eventual consistency, leader election, and distributed locks.',
    category: 'career',
    tag: 'HLD',
    difficulty: 'S-RANK',
    exp: 120,
    estimatedTime: '60 min',
  },
  {
    id: 'car-sysdesign',
    title: 'System Design: Rate Limiter',
    description: 'Architect a token bucket / sliding window rate limiter with Redis and Spring Boot.',
    category: 'career',
    tag: 'HLD',
    difficulty: 'A-RANK',
    exp: 100,
    estimatedTime: '50 min',
  },
  {
    id: 'car-dsa',
    title: 'DSA: Trees, Graphs & DP',
    description: 'Solve 3 medium problems: BFS/DFS traversal, shortest path, and 1D dynamic programming.',
    category: 'career',
    tag: 'DSA',
    difficulty: 'A-RANK',
    exp: 93,
    estimatedTime: '60 min',
  },
  {
    id: 'car-oracle',
    title: 'Oracle SQL & Indexing Lab',
    description: 'Analyze EXPLAIN PLAN, create composite B-Tree indexes, and tune a slow join query.',
    category: 'career',
    tag: 'Database',
    difficulty: 'B-RANK',
    exp: 75,
    estimatedTime: '40 min',
  },
  {
    id: 'car-spring-sec',
    title: 'Spring Security & OAuth2',
    description: 'Implement stateless JWT refresh tokens and role-based method security in Spring Boot 3.',
    category: 'career',
    tag: 'Java',
    difficulty: 'B-RANK',
    exp: 73,
    estimatedTime: '45 min',
  },
  {
    id: 'car-jvm',
    title: 'JVM Internals & GC Tuning',
    description: 'Study heap generations, G1GC vs ZGC tradeoffs, and Java 21 virtual threads.',
    category: 'career',
    tag: 'Java',
    difficulty: 'A-RANK',
    exp: 88,
    estimatedTime: '40 min',
  },
  {
    id: 'car-kafka',
    title: 'Event-Driven Kafka Flows',
    description: 'Implement idempotent consumers, dead-letter queues, and partition key strategy.',
    category: 'career',
    tag: 'Backend',
    difficulty: 'S-RANK',
    exp: 115,
    estimatedTime: '55 min',
  },
  ...ranked(quests, 'physical'),
  ...ranked(study, 'career'),
];

export const ZORO_QUOTES: Omit<MotivationPopupData, 'id' | 'type'>[] = [
  {
    title: 'NOTHING HAPPENED',
    quote: 'When the world shoves you around, you just gotta stand up and shove back.',
    subtext: 'Discipline beats motivation every single morning.',
  },
  {
    title: 'THREE-SWORD FOCUS',
    quote: 'If you can’t even protect your own goals, then what are you training for?',
    subtext: 'Lock in. Finish the next quest without excuses.',
  },
  {
    title: 'ONLY THE STRONG',
    quote: 'A scar on the back is a swordsman’s shame. Never retreat from a hard day.',
    subtext: 'Complete one S-Rank task today and pull ahead.',
  },
  {
    title: 'RELENTLESS GRIND',
    quote: 'I don’t care what the society says. I’ve never regretted doing anything.',
    subtext: 'Every rep and every system design note compounds.',
  },
  {
    title: 'UNBREAKABLE WILL',
    quote: 'If I die here, then I’m a man that could only make it this far.',
    subtext: 'Push past the comfort zone. Level up.',
  },
  {
    title: 'SHARPEN THE BLADE',
    quote: 'Before you worry about the grand line, master the strike in front of you.',
    subtext: 'Small daily EXP builds Paragon rank.',
  },
];

export function getRandomQuote() {
  return ZORO_QUOTES[Math.floor(Math.random() * ZORO_QUOTES.length)];
}
