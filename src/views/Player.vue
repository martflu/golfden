<script setup lang="ts">
import { computed } from "vue";
import { Bar, Line } from "vue-chartjs";
import { rounds } from "../data";
import { narrow } from "../narrow";
import {
  BUCKETS,
  BUCKET_LABEL,
  bucket,
  fmtDate,
  fmtVsPar,
  modeShort,
  playerStats,
  type HoleResult,
} from "../stats";
import { INK } from "../theme";

const props = defineProps<{ name: string }>();
const all = playerStats(rounds);
const p = computed(() => all.find((s) => s.name === props.name));

const trend = computed(() => ({
  labels: p.value!.history.map((h) =>
    narrow.value
      ? fmtDate(h.round.date).slice(5, -5)
      : [fmtDate(h.round.date).slice(5, -5), h.round.course],
  ),
  datasets: [
    {
      data: p.value!.history.map((h) => h.perHole),
      borderColor: INK,
      borderWidth: 2,
      pointBackgroundColor: p.value!.history.map((h) =>
        h.won ? INK : "transparent",
      ),
      pointBorderColor: INK,
      pointBorderWidth: 2,
      pointRadius: 6,
      tension: 0.3,
    },
  ],
}));
const trendOptions = {
  scales: {
    y: {
      reverse: true,
      title: { display: true, text: "vs par / hole · up = better" },
      ticks: { callback: (v: string | number) => fmtVsPar(Number(v), 2) },
    },
  },
  plugins: {
    tooltip: {
      callbacks: {
        title: (items: { dataIndex: number }[]) => {
          const h = p.value!.history[items[0]!.dataIndex]!;
          return `${fmtDate(h.round.date).slice(5, -5)} · ${h.round.course}`;
        },
        label: (c: { parsed: { y: number | null } }) =>
          `${fmtVsPar(c.parsed.y ?? 0, 2)} / hole`,
      },
    },
  },
};

const dist = computed(() => ({
  labels: BUCKETS.map((b) => BUCKET_LABEL[b]),
  datasets: [
    {
      data: BUCKETS.map((b) => p.value!.buckets[b]),
      backgroundColor: INK,
      borderRadius: 4,
    },
  ],
}));
const distOptions = computed(() => ({
  indexAxis: narrow.value ? ("y" as const) : ("x" as const),
  scales: { [narrow.value ? "x" : "y"]: { ticks: { precision: 0 } } },
}));

const sortedHoles = computed(() =>
  [...p.value!.holeResults].sort(
    (a, b) => a.score - a.par - (b.score - b.par) || a.score - b.score,
  ),
);
const best = computed(() => sortedHoles.value.slice(0, 3));
const worst = computed(() => sortedHoles.value.slice(-3).reverse());

const holeLabel = (h: HoleResult) =>
  `${BUCKET_LABEL[bucket(h.score, h.par)]} · ${h.score} on par ${h.par}`;
</script>

<template>
  <template v-if="p">
    <section class="board">
      <div class="topline">
        <span>Player</span><span>{{ p.handles.join(", ") }}</span>
      </div>
      <h1>{{ p.name }}</h1>
      <div class="meta"></div>
      <div class="panel">
        <div class="grid">
          <div class="stat">
            <div class="value">{{ fmtVsPar(p.perHole, 2) }}</div>
            <div class="label">Avg vs Par / Hole</div>
          </div>
          <div class="stat">
            <div class="value">{{ p.rounds }}</div>
            <div class="label">Rounds</div>
          </div>
          <div class="stat">
            <div class="value">{{ p.wins }}</div>
            <div class="label">Wins</div>
          </div>
          <div class="stat">
            <div class="value">{{ p.aces }}</div>
            <div class="label">Holes-in-One</div>
          </div>
          <div class="stat">
            <div class="value">{{ Math.round(p.birdiePct * 100) }}%</div>
            <div class="label">Birdie or Better</div>
          </div>
          <div class="stat">
            <div class="value">{{ fmtVsPar(p.best.vsPar) }}</div>
            <div class="label">
              Best · {{ p.best.round.course }}
              {{ modeShort(p.best.round.mode) }}
            </div>
          </div>
        </div>
      </div>

      <div class="two-col">
        <div>
          <h2>Form</h2>
          <div class="chart">
            <Line :data="trend" :options="trendOptions" />
          </div>
          <p class="note muted">Filled dot = won the round</p>
        </div>
        <div>
          <h2>Score Mix</h2>
          <div class="chart tall">
            <Bar :key="String(narrow)" :data="dist" :options="distOptions" />
          </div>
        </div>
      </div>

      <div class="two-col">
        <div>
          <h2>Best Holes</h2>
          <ul class="holes">
            <li v-for="h in best" :key="h.round.id + h.hole">
              <RouterLink :to="`/rounds/${h.round.id}`"
                >{{ h.round.course }} · Hole {{ h.hole }}</RouterLink
              >
              <span>{{ holeLabel(h) }}</span>
            </li>
          </ul>
        </div>
        <div>
          <h2>Worst Holes</h2>
          <ul class="holes">
            <li v-for="h in worst" :key="h.round.id + h.hole">
              <RouterLink :to="`/rounds/${h.round.id}`"
                >{{ h.round.course }} · Hole {{ h.hole }}</RouterLink
              >
              <span>{{ holeLabel(h) }}</span>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section class="board">
      <h1>Rounds</h1>
      <div class="meta"></div>
      <div class="panel">
        <table class="data">
          <thead>
            <tr>
              <th class="left desk">Date</th>
              <th class="left">Course</th>
              <th>Total</th>
              <th>± Par</th>
              <th class="desk">/ Hole</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="h in [...p.history].reverse()" :key="h.round.id">
              <td class="left desk">{{ fmtDate(h.round.date) }}</td>
              <td class="left">
                <RouterLink :to="`/rounds/${h.round.id}`">{{
                  h.round.course
                }}</RouterLink>
                <span v-if="modeShort(h.round.mode)" class="tag">{{
                  h.round.mode
                }}</span>
                <span v-if="h.won" class="crown">♛</span>
                <div class="sub phone">{{ fmtDate(h.round.date) }}</div>
              </td>
              <td>{{ h.row.total }}</td>
              <td>{{ fmtVsPar(h.vsPar) }}</td>
              <td class="desk">{{ fmtVsPar(h.perHole, 2) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </template>
  <section v-else class="board">
    <h1>Player not found</h1>
    <div class="buttons">
      <RouterLink to="/" class="btn">Leaderboard</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.holes {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.4rem;
}

.holes li {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.25rem 1rem;
  border-bottom: 1px dashed var(--ink-soft);
  padding-bottom: 0.3rem;
}
</style>
