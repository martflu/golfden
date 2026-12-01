<script setup lang="ts">
import { rounds } from "../data";
import Leaderboard from "../components/Leaderboard.vue";
import Scorecard from "../components/Scorecard.vue";
import {
  fmtDate,
  fmtVsPar,
  person,
  played,
  playerStats,
  vsPar,
  winners,
} from "../stats";

const stats = playerStats(rounds);
const latest = rounds[rounds.length - 1]!;
const winner = latest.players.find((p) => winners(latest).includes(p.handle))!;
const holes = rounds.reduce(
  (s, r) => s + r.players.reduce((t, p) => t + played(p), 0),
  0,
);
const aces = stats.reduce((s, p) => s + p.aces, 0);
</script>

<template>
  <section class="board">
    <div class="topline">
      <span>Latest Session</span><span>{{ fmtDate(latest.date) }}</span>
    </div>
    <h1>
      <RouterLink :to="`/rounds/${latest.id}`">{{ latest.course }}</RouterLink>
    </h1>
    <div class="meta">
      <span>Mode: {{ latest.mode }}</span>
      <span
        >Winner: {{ person(winner.handle) }} {{ winner.total }} ({{
          fmtVsPar(vsPar(latest, winner))
        }})</span
      >
      <span v-if="latest.room">Room: {{ latest.room }}</span>
    </div>
    <Scorecard :round="latest" />
  </section>

  <section class="board">
    <h1>Leaderboard</h1>
    <div class="meta">
      <span>Avg Strokes vs Par per Hole</span>
    </div>
    <Leaderboard :stats="stats" />
    <p class="note muted desk">Click a column to sort.</p>
    <div class="buttons">
      <RouterLink to="/rounds" class="btn"
        ><b>{{ rounds.length }}</b
        >Sessions</RouterLink
      >
      <span class="btn"
        ><b>{{ stats.length }}</b
        >Players</span
      >
      <span class="btn"
        ><b>{{ holes }}</b
        >Holes Putted</span
      >
      <span class="btn"
        ><b>{{ aces }}</b
        >Holes-in-One</span
      >
    </div>
  </section>
</template>
