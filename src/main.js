import { createApp } from "vue";
import App from "./App.vue";
import "./app.css";
import "./design/design.css";
import { route } from "./shims/route.js";
import { initTheme } from "./design/theme.js";

// route() global tiruan, seperti Ziggy di aplikasi asli (dipakai komponen asli di <script setup> dan template).
window.route = route;

initTheme();

const app = createApp(App);
app.config.globalProperties.route = route;
app.mount("#app");
