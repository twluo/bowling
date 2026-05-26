<script setup lang="ts">
import { ref } from "vue";
import BowlingScoreCard from "./components/BowlingScoreCard.vue";
import BowlingStats from "./components/BowlingStats.vue";

type View = "scores" | "stats";
const activeView = ref<View>("scores");
</script>

<template>
  <div class="app">
    <header class="header">
      <span class="icon">🎳</span>
      <div class="header-text">
        <h1 class="title">Bowling Scores</h1>
      </div>
      <nav class="nav">
        <button
          class="nav-link"
          :class="{ 'nav-link--active': activeView === 'scores' }"
          @click="activeView = 'scores'"
        >
          Scores
        </button>
        <button
          class="nav-link"
          :class="{ 'nav-link--active': activeView === 'stats' }"
          @click="activeView = 'stats'"
        >
          Stats
        </button>
      </nav>
    </header>

    <main>
      <BowlingScoreCard v-show="activeView === 'scores'" />
      <BowlingStats v-show="activeView === 'stats'" />
    </main>
  </div>
</template>

<style>
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background: #000;
  color: #f0f0f0;
  font-family:
    "Segoe UI",
    system-ui,
    -apple-system,
    sans-serif;
  min-height: 100vh;
}
</style>

<style scoped>
.app {
  max-width: 900px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}

@media (max-width: 600px) {
  .app {
    padding: 1rem 0.75rem;
  }

  .title {
    font-size: 1.5rem;
  }

  .icon {
    font-size: 2rem;
  }
}

.header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 2.5rem;
}

.icon {
  font-size: 2.8rem;
  line-height: 1;
}

.header-text {
  flex: 1;
}

.title {
  font-size: 2rem;
  font-weight: 800;
  color: #fff;
  letter-spacing: -0.02em;
}

/* ── Nav tabs ──────────────────────────────────────────────────────────── */

.nav {
  display: flex;
  gap: 0.25rem;
  background: #111;
  border-radius: 8px;
  padding: 0.25rem;
}

.nav-link {
  padding: 0.4rem 1rem;
  border-radius: 6px;
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  text-decoration: none;
  color: rgba(255, 255, 255, 0.5);
  transition:
    color 0.15s,
    background 0.15s;
  /* reset button defaults */
  background: none;
  border: none;
  cursor: pointer;
  font-family: inherit;
}

.nav-link:hover {
  color: rgba(255, 255, 255, 0.85);
}

.nav-link--active {
  background: #bf2d2d;
  color: #fff;
}
</style>
