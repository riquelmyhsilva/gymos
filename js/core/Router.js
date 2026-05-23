import { Auth } from "./Auth.js";
import { store } from "./Store.js";

/**
 * SPA Router supporting parameter matching and auth route guards.
 */
export class Router {
    constructor(routes = []) {
        this.routes = routes;
        this.beforeEachCallback = null;
        window.addEventListener("hashchange", () => this.handleRouting());
    }

    /**
     * Set a global route guard.
     * @param {function} callback (to, next) => Promise<boolean>
     */
    beforeEach(callback) {
        this.beforeEachCallback = callback;
    }

    /**
     * Navigates to a hash path.
     * @param {string} path 
     */
    navigate(path) {
        window.location.hash = path;
    }

    /**
     * Resolves the route matches and renders the view.
     */
    async handleRouting() {
        const hash = window.location.hash || "#/dashboard";
        const currentPath = hash.replace(/^#/, "");
        
        let match = null;
        let params = {};

        for (const route of this.routes) {
            const pattern = route.path.replace(/:[^\s/]+/g, "([^/]+)");
            const regex = new RegExp(`^${pattern}$`);
            const matched = currentPath.match(regex);
            
            if (matched) {
                match = route;
                const keys = [...route.path.matchAll(/:([^\s/]+)/g)].map(m => m[1]);
                const values = matched.slice(1);
                params = Object.fromEntries(keys.map((k, i) => [k, values[i]]));
                break;
            }
        }

        const next = (redirectPath) => {
            if (redirectPath !== undefined) {
                this.navigate(redirectPath);
                return false;
            }
            return true;
        };

        if (this.beforeEachCallback) {
            const proceed = await this.beforeEachCallback(currentPath, next);
            if (!proceed) return;
        }

        if (match) {
            store.setState({ ui: { currentRoute: currentPath } });
            
            try {
                let PageClass = match.component;
                if (typeof PageClass === "function" && !PageClass.prototype) {
                    const module = await PageClass();
                    PageClass = module.default || module[Object.keys(module)[0]];
                }
                
                const pageInstance = new PageClass(params);
                const appContainer = document.getElementById("app");
                const user = Auth.getCurrentUser();
                
                if (user && currentPath !== "/login") {
                    if (!document.querySelector(".main-layout")) {
                        appContainer.innerHTML = `
                            <div class="main-layout">
                                <aside id="sidebar-container"></aside>
                                <div class="content-container">
                                    <header class="main-header" id="header-container"></header>
                                    <main class="page-content" id="page-container"></main>
                                </div>
                            </div>
                        `;
                        const { Sidebar } = await import("../components/Sidebar.js");
                        const sidebar = new Sidebar();
                        sidebar.render(document.getElementById("sidebar-container"));
                        this.renderHeader(user);
                    }
                    
                    const pageContainer = document.getElementById("page-container");
                    pageContainer.innerHTML = "";
                    pageInstance.render(pageContainer);
                } else {
                    appContainer.innerHTML = "";
                    pageInstance.render(appContainer);
                }
            } catch (error) {
                console.error("Routing execution error:", error);
            }
        } else {
            console.error("404 - Route not found:", currentPath);
            this.navigate("/dashboard");
        }
    }

    /**
     * Render main dashboard header.
     * @param {Object} user 
     */
    renderHeader(user) {
        const header = document.getElementById("header-container");
        header.innerHTML = `
            <div class="header-breadcrumb">
                <span id="breadcrumb-text" style="font-weight: 600; font-size: 16px; letter-spacing: -0.5px;">GymOS</span>
            </div>
            <div class="header-user" style="display: flex; align-items: center; gap: 16px;">
                <span style="font-size: 13px; color: var(--color-text-secondary); font-weight: 500;">${user.email}</span>
                <button id="header-btn-logout" class="btn btn-secondary" style="padding: 6px 12px; font-size: 12px;">Sair</button>
            </div>
        `;
        document.getElementById("header-btn-logout").addEventListener("click", async () => {
            await Auth.signOut();
            this.navigate("/login");
        });
    }

    init() {
        this.handleRouting();
    }
}
