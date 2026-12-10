export const queryKeys = {
  user: {
    all: ["user"] as const,
    me: ["user", "me"] as const,
    profiles: ["user", "profile"] as const,
    profile: (slug: string) => ["user", "profile", slug] as const,
  },
  spaces: {
    all: ["spaces"] as const,
    list: ["spaces", "list"] as const,
    stats: (spaceId: string) => ["spaces", "stats", spaceId] as const,
    logs: (spaceId: string) => ["spaces", "logs", spaceId] as const,
    members: (spaceId: string) => ["spaces", "members", spaceId] as const,
  },
  notes: {
    all: ["notes"] as const,
    list: (spaceId: string) => ["notes", "list", spaceId] as const,
    categories: ["notes", "categories"] as const,
  },
  encyclopedia: {
    all: ["encyclopedia"] as const,
    list: (spaceId: string, topic: string) =>
      ["encyclopedia", "list", spaceId, topic] as const,
    recent: (spaceId: string) =>
      ["encyclopedia", "recent", spaceId] as const,
    categories: (topic: string) =>
      ["encyclopedia", "categories", topic] as const,
    topics: ["encyclopedia", "topics"] as const,
    stats: (spaceId: string) => ["encyclopedia", "stats", spaceId] as const,
  },
} as const;
