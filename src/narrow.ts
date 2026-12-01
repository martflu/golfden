import { ref } from "vue";

const query = window.matchMedia("(max-width: 759.98px)");
export const narrow = ref(query.matches);
query.addEventListener("change", (e) => (narrow.value = e.matches));
