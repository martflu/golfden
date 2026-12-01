<script setup lang="ts">
import { computed } from "vue";
import { Bar } from "vue-chartjs";
import { rounds } from "../data";
import {
  courseStats,
  fmtDate,
  fmtVsPar,
  modeShort,
  person,
  winners,
  type HoleStat,
} from "../stats";
import { INK } from "../theme";

const props = defineProps<{ slug: string }>();
const all = courseStats(rounds);
const c = computed(() => all.find((s) => s.slug === props.slug));

const playedHoles = computed(() =>
  c.value!.holes.filter(
    (h): h is HoleStat & { avgVsPar: number } => h.avgVsPar !== null,
  ),
);
const ranked = computed(() =>
  [...playedHoles.value].sort((a, b) => b.avgVsPar - a.avgVsPar),
);

const chart = computed(() => ({
  labels: playedHoles.value.map((h) => h.hole),
  datasets: [
    {
      data: playedHoles.value.map((h) => h.avgVsPar),
      backgroundColor: playedHoles.value.map((h) =>
        h.avgVsPar > 0 ? "transparent" : INK,
      ),
      borderColor: INK,
      borderWidth: 2,
      borderRadius: 4,
    },
  ],
}));
const options = {
  scales: {
    y: { ticks: { callback: (v: string | number) => fmtVsPar(Number(v), 1) } },
  },
  plugins: {
    tooltip: {
      callbacks: {
        title: (items: { label: string }[]) => `Hole ${items[0]?.label}`,
        label: (ctx: { dataIndex: number }) => {
          const h = playedHoles.value[ctx.dataIndex]!;
          return `avg ${h.avg!.toFixed(2)} on par ${h.par} (${fmtVsPar(h.avgVsPar, 2)})`;
        },
      },
    },
  },
};
</script>

<template>
  <section v-if="c" class="board">
    <div class="topline">
      <span>Course</span><span>Played {{ c.rounds.length }}×</span>
    </div>
    <h1>{{ c.name }}</h1>
    <div class="meta">
      <span>Par {{ c.par.reduce((a, b) => a + b, 0) }}</span>
      <span v-if="c.record"
        >Record: {{ c.record.total }} ({{ fmtVsPar(c.record.vsPar) }}) ·
        {{ c.record.name }}</span
      >
    </div>

    <div v-if="ranked.length" class="panel">
      <div class="grid">
        <div class="stat">
          <div class="value">{{ fmtVsPar(ranked[0]!.avgVsPar, 2) }}</div>
          <div class="label">
            Hardest · Hole {{ ranked[0]!.hole }}
            <span class="nowrap">(Par {{ ranked[0]!.par }})</span>
          </div>
        </div>
        <div class="stat">
          <div class="value">
            {{ fmtVsPar(ranked[ranked.length - 1]!.avgVsPar, 2) }}
          </div>
          <div class="label">
            Easiest · Hole {{ ranked[ranked.length - 1]!.hole }}
            <span class="nowrap"
              >(Par {{ ranked[ranked.length - 1]!.par }})</span
            >
          </div>
        </div>
      </div>
    </div>

    <h2>Average vs Par by Hole</h2>
    <div class="chart"><Bar :data="chart" :options="options" /></div>
    <p class="note muted">Solid = under par · Outline = over par</p>

    <h2>Sessions</h2>
    <div class="panel">
      <table class="data">
        <tbody>
          <tr v-for="r in [...c.rounds].reverse()" :key="r.id">
            <td class="left">
              <RouterLink :to="`/rounds/${r.id}`" class="nowrap">{{
                fmtDate(r.date)
              }}</RouterLink>
              <span v-if="modeShort(r.mode)" class="tag phone">{{
                r.mode
              }}</span>
            </td>
            <td class="desk">{{ r.mode }}</td>
            <td>♛ {{ winners(r).map(person).join(" & ") }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
  <section v-else class="board">
    <h1>Course not found</h1>
    <div class="buttons">
      <RouterLink to="/courses" class="btn">All Courses</RouterLink>
    </div>
  </section>
</template>
