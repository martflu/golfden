import "@fontsource/patrick-hand-sc/latin-400.css";
import "./style.css";
import { createApp } from "vue";
import { createRouter, createWebHashHistory } from "vue-router";
import {
  BarElement,
  CategoryScale,
  Chart,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { FONT, INK, INK_SOFT } from "./theme";
import App from "./App.vue";
import Home from "./views/Home.vue";
import Rounds from "./views/Rounds.vue";
import RoundView from "./views/Round.vue";
import Player from "./views/Player.vue";
import Courses from "./views/Courses.vue";
import Course from "./views/Course.vue";

Chart.register(
  BarElement,
  CategoryScale,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
);
Chart.defaults.color = INK;
Chart.defaults.borderColor = INK_SOFT + "40";
Chart.defaults.font.family = FONT;
Chart.defaults.font.size = 15;
Chart.defaults.maintainAspectRatio = false;
Chart.defaults.plugins.legend.display = false;

const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: "/", component: Home },
    { path: "/rounds", component: Rounds },
    { path: "/rounds/:id", component: RoundView, props: true },
    { path: "/players/:name", component: Player, props: true },
    { path: "/courses", component: Courses },
    { path: "/courses/:slug", component: Course, props: true },
    { path: "/:rest(.*)", redirect: "/" },
  ],
});

createApp(App).use(router).mount("#app");
