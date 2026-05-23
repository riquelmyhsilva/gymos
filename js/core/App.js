import { Router } from "./Router.js";
import { Auth } from "./Auth.js";
import { DB } from "./DB.js";

const routes = [
    { path: "/login", component: () => import("../pages/Login.js") },
    { path: "/dashboard", component: () => import("../pages/Dashboard.js") },
    { path: "/members", component: () => import("../pages/Members.js") },
    { path: "/members/:id", component: () => import("../pages/Members.js") },
    { path: "/plans", component: () => import("../pages/Plans.js") },
    { path: "/checkin", component: () => import("../pages/CheckIn.js") },
    { path: "/financeiro", component: () => import("../pages/Financeiro.js") },
    { path: "/workouts", component: () => import("../pages/Workouts.js") },
    { path: "/relatorios", component: () => import("../pages/Relatorios.js") },
    { path: "/configuracoes", component: () => import("../pages/Configuracoes.js") }
];

/**
 * Main application orchestrator and lifecycle entry point.
 */
class App {
    constructor() {
        this.router = new Router(routes);
    }

    async init() {
        // Set up route guard
        this.router.beforeEach(async (to, next) => {
            const user = Auth.getCurrentUser();
            if (!user && to !== "/login") {
                return next("/login");
            }
            if (user && to === "/login") {
                return next("/dashboard");
            }
            return true;
        });

        // Initialize theme
        const savedTheme = localStorage.getItem("gymos_theme") || "dark";
        document.documentElement.setAttribute("data-theme", savedTheme);

        // Bootstrap application router after auth checks
        let isAuthInitialized = false;
        Auth.onAuthChange(async (user) => {
            if (user) {
                try {
                    await DB.seed();
                } catch (e) {
                    console.error("Failed to seed initial database:", e);
                }
            }
            if (!isAuthInitialized) {
                isAuthInitialized = true;
                this.router.init();
            } else {
                this.router.handleRouting();
            }
        });
    }
}

const app = new App();
app.init();
export { app };
