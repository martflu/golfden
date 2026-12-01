<script setup lang="ts">
import { useRouter } from "vue-router";
import { rounds } from "../data";
import { fmtDate, modeShort, person, winners } from "../stats";

const router = useRouter();
const list = [...rounds].reverse();
</script>

<template>
  <section class="board">
    <h1>Rounds</h1>
    <div class="meta">
      <span>{{ rounds.length }} Sessions</span>
    </div>
    <div class="panel">
      <table class="data">
        <thead>
          <tr>
            <th class="left desk">Date</th>
            <th class="left">Course</th>
            <th class="desk">Mode</th>
            <th class="desk">Players</th>
            <th>Winner</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="r in list"
            :key="r.id"
            class="link"
            @click="router.push(`/rounds/${r.id}`)"
          >
            <td class="left desk">{{ fmtDate(r.date) }}</td>
            <td class="left">
              <RouterLink :to="`/rounds/${r.id}`" @click.stop>{{
                r.course
              }}</RouterLink>
              <span v-if="modeShort(r.mode)" class="tag phone">{{
                r.mode
              }}</span>
              <div class="sub phone">{{ fmtDate(r.date) }}</div>
            </td>
            <td class="desk">{{ r.mode }}</td>
            <td class="desk">{{ r.players.length }}</td>
            <td>♛ {{ winners(r).map(person).join(" & ") }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
