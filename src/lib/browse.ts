// World2Web override (see @world2web/site's README, "Add to the site without taking it over"):
// adds a Sessions entry to a world's Browse panel when that world has a session list, right after
// Player Journals (the same posts by game rather than by character), or last if there's no such
// section.
import type { BrowseItem } from "@world2web/site/browse";
import { playedSessions, sessionsRoute } from "./sessions";

export async function customizeBrowse(world: string, items: BrowseItem[]): Promise<BrowseItem[]> {
  if (!playedSessions(world).length) return items;
  const sessions: BrowseItem = { title: "Sessions", href: sessionsRoute(world) };
  const journals = items.findIndex((item) => item.title === "Player Journals");
  return journals === -1
    ? [...items, sessions]
    : [...items.slice(0, journals + 1), sessions, ...items.slice(journals + 1)];
}
