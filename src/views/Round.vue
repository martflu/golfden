<script setup lang="ts">
import { computed } from "vue";
import { rounds } from "../data";
import Scorecard from "../components/Scorecard.vue";
import { fmtDate } from "../stats";

const props = defineProps<{ id: string }>();
const round = computed(() => rounds.find((r) => r.id === props.id));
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
