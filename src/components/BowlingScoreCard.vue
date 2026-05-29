<script setup lang="ts">
import { computed, ref } from "vue";
import { computeFrames } from "../utils/bowling";
import data from "../data";

const sessions = computed(() => {
  return data.Games.map((session) => ({
    date: session.Date,
    games: session.Games.map((game) => ({
      name: `Game ${game.Game}`,
      players: game.Scores.map((e) => ({
        name: e.Player,
        ...computeFrames(e.Score),
      })),
    })),
  }));
});

// Player filter state: empty => show all players
const selectedPlayers = ref<string[]>([]);

// Unique player list across all sessions
const players = computed(() => {
  const set = new Set<string>();
  for (const s of sessions.value) {
    for (const g of s.games) {
      for (const p of g.players) set.add(p.name);
    }
  }
  return Array.from(set).sort();
});

// Filter sessions by selected players; if none selected, return all sessions
const filteredSessions = computed(() => {
  if (selectedPlayers.value.length === 0) return sessions.value;
  const sel = new Set(selectedPlayers.value);
  return sessions.value
    .map((s) => ({
      ...s,
      games: s.games
        .map((g) => ({ ...g, players: g.players.filter((p) => sel.has(p.name)) }))
        .filter((g) => g.players.length > 0),
    }))
    .filter((s) => s.games.length > 0);
});

function togglePlayer(name: string) {
  const idx = selectedPlayers.value.indexOf(name);
  if (idx === -1) selectedPlayers.value.push(name);
  else selectedPlayers.value.splice(idx, 1);
}

function clearSelection() {
  selectedPlayers.value = [];
}
</script>

<template>
  <div class="sessions">
    <div class="player-pills">
      <button
        class="pill all-pill"
        :class="{ active: selectedPlayers.length === 0 }"
        @click="clearSelection"
      >
        All
      </button>

      <button
        v-for="p in players"
        :key="p"
        class="pill"
        :class="{ active: selectedPlayers.includes(p) }"
        @click="togglePlayer(p)"
      >
        {{ p }}
      </button>
    </div>

    <section v-for="session in filteredSessions" :key="session.date" class="session">
      <h2 class="session-date">{{ session.date }}</h2>

      <div class="games">
        <div v-for="game in session.games" :key="game.name" class="game">
          <div class="table-wrap">
            <table class="scorecard">
              <!-- ── Column headers ──────────────────────────────── -->
              <thead>
                <tr>
                  <th class="th-game">{{ game.name }}</th>
                  <th v-for="n in 10" :key="n" class="th-frame">{{ n }}</th>
                  <th class="th-total-hd">Tot.</th>
                </tr>
              </thead>

              <!-- ── Two <tr> rows per player ───────────────────── -->
              <tbody>
                <template v-for="player in game.players" :key="player.name">
                  <!-- Row 1: ball characters -->
                  <tr class="tr-balls">
                    <td class="td-player" rowspan="2">{{ player.name }}</td>

                    <td v-for="(frame, fi) in player.frames" :key="fi" class="td-balls">
                      <span
                        v-for="(ball, bi) in frame.balls"
                        :key="bi"
                        :class="[
                          'ball',
                          ball.isStrike && 'is-strike',
                          ball.isSpare && 'is-spare',
                          ball.isMiss && 'is-miss',
                          ball.isSplit && 'is-split',
                        ]"
                        >{{ ball.display }}</span
                      >
                    </td>

                    <td class="td-total" rowspan="2">
                      {{ player.cumulatives[9] ?? "" }}
                    </td>
                  </tr>

                  <!-- Row 2: cumulative scores -->
                  <tr class="tr-scores">
                    <td v-for="(frame, fi) in player.frames" :key="fi" class="td-score">
                      {{ player.cumulatives[fi] ?? "" }}
                    </td>
                  </tr>
                </template>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* ── Layout ──────────────────────────────────────────────────────────────── */

.sessions {
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
}

.player-pills {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
  flex-wrap: wrap;
  align-items: center;
}

.pill {
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.06);
  padding: 6px 10px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 0.85rem;
  cursor: pointer;
  transition:
    transform 0.12s ease,
    opacity 0.12s ease;
}

.pill:hover {
  transform: translateY(-1px);
  opacity: 0.95;
}

.pill.active {
  background: #bf2d2d;
  border-color: #bf2d2d;
  color: #fff;
}

.all-pill {
  background: transparent;
  border-style: dashed;
}

@media (max-width: 600px) {
  .player-pills {
    gap: 0.4rem;
  }
  .pill {
    padding: 5px 8px;
    font-size: 0.72rem;
  }
}

.session-date {
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #fff;
  opacity: 0.55;
  margin-bottom: 0.75rem;
}

.games {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.table-wrap {
  overflow-x: auto;
  border-radius: 8px;
  box-shadow: 0 6px 32px rgba(0, 0, 0, 0.65);
}

/* ── Table shell ─────────────────────────────────────────────────────────── */

.scorecard {
  border-collapse: collapse;
  table-layout: fixed;
  width: 100%;
  background: #1e4899;
  color: #fff;
  font-family: "Segoe UI", Arial, sans-serif;
}

/* ── Thead ───────────────────────────────────────────────────────────────── */

.th-game {
  background: #bf2d2d;
  color: #fff;
  text-align: left;
  font-size: 0.88rem;
  font-weight: 800;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  padding: 0.5rem 0.75rem;
  width: 120px;
  position: sticky;
  left: 0;
  z-index: 3;
  border: 1px solid #0d2060;
}

.th-frame {
  background: #1e4899;
  color: #fff;
  text-align: center;
  font-weight: 700;
  font-size: 0.85rem;
  padding: 0.5rem 0;
  width: 58px;
  border: 1px solid #0d2060;
}

.th-total-hd {
  background: #bf2d2d;
  color: #fff;
  text-align: center;
  font-weight: 800;
  font-size: 0.85rem;
  letter-spacing: 0.05em;
  padding: 0.5rem 0;
  width: 62px;
  border: 1px solid #0d2060;
}

/* ── Player name cell (sticky, rowspan="2") ──────────────────────────────── */

.td-player {
  background: #1e4899;
  color: #fff;
  font-size: 1.6rem;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  white-space: nowrap;
  vertical-align: middle;
  padding: 0 0.75rem;
  width: 120px;
  position: sticky;
  left: 0;
  z-index: 2;
  border: 1px solid #0d2060;
}

/* ── Ball row ────────────────────────────────────────────────────────────── */

.tr-balls .td-balls {
  background: #2a5cc7;
  text-align: center;
  vertical-align: middle;
  padding: 0.25rem 0.1rem;
  height: 30px;
  border: 1px solid #0d2060;
  border-bottom: 2px solid #0d2060;
  /* keep all balls on one line; overflow hidden for narrow cells */
  white-space: nowrap;
  overflow: hidden;
}

/* ── Score row ───────────────────────────────────────────────────────────── */

.tr-scores .td-score {
  background: #1e4899;
  text-align: center;
  vertical-align: middle;
  font-size: 0.88rem;
  font-weight: 700;
  color: #fff;
  padding: 0.3rem 0;
  height: 28px;
  border: 1px solid #0d2060;
}

/* ── Total cell (red, rowspan="2") ───────────────────────────────────────── */

.td-total {
  background: #bf2d2d;
  color: #fff;
  text-align: center;
  vertical-align: middle;
  font-size: 1.45rem;
  font-weight: 900;
  width: 62px;
  border: 1px solid #0d2060;
}

/* ── Ball characters ─────────────────────────────────────────────────────── */

.ball {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  font-size: 0.76rem;
  font-weight: 800;
  color: #fff;
  vertical-align: middle;
}

.is-miss {
  color: rgba(255, 255, 255, 0.42);
}

/* Split: red circle around the digit */
.is-split {
  border: 2px solid #ff4444;
  border-radius: 50%;
  color: #fff;
  width: 16px;
  height: 16px;
  font-size: 0.68rem;
  box-sizing: border-box;
}

/* ── Mobile ─────────────────────────────────────────────────────────────── */

@media (max-width: 600px) {
  .th-game,
  .td-player {
    width: 80px;
  }

  .th-game {
    font-size: 0.72rem;
    padding: 0.35rem 0.4rem;
  }

  .td-player {
    font-size: 0.9rem;
    padding: 0 0.4rem;
  }

  .th-frame {
    width: 38px;
    font-size: 0.72rem;
    padding: 0.35rem 0;
  }

  .th-total-hd,
  .td-total {
    width: 46px;
  }

  .td-total {
    font-size: 1rem;
  }

  .tr-balls .td-balls {
    height: 22px;
    padding: 0.15rem 0.05rem;
  }

  .tr-scores .td-score {
    height: 20px;
    font-size: 0.7rem;
  }

  .ball {
    width: 13px;
    height: 13px;
    font-size: 0.6rem;
  }

  .is-split {
    width: 11px;
    height: 11px;
    font-size: 0.52rem;
  }
}
</style>
