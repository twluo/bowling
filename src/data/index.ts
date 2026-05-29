// Aggregated data entry point for all session JSON files in this directory.
// Components can import from `src/data` to get the assembled GameData.

import type { GameData, GameSession } from "../utils/bowling";

// Eagerly import all JSON files in this directory. Each JSON file should
// export a default GameSession object.
const modules = import.meta.glob("./*.json", { eager: true }) as Record<
  string,
  { default: GameSession }
>;

// Collect sessions and sort by date (newest first) so consumers get a
// predictable ordering consistent with the rest of the app.
const sessions: GameSession[] = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => (a.Date > b.Date ? -1 : 1));

export const Games = sessions;
export const data: GameData = { Games: sessions };

export default data;
