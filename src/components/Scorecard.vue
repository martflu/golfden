<script setup lang="ts">
import { computed } from "vue";
import type { Round } from "../data";
import { narrow } from "../narrow";
import { fmtVsPar, nines, person, strokes, vsPar, winners } from "../stats";

const props = defineProps<{ round: Round }>();

const blocks = computed(() => nines(props.round));
const holes = computed(() => blocks.value.flatMap((b) => b.holes));
const parTotal = computed(() =>
  holes.value.reduce((s, i) => s + props.round.par[i]!, 0),
);
const won = computed(() => winners(props.round));
const ranked = computed(() =>
  [...props.round.players].sort((a, b) => a.total - b.total),
);
const cols = computed(() =>
  ranked.value.length <= 4 ? ranked.value.length : 3,
);
</script>

<template>
  <div v-if="narrow" class="panel">
    <table v-for="b in blocks" :key="b.label" class="card nine">
      <thead>
        <tr>
          <th class="name">Hole</th>
          <th v-for="i in b.holes" :key="i">
            <span class="hole">{{ i + 1 }}</span>
          </th>
          <th class="sum">{{ b.label }}</th>
        </tr>
        <tr class="par">
          <td class="name">Par</td>
          <td v-for="i in b.holes" :key="i">{{ round.par[i] }}</td>
          <td class="sum">{{ strokes(round.par, b.holes) }}</td>
        </tr>
      </thead>
      <tbody>
        <tr v-for="p in round.players" :key="p.handle">
          <td class="name">
            <RouterLink
              :to="`/players/${encodeURIComponent(person(p.handle))}`"
              >{{ person(p.handle) }}</RouterLink
            >
          </td>
          <td v-for="i in b.holes" :key="i" class="cell">
            {{ p.scores[i] ?? "–" }}
          </td>
          <td class="sum">{{ strokes(p.scores, b.holes) }}</td>
        </tr>
      </tbody>
    </table>
    <div
      class="totals"
      :style="{ gridTemplateColumns: `repeat(${cols}, 1fr)` }"
    >
      <div v-for="p in ranked" :key="p.handle" class="stat">
        <div class="value">{{ p.total }}</div>
        <div>{{ fmtVsPar(vsPar(round, p)) }}</div>
        <div class="label">
          <RouterLink
            :to="`/players/${encodeURIComponent(person(p.handle))}`"
            >{{ person(p.handle) }}</RouterLink><span
            v-if="won.includes(p.handle)"
            class="crown"
            title="Winner"
            >♛</span
          >
        </div>
      </div>
    </div>
  </div>
  <div v-else class="panel">
    <table class="card">
      <thead>
        <tr>
          <th class="name">Hole</th>
          <th v-for="i in holes" :key="i">
            <span class="hole">{{ i + 1 }}</span>
          </th>
          <th></th>
        </tr>
        <tr class="par">
          <td class="name">Par</td>
          <td v-for="i in holes" :key="i">{{ round.par[i] }}</td>
          <td class="tot">Par {{ parTotal }}</td>
        </tr>
      </thead>
      <tbody>
        <tr v-for="p in round.players" :key="p.handle">
          <td class="name">
            <RouterLink
              :to="`/players/${encodeURIComponent(person(p.handle))}`"
              >{{ person(p.handle) }}</RouterLink><span
              v-if="won.includes(p.handle)"
              class="crown"
              title="Winner"
              >♛</span
            >
            <div v-if="person(p.handle) !== p.handle" class="handle">
              {{ p.handle }}
            </div>
          </td>
          <td v-for="i in holes" :key="i" class="cell">
            {{ p.scores[i] ?? "–" }}
          </td>
          <td class="tot">{{ p.total }} ({{ fmtVsPar(vsPar(round, p)) }})</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.card {
  border-collapse: separate;
  border-spacing: 4px;
  margin: 0 auto;
}

th,
td {
  font-weight: 400;
  text-align: center;
  padding: 0;
  white-space: nowrap;
}

.name {
  position: sticky;
  left: 0;
  z-index: 1;
  background: var(--ink);
  text-align: right;
  padding-right: 10px;
}

.handle {
  font-size: 0.75rem;
  opacity: 0.65;
  line-height: 1;
}

.hole {
  display: inline-grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border: 2px solid var(--yellow);
  border-radius: 50%;
  font-size: 1rem;
}

.par td {
  font-size: 0.85rem;
  line-height: 1;
}

.par .name {
  font-size: 1rem;
}

.cell {
  background: var(--cell);
  color: var(--ink);
  width: 34px;
  height: 34px;
  border-radius: 4px;
  font-size: 1.25rem;
}

.tot {
  text-align: left;
  padding-left: 10px;
}

.nine {
  border-spacing: 3px;
}

.nine + .nine {
  margin-top: 10px;
}

.nine .name {
  padding-right: 6px;
  font-size: 1rem;
}

.nine .hole {
  width: 22px;
  height: 22px;
  border-width: 1.5px;
  font-size: 0.85rem;
}

.nine .cell {
  width: 24px;
  height: 28px;
  font-size: 1.1rem;
}

.totals {
  display: grid;
  gap: 4px;
  margin-top: 10px;
}

.totals .stat {
  padding: 0.3rem 0.2rem;
}

.sum {
  padding-left: 4px;
  font-size: 0.95rem;
}
</style>
