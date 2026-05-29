// ─── Types ───────────────────────────────────────────────────────────────────

export interface BallInfo {
  pins: number;
  display: string;
  isSplit: boolean;
  isStrike: boolean;
  isSpare: boolean;
  isMiss: boolean;
}

export interface ParsedFrame {
  balls: BallInfo[];
  isStrike: boolean; // true only for frames 1-9
  isSpare: boolean; //  true only for frames 1-9
}

export type PlayerEntry = { Player: string; Score: string[] };
export type GameEntry = { Game: number; Scores: PlayerEntry[] };
export type GameSession = { Date: string; Games: GameEntry[] };
export type GameData = { Games: GameSession[] };

// ─── Parsing ─────────────────────────────────────────────────────────────────

export function parseBalls(frameStr: string): BallInfo[] {
  const balls: BallInfo[] = [];
  let j = 0;
  let prevPins = 0;

  while (j < frameStr.length) {
    const ch = frameStr[j];
    if (ch === undefined) break;

    if (ch === "X") {
      balls.push({
        pins: 10,
        display: "X",
        isSplit: false,
        isStrike: true,
        isSpare: false,
        isMiss: false,
      });
      prevPins = 10;
      j++;
    } else if (ch === "-") {
      balls.push({
        pins: 0,
        display: "-",
        isSplit: false,
        isStrike: false,
        isSpare: false,
        isMiss: true,
      });
      prevPins = 0;
      j++;
    } else if (ch === "/") {
      const pins = 10 - prevPins;
      balls.push({
        pins,
        display: "/",
        isSplit: false,
        isStrike: false,
        isSpare: true,
        isMiss: false,
      });
      prevPins = pins;
      j++;
    } else if (ch >= "0" && ch <= "9") {
      const pins = Number(ch);
      j++;
      const nextCh = frameStr[j];
      const isSplit = nextCh === "s";
      if (isSplit) j++;
      balls.push({ pins, display: ch, isSplit, isStrike: false, isSpare: false, isMiss: false });
      prevPins = pins;
    } else {
      j++;
    }
  }

  return balls;
}

// ─── Scoring ─────────────────────────────────────────────────────────────────

export function computeFrames(scoreStrs: string[]): {
  frames: ParsedFrame[];
  cumulatives: number[];
} {
  const frames: ParsedFrame[] = scoreStrs.map((str, i) => {
    const balls = parseBalls(str);
    const isStrike = i < 9 && balls.length === 1 && (balls[0]?.isStrike ?? false);
    const isSpare = i < 9 && !isStrike && balls.some((b) => b.isSpare);
    return { balls, isStrike, isSpare };
  });

  const allPins = frames.flatMap((f) => f.balls.map((b) => b.pins));
  const cumulatives: number[] = [];
  let pinIdx = 0;
  let running = 0;

  for (let i = 0; i < frames.length; i++) {
    const frame = frames[i];
    if (!frame) continue;
    let score: number;

    if (i < 9) {
      if (frame.isStrike) {
        score = 10 + (allPins[pinIdx + 1] ?? 0) + (allPins[pinIdx + 2] ?? 0);
        pinIdx += 1;
      } else if (frame.isSpare) {
        score = 10 + (allPins[pinIdx + 2] ?? 0);
        pinIdx += 2;
      } else {
        score = frame.balls.reduce((s, b) => s + b.pins, 0);
        pinIdx += frame.balls.length;
      }
    } else {
      score = frame.balls.reduce((s, b) => s + b.pins, 0);
    }

    running += score;
    cumulatives.push(running);
  }

  return { frames, cumulatives };
}

// ─── Player stats ─────────────────────────────────────────────────────────────

export interface PlayerStats {
  name: string;
  gamesPlayed: number;
  avgScore: number;
  maxScore: number;
  /** Average of the player's best 5 games (0 if no games) */
  avgBest5: number;
  /** Average of the player's best 10 games (0 if no games) */
  avgBest10: number;
  /** Average of the player's last 5 games (by date/game order) */
  avgLast5: number;
  /**
   * Strike rate = strikesMade / strikeAttempts.
   * A strike attempt is any ball thrown at a full rack (all 10 pins up):
   *   - Frames 1–9: always 1 attempt per frame (the first ball).
   *   - Frame 10 ball 1: always an attempt.
   *   - Frame 10 ball 2: attempt only if ball 1 was a strike (fresh rack).
   *   - Frame 10 ball 3: attempt if (ball1=X & ball2=X) or (ball1≠X & ball2=/).
   * Max per game = 12 (e.g. punch-out), min = 10.
   */
  strikeRate: number;
  strikesMade: number;
  strikeAttempts: number;
  /**
   * Spare conv = sparesMade / spareAttempts.
   * A spare attempt is any ball thrown at remaining pins (not a fresh rack):
   *   - Frames 1–9: the second ball of every non-strike frame.
   *   - Frame 10 ball 2: attempt if ball 1 was NOT a strike.
   *   - Frame 10 ball 3: attempt if ball 1 WAS a strike and ball 2 was NOT a strike.
   * Max per game = 10 (e.g. no strikes thrown all game).
   */
  spareConvRate: number;
  sparesMade: number;
  spareAttempts: number;
  /** Splits converted / total splits (null if no splits recorded) */
  splitConvRate: number | null;
  splitsConverted: number;
  totalSplits: number;
  /** Gutter balls (0-pin balls) / total balls thrown */
  gutterRate: number;
}

export function computePlayerStats(gameData: GameData): PlayerStats[] {
  const playerMap = new Map<
    string,
    {
      scores: number[];
      gamesList: { score: number; date: string; game: number }[];
      strikesMade: number;
      strikeAttempts: number;
      sparesMade: number;
      spareAttempts: number;
      splitsTotal: number;
      splitsConverted: number;
      gutterBalls: number;
      totalBalls: number;
    }
  >();

  for (const session of gameData.Games) {
    for (const game of session.Games) {
      for (const entry of game.Scores) {
        if (!playerMap.has(entry.Player)) {
          playerMap.set(entry.Player, {
            scores: [],
            gamesList: [],
            strikesMade: 0,
            strikeAttempts: 0,
            sparesMade: 0,
            spareAttempts: 0,
            splitsTotal: 0,
            splitsConverted: 0,
            gutterBalls: 0,
            totalBalls: 0,
          });
        }

        const data = playerMap.get(entry.Player)!;
        const { frames, cumulatives } = computeFrames(entry.Score);
        const score = cumulatives[9] ?? 0;
        data.scores.push(score);
        data.gamesList.push({ score, date: session.Date, game: game.Game });

        // ── Frames 1–9 ────────────────────────────────────────────────────
        for (let i = 0; i < 9 && i < frames.length; i++) {
          const frame = frames[i]!;

          // Every frame has exactly one strike attempt (the first ball)
          data.strikeAttempts++;
          if (frame.isStrike) {
            data.strikesMade++;
          } else {
            // Non-strike frame → one spare attempt (the second ball)
            data.spareAttempts++;
            if (frame.isSpare) data.sparesMade++;
          }

          // Split tracking
          if (frame.balls[0]?.isSplit) {
            data.splitsTotal++;
            if (frame.balls[1]?.isSpare) data.splitsConverted++;
          }

          // Gutter / total balls
          for (const ball of frame.balls) {
            data.totalBalls++;
            if (ball.isMiss) data.gutterBalls++;
          }
        }

        // ── Frame 10 ──────────────────────────────────────────────────────
        const f10 = frames[9];
        if (f10) {
          const b = f10.balls;
          const b0 = b[0];
          const b1 = b[1];
          const b2 = b[2];

          // Ball 1: always a strike attempt (full rack)
          data.strikeAttempts++;
          if (b0?.isStrike) data.strikesMade++;
          if (b0?.isSplit) {
            data.splitsTotal++;
            if (b1?.isSpare) data.splitsConverted++;
          }

          // Ball 2
          if (b1) {
            if (b0?.isStrike) {
              // After a strike: fresh rack → strike attempt
              data.strikeAttempts++;
              if (b1.isStrike) data.strikesMade++;
              if (b1.isSplit) {
                data.splitsTotal++;
                if (b2?.isSpare) data.splitsConverted++;
              }
            } else {
              // After a non-strike: remaining pins → spare attempt
              data.spareAttempts++;
              if (b1.isSpare) data.sparesMade++;
            }
          }

          // Ball 3
          if (b2) {
            if (b0?.isStrike && b1?.isStrike) {
              // XX→ fresh rack → strike attempt
              data.strikeAttempts++;
              if (b2.isStrike) data.strikesMade++;
            } else if (b0?.isStrike && b1 && !b1.isStrike) {
              // X then non-strike → remaining pins → spare attempt
              data.spareAttempts++;
              if (b2.isSpare) data.sparesMade++;
            } else if (!b0?.isStrike && b1?.isSpare) {
              // Non-strike then spare → fresh rack fill ball → strike attempt
              data.strikeAttempts++;
              if (b2.isStrike) data.strikesMade++;
            }
          }

          // Gutter / total balls for frame 10
          for (const ball of f10.balls) {
            data.totalBalls++;
            if (ball.isMiss) data.gutterBalls++;
          }
        }
      }
    }
  }

  const result: PlayerStats[] = [];
  for (const [name, data] of playerMap) {
    const gamesPlayed = data.scores.length;
    const totalScore = data.scores.reduce((s, v) => s + v, 0);

    // Best X averages
    const bestScoresDesc = [...data.scores].sort((a, b) => b - a);
    const take = (arr: number[], n: number) => arr.slice(0, n);
    const avg = (arr: number[]) =>
      arr.length > 0 ? arr.reduce((s, v) => s + v, 0) / arr.length : 0;

    const avgBest5 = avg(take(bestScoresDesc, 5));
    const avgBest10 = avg(take(bestScoresDesc, 10));

    // Last 5 by date and game order
    const byDate = [...data.gamesList].sort((a, b) => {
      if (a.date === b.date) return a.game - b.game;
      return a.date < b.date ? -1 : 1;
    });
    const last5 = byDate.slice(-5).map((g) => g.score);
    const avgLast5 = avg(last5);

    result.push({
      name,
      gamesPlayed,
      avgScore: gamesPlayed > 0 ? totalScore / gamesPlayed : 0,
      maxScore: gamesPlayed > 0 ? Math.max(...data.scores) : 0,
      avgBest5,
      avgBest10,
      avgLast5,
      strikeRate: data.strikeAttempts > 0 ? data.strikesMade / data.strikeAttempts : 0,
      strikesMade: data.strikesMade,
      strikeAttempts: data.strikeAttempts,
      spareConvRate: data.spareAttempts > 0 ? data.sparesMade / data.spareAttempts : 0,
      sparesMade: data.sparesMade,
      spareAttempts: data.spareAttempts,
      splitConvRate: data.splitsTotal > 0 ? data.splitsConverted / data.splitsTotal : null,
      splitsConverted: data.splitsConverted,
      totalSplits: data.splitsTotal,
      gutterRate: data.totalBalls > 0 ? data.gutterBalls / data.totalBalls : 0,
    });
  }

  // Sort by average score descending
  result.sort((a, b) => b.avgScore - a.avgScore);
  return result;
}
