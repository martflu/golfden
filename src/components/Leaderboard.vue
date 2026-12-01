<script setup lang="ts">
import { computed, ref } from "vue";
import { FEW_ROUNDS, fmtVsPar, modeShort, type PlayerStats } from "../stats";

const props = defineProps<{ stats: PlayerStats[] }>();

type Key = "perHole" | "rounds" | "wins" | "best" | "aces" | "birdiePct";
const columns: { key: Key; label: string; asc: boolean }[] = [
  { key: "perHole", label: "Avg / hole", asc: true },
  { key: "rounds", label: "Rounds", asc: false },
  { key: "wins", label: "Wins", asc: false },
  { key: "best", label: "Best", asc: true },
  { key: "aces", label: "Aces", asc: false },
  { key: "birdiePct", label: "Birdie+ %", asc: false },
];

const sortKey = ref<Key>("perHole");
const asc = ref(true);

const value = (p: PlayerStats, k: Key) =>
  k === "best" ? p.best.perHole : p[k];

const rows = computed(() =>
  [...props.stats].sort(
    (a, b) =>
      (value(a, sortKey.value) - value(b, sortKey.value)) *
      (asc.value ? 1 : -1),
  ),
);

const desk = (k: Key) => ({ desk: k !== "perHole" && k !== sortKey.value });

function sort(c: (typeof columns)[number]) {
  asc.value = sortKey.value === c.key ? !asc.value : c.asc;
  sortKey.value = c.key;
}
</script>

<template>
  <div class="chips phone">
    <button
      v-for="c in columns"
      :key="c.key"
      class="chip"
      :class="{ on: sortKey === c.key }"
      @click="sort(c)"
    >
      {{ c.label
      }}<span v-if="sortKey === c.key" class="arrow">{{
        asc ? " ▲" : " ▼"
      }}</span>
    </button>
  </div>
  <div class="panel">
    <table class="data">
      <thead>
        <tr>
          <th class="left">#</th>
          <th class="left">Player</th>
          <th
            v-for="c in columns"
            :key="c.key"
            :class="desk(c.key)"
            :aria-sort="
              sortKey === c.key ? (asc ? 'ascending' : 'descending') : 'none'
            "
          >
            <button
              class="sort"
              :class="{ on: sortKey === c.key }"
              @click="sort(c)"
            >
              {{ c.label
              }}<span v-if="sortKey === c.key" class="arrow">{{
                asc ? " ▲" : " ▼"
              }}</span>
            </button>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(p, i) in rows"
          :key="p.name"
          :class="{ few: p.rounds < FEW_ROUNDS }"
        >
          <td class="left">{{ i + 1 }}</td>
          <td class="left">
            <RouterLink
              :to="`/players/${encodeURIComponent(p.name)}`"
              class="name"
              >{{ p.name }}</RouterLink><span
              v-if="i === 0 && sortKey === 'perHole' && asc"
              class="crown"
              >♛</span
            >
          </td>
          <td>{{ fmtVsPar(p.perHole, 2) }}</td>
          <td :class="desk('rounds')">{{ p.rounds }}</td>
          <td :class="desk('wins')">{{ p.wins }}</td>
          <td :class="desk('best')">
            {{ fmtVsPar(p.best.vsPar)
            }}<span class="muted"> {{ modeShort(p.best.round.mode) }}</span>
          </td>
          <td :class="desk('aces')">{{ p.aces }}</td>
          <td :class="desk('birdiePct')">
            {{ Math.round(p.birdiePct * 100) }}%
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.sort {
  all: unset;
  cursor: pointer;
}

.sort:focus-visible {
  outline: 2px solid var(--yellow);
}

.sort.on {
  text-decoration: underline;
}

.arrow {
  font-size: 0.5em;
  vertical-align: middle;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  margin-bottom: 10px;
}

.chip {
  all: unset;
  cursor: pointer;
  background: var(--ink);
  color: var(--yellow);
  border: 2px solid var(--ink);
  border-radius: 999px;
  padding: 0.1rem 0.7rem;
  font-size: 1rem;
}

.chip.on {
  background: var(--yellow);
  color: var(--ink);
}

.chip:focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: 2px;
}

tr.few td {
  opacity: 0.6;
}
</style>
