<script setup lang="ts">
import { computed } from "vue";
import { computePlayerStats } from "../utils/bowling";
import data from "../data";

const stats = computed(() => computePlayerStats(data));

function pct(rate: number): string {
  return (rate * 100).toFixed(1) + "%";
}
</script>

<template>
  <div class="stats-page">
    <div class="player-cards">
      <div v-for="p in stats" :key="p.name" class="player-card">
        <!-- Header -->
        <div class="card-header">
          <span class="player-name">{{ p.name }}</span>
          <span class="games-played"
            >{{ p.gamesPlayed }} game{{ p.gamesPlayed !== 1 ? "s" : "" }}</span
          >
        </div>

        <!-- Stat grid -->
        <div class="stats-grid">
          <div class="stat-tile">
            <div class="stat-label">Avg Score</div>
            <div class="stat-value">{{ p.avgScore.toFixed(1) }}</div>
            <div class="stat-sub">per game</div>
          </div>

          <div class="stat-tile">
            <div class="stat-label">High Game</div>
            <div class="stat-value">{{ p.maxScore }}</div>
            <div class="stat-sub">best score</div>
          </div>

          <div class="stat-tile">
            <div class="stat-label">Split Conv.</div>
            <div class="stat-value" :class="{ muted: p.splitConvRate === null }">
              {{ p.splitConvRate !== null ? pct(p.splitConvRate) : "—" }}
            </div>
            <div class="stat-sub">
              {{
                p.totalSplits > 0 ? `${p.splitsConverted} of ${p.totalSplits} splits` : "no splits"
              }}
            </div>
          </div>

          <div class="stat-tile">
            <div class="stat-label">Strike Rate</div>
            <div class="stat-value">{{ pct(p.strikeRate) }}</div>
            <div class="stat-sub">{{ p.strikesMade }} of {{ p.strikeAttempts }} attempts</div>
          </div>

          <div class="stat-tile">
            <div class="stat-label">Spare Conv.</div>
            <div class="stat-value">{{ pct(p.spareConvRate) }}</div>
            <div class="stat-sub">{{ p.sparesMade }} of {{ p.spareAttempts }} chances</div>
          </div>

          <div class="stat-tile">
            <div class="stat-label">Gutter Rate</div>
            <div class="stat-value">{{ pct(p.gutterRate) }}</div>
            <div class="stat-sub">of all balls</div>
          </div>

          <div class="stat-tile">
            <div class="stat-label">Best 5 Avg</div>
            <div class="stat-value">{{ p.avgBest5.toFixed(1) }}</div>
            <div class="stat-sub">top 5 games</div>
          </div>

          <div class="stat-tile">
            <div class="stat-label">Best 10 Avg</div>
            <div class="stat-value">{{ p.avgBest10.toFixed(1) }}</div>
            <div class="stat-sub">top 10 games</div>
          </div>

          <div class="stat-tile">
            <div class="stat-label">Last 5 Avg</div>
            <div class="stat-value">{{ p.avgLast5.toFixed(1) }}</div>
            <div class="stat-sub">most recent 5</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.stats-page {
  width: 100%;
}

.player-cards {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

/* ── Card ───────────────────────────────────────────────────────────────── */

.player-card {
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 6px 32px rgba(0, 0, 0, 0.65);
}

.card-header {
  background: #bf2d2d;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.65rem 1rem;
}

.player-name {
  font-size: 1.25rem;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #fff;
}

.games-played {
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.7);
}

/* ── Stat grid ──────────────────────────────────────────────────────────── */

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1px;
  background: #0d2060; /* 1 px separator lines */
}

.stat-tile {
  background: #1e4899;
  padding: 1rem 0.75rem;
  text-align: center;
}

.stat-label {
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 0.3rem;
}

.stat-value {
  font-size: 1.75rem;
  font-weight: 900;
  color: #fff;
  line-height: 1;
}

.stat-value.muted {
  color: rgba(255, 255, 255, 0.35);
}

.stat-sub {
  font-size: 0.62rem;
  color: rgba(255, 255, 255, 0.38);
  margin-top: 0.3rem;
  white-space: nowrap;
}

/* ── Mobile ─────────────────────────────────────────────────────────────── */

@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .stat-value {
    font-size: 1.4rem;
  }
}
</style>
