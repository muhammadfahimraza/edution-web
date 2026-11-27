import { apiRequest } from './client';

function schoolPath(slug: string, suffix: string) {
  return `/schools/${encodeURIComponent(slug)}${suffix}`;
}

export type GameContentKind =
  | 'quiz_mcq'
  | 'word'
  | 'memory_pair'
  | 'science_tf'
  | 'gate_prompt'
  | 'wordsearch_puzzle'
  | 'balloon_rule'
  | 'fraction_set'
  | 'typing_word'
  | 'ttt_tip';

export type SchoolGameSettingsDto = {
  schoolId: string;
  quizEnabled: boolean;
  arcadeEnabled: boolean;
  gameEnableOverrides: Record<string, boolean>;
  dailyCapPerGame: number;
  dailyCapGlobal: number;
  pointsMultiplier: number;
  allowProceduralFill: boolean;
};

export type GameContentPackDto = {
  id: string;
  scope: 'platform' | 'school';
  schoolId: string | null;
  title: string;
  description: string;
  gameSlugs: string[];
  status: 'draft' | 'published' | 'archived';
  createdAt: string;
  updatedAt: string;
  _count?: { items: number; assignments: number };
};

export type GameContentItemDto = {
  id: string;
  packId: string;
  contentKind: GameContentKind;
  contentKey: string;
  payload: Record<string, unknown>;
  gradeBands: string[];
  difficulty: 'easy' | 'medium' | 'hard' | null;
  locale: string;
};

export type GameContentPackDetailDto = GameContentPackDto & {
  items: GameContentItemDto[];
  assignments: Array<{
    id: string;
    gradeLabel: string | null;
    classSectionId: string | null;
    gameSlug: string | null;
    priority: number;
    active: boolean;
  }>;
};

export async function getSchoolGameSettings(slug: string) {
  return apiRequest<SchoolGameSettingsDto>(schoolPath(slug, '/games/settings'));
}

export async function updateSchoolGameSettings(
  slug: string,
  patch: Partial<SchoolGameSettingsDto>,
) {
  return apiRequest<SchoolGameSettingsDto>(schoolPath(slug, '/games/settings'), {
    method: 'PATCH',
    body: patch,
  });
}

export async function listSchoolGamePacks(slug: string) {
  return apiRequest<{ packs: GameContentPackDto[] }>(
    schoolPath(slug, '/games/packs'),
  );
}

export async function createSchoolGamePack(
  slug: string,
  input: { title: string; description?: string; gameSlugs: string[] },
) {
  return apiRequest<GameContentPackDto>(schoolPath(slug, '/games/packs'), {
    method: 'POST',
    body: input,
  });
}

export async function getSchoolGamePack(slug: string, packId: string) {
  return apiRequest<GameContentPackDetailDto>(
    schoolPath(slug, `/games/packs/${packId}`),
  );
}

export async function addSchoolGamePackItems(
  slug: string,
  packId: string,
  items: Array<{
    contentKind: GameContentKind;
    contentKey?: string;
    payload: Record<string, unknown>;
    gradeBands?: string[];
    difficulty?: 'easy' | 'medium' | 'hard';
  }>,
) {
  return apiRequest<{ count: number }>(
    schoolPath(slug, `/games/packs/${packId}/items`),
    { method: 'POST', body: { items } },
  );
}

export async function publishSchoolGamePack(slug: string, packId: string) {
  return apiRequest<GameContentPackDto>(
    schoolPath(slug, `/games/packs/${packId}/publish`),
    { method: 'POST', body: {} },
  );
}

export async function assignSchoolGamePack(
  slug: string,
  packId: string,
  input: {
    gradeLabel?: string;
    classSectionId?: string;
    gameSlug?: string;
    priority?: number;
  },
) {
  return apiRequest(
    schoolPath(slug, `/games/packs/${packId}/assignments`),
    { method: 'POST', body: input },
  );
}

export async function previewSchoolGameContent(
  slug: string,
  input: {
    gameSlug: string;
    classSectionId?: string;
    gradeLabel?: string;
    difficulty?: 'easy' | 'medium' | 'hard';
  },
) {
  return apiRequest<{ items: unknown[] }>(schoolPath(slug, '/games/preview'), {
    method: 'POST',
    body: input,
  });
}

export async function listAdminGamePacks() {
  return apiRequest<{ packs: GameContentPackDto[] }>('/admin/games/packs');
}

export async function createAdminGamePack(input: {
  title: string;
  description?: string;
  gameSlugs: string[];
}) {
  return apiRequest<GameContentPackDto>('/admin/games/packs', {
    method: 'POST',
    body: input,
  });
}

export async function getAdminGamePack(packId: string) {
  return apiRequest<GameContentPackDetailDto>(`/admin/games/packs/${packId}`);
}

export async function addAdminGamePackItems(
  packId: string,
  items: Array<{
    contentKind: GameContentKind;
    contentKey?: string;
    payload: Record<string, unknown>;
  }>,
) {
  return apiRequest<{ count: number }>(`/admin/games/packs/${packId}/items`, {
    method: 'POST',
    body: { items },
  });
}

export async function publishAdminGamePack(packId: string) {
  return apiRequest<GameContentPackDto>(`/admin/games/packs/${packId}/publish`, {
    method: 'POST',
    body: {},
  });
}

export async function seedAdminGameDefaults() {
  return apiRequest<{ ok: boolean; message?: string }>(
    '/admin/games/seed-defaults',
    { method: 'POST', body: {} },
  );
}

export const GAME_SLUG_OPTIONS = [
  { slug: 'game-math-sprint', label: 'Math Sprint' },
  { slug: 'game-science-buzz', label: 'Science Buzz' },
  { slug: 'game-vocab-dash', label: 'Vocab Dash' },
  { slug: 'game-ict-logic', label: 'ICT Logic' },
  { slug: 'game-wordsearch', label: 'Word Search' },
  { slug: 'game-hangman', label: 'Hangman' },
  { slug: 'game-spelling', label: 'Spelling Tap' },
  { slug: 'game-memory', label: 'Memory Match' },
  { slug: 'game-velocity-type', label: 'Velocity Type' },
  { slug: 'game-snake', label: 'Study Snake' },
  { slug: 'game-flappy-science', label: 'Flappy Science' },
  { slug: 'game-gate-runner', label: 'Gate Runner' },
  { slug: 'game-pop-balloon', label: 'Pop Balloon' },
  { slug: 'game-tictactoe', label: 'Tic-Tac-Toe' },
  { slug: 'game-grid-lock', label: 'Grid Lock' },
] as const;
