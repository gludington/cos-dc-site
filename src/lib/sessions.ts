// The campaign's session list: content/worlds/<world>/discord2web/sessions.json, written by
// discord2web from the DM's schedule posts in Discord. Each session lists the posts (by
// foundryUuid) that cover it. This site's own file, not a World2Web override.

export interface Session {
  /** YYYY-MM-DD. */
  date: string;
  /** null for a cancelled date. */
  number: number | null;
  /** Plain text, or null until the DM names the session. */
  name: string | null;
  nameHtml: string | null;
  subtitle: string | null;
  /** What was in brackets after the date: "bonus session", "no Lirne"... */
  note: string | null;
  cancelled: boolean;
  /** foundryUuids of the posts covering it, oldest first. */
  posts: string[];
}

export interface PlayedSession extends Session {
  number: number;
}

const files = import.meta.glob<{ sessions: Session[] }>("/content/worlds/*/discord2web/sessions.json", {
  eager: true,
  import: "default",
});

/**
 * Every session on the list, oldest first. Empty for a world without one. discord2web leaves
 * cancelled dates out; pages use `playedSessions`, which would drop any that slipped in.
 */
export function getSessions(world: string): Session[] {
  return files[`/content/worlds/${world}/discord2web/sessions.json`]?.sessions ?? [];
}

/** The sessions actually played, oldest first. */
export function playedSessions(world: string): PlayedSession[] {
  return getSessions(world).filter((s): s is PlayedSession => !s.cancelled && s.number !== null);
}

/** Worlds that have a session list. */
export function worldsWithSessions(): string[] {
  return Object.keys(files)
    .map((path) => path.split("/")[3])
    .filter((world) => playedSessions(world).length > 0);
}

/** The sessions a post covers, by its foundryUuid. */
export function sessionsForPost(world: string, postUuid: string): PlayedSession[] {
  return playedSessions(world).filter((s) => s.posts.includes(postUuid));
}

export const sessionsRoute = (world: string) => `/${world}/sessions/`;
export const sessionRoute = (world: string, number: number) => `/${world}/sessions/${number}/`;

/** "Session 42". */
export const sessionLabel = (s: { number: number }) => `Session ${s.number}`;

/** "August 16, 2026". Dates are calendar days, so no time zone shifts them. */
export function sessionDate(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });
}

/** Authors on the Sessions pages go in alphabetical order (accents ignored, so Lirnë sorts as Lirne). */
export function compareAuthors(a: string, b: string): number {
  return a.localeCompare(b, "en", { sensitivity: "base" });
}
