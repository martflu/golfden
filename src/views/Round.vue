<script setup lang="ts">
import { computed } from "vue";
import { Line } from "vue-chartjs";
import { colors, rounds } from "../data";
import Scorecard from "../components/Scorecard.vue";
import { cumulativeVsPar, fmtDate, fmtVsPar, person } from "../stats";
import { INK, INK_SOFT } from "../theme";

const props = defineProps<{ id: string }>();
const round = computed(() => rounds.find((r) => r.id === props.id));

const race = computed(() => ({
  labels: round.value!.par.map((_, i) => i + 1),
  datasets: round.value!.players.map((p) => {
    const data = cumulativeVsPar(round.value!, p);
    const last =
      data.length - 1 - [...data].reverse().findIndex((v) => v !== null);
    const color = colors[person(p.handle)] ?? INK;
    return {
      label: person(p.handle),
      data,
      borderColor: color,
      backgroundColor: color,
      borderWidth: 2,
      pointRadius: data.map((_, i) => (i === last ? 5 : 0)),
      pointHoverRadius: 5,
      spanGaps: true,
    };
  }),
}));
const raceOptions = {
  interaction: { mode: "index" as const, intersect: false },
  scales: {
    y: {
      reverse: true,
      title: { display: true, text: "vs par · up = better" },
      ticks: {
        precision: 0,
        callback: (v: string | number) => fmtVsPar(Number(v)),
      },
      grid: {
        color: (c: { tick?: { value: number } }) =>
          c.tick?.value === 0 ? INK_SOFT : INK_SOFT + "40",
      },
    },
  },
  plugins: {
    legend: {
      display: true,
      position: "bottom" as const,
      labels: { usePointStyle: true, pointStyle: "circle" as const },
    },
    tooltip: {
      itemSort: (
        a: { parsed: { y: number | null } },
        b: { parsed: { y: number | null } },
      ) => (a.parsed.y ?? 0) - (b.parsed.y ?? 0),
      callbacks: {
        title: (items: { label: string }[]) => `Hole ${items[0]!.label}`,
        label: (c: {
          dataset: { label?: string };
          parsed: { y: number | null };
        }) => `${c.dataset.label} ${fmtVsPar(c.parsed.y ?? 0)}`,
      },
    },
  },
};
</script>

<template>
  <section v-if="round" class="board">
    <div class="topline">
      <span>{{ round.room ? `Room: ${round.room}` : "" }}</span><span>{{
        fmtDate(round.date)
      }}</span>
    </div>
    <h1>{{ round.course }}</h1>
    <div class="meta">
      <span v-for="d in round.details ?? [round.mode]" :key="d ?? ''">{{
        d
      }}</span>
      <span v-for="m in round.modifiers ?? []" :key="m">{{ m }}</span>
    </div>
    <Scorecard :round="round" />
    <h2>Running Score</h2>
    <div class="chart"><Line :data="race" :options="raceOptions" /></div>
    <div class="buttons">
      <RouterLink :to="`/courses/${round.slug}`" class="btn"
        >Course Stats</RouterLink
      >
      <RouterLink to="/rounds" class="btn">All Rounds</RouterLink>
    </div>
  </section>
  <section v-else class="board">
    <h1>Round not found</h1>
    <div class="buttons">
      <RouterLink to="/rounds" class="btn">All Rounds</RouterLink>
    </div>
  </section>
</template>
