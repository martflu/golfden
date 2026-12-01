<script setup lang="ts">
import { useRouter } from "vue-router";
import { rounds } from "../data";
import { courseStats, fmtVsPar } from "../stats";

const router = useRouter();
const courses = courseStats(rounds).sort((a, b) =>
  a.name.localeCompare(b.name),
);
</script>

<template>
  <section class="board">
    <h1>Courses</h1>
    <div class="meta">
      <span>{{ courses.length }} Courses</span>
    </div>
    <div class="panel">
      <table class="data">
        <thead>
          <tr>
            <th class="left">Course</th>
            <th class="desk">Par</th>
            <th class="desk">Played</th>
            <th>Record</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="c in courses"
            :key="c.slug"
            class="link"
            @click="router.push(`/courses/${c.slug}`)"
          >
            <td class="left">
              <RouterLink :to="`/courses/${c.slug}`" @click.stop>{{
                c.name
              }}</RouterLink>
              <div class="sub phone">
                Par {{ c.par.reduce((a, b) => a + b, 0) }} · played
                {{ c.rounds.length }}×
              </div>
            </td>
            <td class="desk">{{ c.par.reduce((a, b) => a + b, 0) }}</td>
            <td class="desk">{{ c.rounds.length }}×</td>
            <td>
              <template v-if="c.record"
                >{{ c.record.total }} ({{ fmtVsPar(c.record.vsPar) }}) ·
                {{ c.record.name }}</template
              >
              <template v-else>—</template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
