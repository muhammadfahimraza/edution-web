/**
 * Central query-key factory for Edu Station web.
 * Keep keys hierarchical so invalidation stays precise and scalable.
 */
export const queryKeys = {
  root: ['edution'] as const,
  auth: {
    all: ['edution', 'auth'] as const,
    session: () => ['edution', 'auth', 'session'] as const,
  },
  schools: {
    all: ['edution', 'schools'] as const,
    detail: (slug: string) => ['edution', 'schools', slug] as const,
    branding: (slug: string) => ['edution', 'schools', slug, 'branding'] as const,
    academicYears: (slug: string) =>
      ['edution', 'schools', slug, 'academic-years'] as const,
    students: (slug: string, filters?: Record<string, unknown>) =>
      ['edution', 'schools', slug, 'students', filters ?? {}] as const,
    teachers: (slug: string, filters?: Record<string, unknown>) =>
      ['edution', 'schools', slug, 'teachers', filters ?? {}] as const,
    classes: (slug: string) => ['edution', 'schools', slug, 'classes'] as const,
    importErrors: (slug: string, filters?: Record<string, unknown>) =>
      ['edution', 'schools', slug, 'import-errors', filters ?? {}] as const,
    parentExceptions: (slug: string, filters?: Record<string, unknown>) =>
      ['edution', 'schools', slug, 'parent-exceptions', filters ?? {}] as const,
  },
  parent: {
    all: ['edution', 'parent'] as const,
    children: () => ['edution', 'parent', 'children'] as const,
  },
  student: {
    all: ['edution', 'student'] as const,
    dashboard: () => ['edution', 'student', 'dashboard'] as const,
  },
  teacher: {
    all: ['edution', 'teacher'] as const,
    me: (slug: string) => ['edution', 'teacher', slug, 'me'] as const,
    dashboard: (slug: string) =>
      ['edution', 'teacher', slug, 'dashboard'] as const,
    classes: (slug: string) =>
      ['edution', 'teacher', slug, 'classes'] as const,
    homework: (slug: string, filters?: Record<string, unknown>) =>
      ['edution', 'teacher', slug, 'homework', filters ?? {}] as const,
    submissions: (slug: string, filters?: Record<string, unknown>) =>
      ['edution', 'teacher', slug, 'submissions', filters ?? {}] as const,
    roster: (slug: string, filters?: Record<string, unknown>) =>
      ['edution', 'teacher', slug, 'roster', filters ?? {}] as const,
    announcements: (slug: string) =>
      ['edution', 'teacher', slug, 'announcements'] as const,
    timetable: (slug: string) =>
      ['edution', 'teacher', slug, 'timetable'] as const,
  },
  chat: {
    all: ['edution', 'chat'] as const,
    channels: () => ['edution', 'chat', 'channels'] as const,
    messages: (channelId: string) =>
      ['edution', 'chat', 'messages', channelId] as const,
    policy: (slug: string) => ['edution', 'chat', 'policy', slug] as const,
    reports: (slug: string) => ['edution', 'chat', 'reports', slug] as const,
  },
  admin: {
    all: ['edution', 'admin'] as const,
    dashboard: () => ['edution', 'admin', 'dashboard'] as const,
    schools: (filters?: Record<string, unknown>) =>
      ['edution', 'admin', 'schools', filters ?? {}] as const,
    slugAvailable: (slug: string) =>
      ['edution', 'admin', 'slug', slug] as const,
    rewards: () => ['edution', 'admin', 'rewards'] as const,
    fulfillment: (status?: string) =>
      ['edution', 'admin', 'fulfillment', status ?? 'all'] as const,
    leaderboards: () => ['edution', 'admin', 'leaderboards'] as const,
    gamesPacks: () => ['edution', 'admin', 'games', 'packs'] as const,
    gamePack: (packId: string) =>
      ['edution', 'admin', 'games', 'pack', packId] as const,
    featureFlags: () => ['edution', 'admin', 'feature-flags'] as const,
    smsHealth: () => ['edution', 'admin', 'sms-health'] as const,
    moderation: (status?: string) =>
      ['edution', 'admin', 'moderation', status ?? 'all'] as const,
    userSearch: (q: string) =>
      ['edution', 'admin', 'users', 'search', q] as const,
    visits: (filters?: Record<string, unknown>) =>
      ['edution', 'admin', 'visits', filters ?? {}] as const,
    fieldStaff: () => ['edution', 'admin', 'field-staff'] as const,
    appConfig: () => ['edution', 'admin', 'config', 'app'] as const,
  },
  field: {
    all: ['edution', 'field'] as const,
    me: () => ['edution', 'field', 'me'] as const,
    visits: (date?: string) =>
      ['edution', 'field', 'visits', date ?? 'today'] as const,
    visit: (visitId: string) =>
      ['edution', 'field', 'visit', visitId] as const,
    students: (visitId: string, classSectionId: string) =>
      ['edution', 'field', 'students', visitId, classSectionId] as const,
  },
  config: {
    all: ['edution', 'config'] as const,
    app: () => ['edution', 'config', 'app'] as const,
    legal: (slug: string) => ['edution', 'config', 'legal', slug] as const,
  },
  games: {
    all: ['edution', 'games'] as const,
    settings: (slug: string) =>
      ['edution', 'games', 'settings', slug] as const,
    packs: (slug: string) => ['edution', 'games', 'packs', slug] as const,
    pack: (slug: string, packId: string) =>
      ['edution', 'games', 'pack', slug, packId] as const,
  },
  learn: {
    all: ['edution', 'learn'] as const,
    settings: (slug: string) =>
      ['edution', 'learn', 'settings', slug] as const,
    packs: (slug: string) => ['edution', 'learn', 'packs', slug] as const,
    pack: (slug: string, packId: string) =>
      ['edution', 'learn', 'pack', slug, packId] as const,
    adminSubjects: () => ['edution', 'learn', 'admin', 'subjects'] as const,
    adminVideos: (status?: string) =>
      ['edution', 'learn', 'admin', 'videos', status ?? 'all'] as const,
    adminSpotlight: () => ['edution', 'learn', 'admin', 'spotlight'] as const,
    adminAllowlist: () => ['edution', 'learn', 'admin', 'allowlist'] as const,
  },
  analytics: {
    all: ['edution', 'analytics'] as const,
    filters: (slug: string) =>
      ['edution', 'analytics', slug, 'filters'] as const,
    dashboard: (slug: string, filters?: Record<string, unknown>) =>
      ['edution', 'analytics', slug, 'dashboard', filters ?? {}] as const,
    homework: (slug: string, filters?: Record<string, unknown>) =>
      ['edution', 'analytics', slug, 'homework', filters ?? {}] as const,
    attendance: (slug: string, filters?: Record<string, unknown>) =>
      ['edution', 'analytics', slug, 'attendance', filters ?? {}] as const,
    engagement: (slug: string, filters?: Record<string, unknown>) =>
      ['edution', 'analytics', slug, 'engagement', filters ?? {}] as const,
    visits: (slug: string, filters?: Record<string, unknown>) =>
      ['edution', 'analytics', slug, 'visits', filters ?? {}] as const,
    classHealth: (slug: string, filters?: Record<string, unknown>) =>
      ['edution', 'analytics', slug, 'class-health', filters ?? {}] as const,
    atRisk: (slug: string, filters?: Record<string, unknown>) =>
      ['edution', 'analytics', slug, 'at-risk', filters ?? {}] as const,
    parentEngagement: (slug: string, filters?: Record<string, unknown>) =>
      ['edution', 'analytics', slug, 'parent-engagement', filters ?? {}] as const,
    timetable: (slug: string) =>
      ['edution', 'analytics', slug, 'timetable'] as const,
    tickets: (slug: string) =>
      ['edution', 'analytics', slug, 'tickets'] as const,
    chatActivity: (slug: string) =>
      ['edution', 'analytics', slug, 'chat-activity'] as const,
    announcements: (slug: string) =>
      ['edution', 'analytics', slug, 'announcements'] as const,
  },
  tickets: {
    all: ['edution', 'tickets'] as const,
    school: (slug: string) => ['edution', 'tickets', 'school', slug] as const,
    detail: (slug: string, ticketId: string) =>
      ['edution', 'tickets', 'detail', slug, ticketId] as const,
    adminDetail: (ticketId: string) =>
      ['edution', 'tickets', 'admin', ticketId] as const,
    escalated: () => ['edution', 'tickets', 'escalated'] as const,
  },
  notifications: {
    all: ['edution', 'notifications'] as const,
    list: (filters?: Record<string, unknown>) =>
      ['edution', 'notifications', 'list', filters ?? {}] as const,
  },
  rewards: {
    all: ['edution', 'rewards'] as const,
    principal: {
      points: (slug: string) =>
        ['edution', 'rewards', 'principal', slug, 'points'] as const,
      meritEvents: (slug: string) =>
        ['edution', 'rewards', 'principal', slug, 'merit-events'] as const,
      redemptions: (slug: string) =>
        ['edution', 'rewards', 'principal', slug, 'redemptions'] as const,
      leaderboards: (slug: string, filters?: Record<string, unknown>) =>
        [
          'edution',
          'rewards',
          'principal',
          slug,
          'leaderboards',
          filters ?? {},
        ] as const,
    },
  },
} as const;
