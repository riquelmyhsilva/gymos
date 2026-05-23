import { store } from "../core/Store.js";

/**
 * Global Sidebar navigation component with collapsing toggle.
 */
export class Sidebar {
    constructor() {
        this.unsubscribe = null;
    }

    /**
     * Renders the sidebar inside the container.
     * @param {HTMLElement} container 
     */
    render(container) {
        this.unsubscribe = store.subscribe((state) => {
            const currentRoute = state.ui.currentRoute;
            const sidebarOpen = state.ui.sidebarOpen;

            container.innerHTML = `
                <div class="sidebar ${sidebarOpen ? '' : 'collapsed'}" style="width: ${sidebarOpen ? '240px' : '64px'}; height: 100vh; background-color: var(--color-bg-surface); border-right: 1px solid var(--color-border); display: flex; flex-direction: column; transition: var(--transition-smooth); flex-shrink: 0;">
                    <div class="sidebar-logo" style="height: 64px; display: flex; align-items: center; padding: 0 20px; border-bottom: 1px solid var(--color-border); overflow: hidden; justify-content: space-between; flex-shrink: 0;">
                        <span style="font-weight: 700; font-size: 20px; color: var(--color-text-primary); display: ${sidebarOpen ? 'block' : 'none'}; letter-spacing: -0.5px;">GymOS</span>
                        <button id="sidebar-toggle" style="background: none; border: none; color: var(--color-text-secondary); cursor: pointer; padding: 4px; display: flex; align-items: center; justify-content: center;">
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                ${sidebarOpen ? '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>' : '<line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line>'}
                            </svg>
                        </button>
                    </div>
                    <nav class="sidebar-nav" style="flex: 1; padding: 16px 8px; display: flex; flex-direction: column; gap: 4px; overflow-y: auto;">
                        ${this.renderNavItem("/dashboard", "Dashboard", `
                            <rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect>
                            <rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect>
                        `, currentRoute, sidebarOpen)}
                        
                        ${this.renderNavItem("/members", "Alunos", `
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle>
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                        `, currentRoute, sidebarOpen)}
                        
                        ${this.renderNavItem("/plans", "Planos", `
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line>
                            <line x1="16" y1="17" x2="8" y2="17"></line>
                        `, currentRoute, sidebarOpen)}
                        
                        ${this.renderNavItem("/checkin", "Check-in", `
                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                        `, currentRoute, sidebarOpen)}
                        
                        ${this.renderNavItem("/financeiro", "Financeiro", `
                            <line x1="12" y1="1" x2="12" y2="23"></line>
                            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                        `, currentRoute, sidebarOpen)}
                        
                        ${this.renderNavItem("/workouts", "Treinos", `
                            <line x1="6" y1="3" x2="6" y2="21"></line><line x1="18" y1="3" x2="18" y2="21"></line>
                            <line x1="12" y1="3" x2="12" y2="21"></line><line x1="3" y1="12" x2="21" y2="12"></line>
                        `, currentRoute, sidebarOpen)}
                        
                        ${this.renderNavItem("/relatorios", "Relatórios", `
                            <line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line>
                            <line x1="6" y1="20" x2="6" y2="14"></line>
                        `, currentRoute, sidebarOpen)}
                        
                        ${this.renderNavItem("/configuracoes", "Configurações", `
                            <circle cx="12" cy="12" r="3"></circle>
                            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                        `, currentRoute, sidebarOpen)}
                    </nav>
                </div>
            `;

            container.querySelector("#sidebar-toggle").addEventListener("click", () => {
                const nextSidebarState = !sidebarOpen;
                localStorage.setItem("gymos_sidebar_open", nextSidebarState);
                store.setState({ ui: { sidebarOpen: nextSidebarState } });
            });
        });
    }

    /**
     * Renders a navigation item.
     */
    renderNavItem(route, label, svgInner, currentRoute, sidebarOpen) {
        const isActive = currentRoute.startsWith(route);
        const linkStyle = `
            display: flex;
            align-items: center;
            padding: 12px 14px;
            border-radius: var(--radius-sm);
            color: ${isActive ? 'var(--color-accent)' : 'var(--color-text-secondary)'};
            background-color: ${isActive ? 'rgba(108, 99, 255, 0.08)' : 'transparent'};
            font-weight: ${isActive ? '600' : '500'};
            font-size: 14px;
            gap: 12px;
            transition: var(--transition-fast);
            cursor: pointer;
            overflow: hidden;
            white-space: nowrap;
        `;
        
        return `
            <a href="#${route}" style="${linkStyle}" class="sidebar-item">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0;">
                    ${svgInner}
                </svg>
                <span style="display: ${sidebarOpen ? 'inline' : 'none'};">${label}</span>
            </a>
        `;
    }

    destroy() {
        if (this.unsubscribe) {
            this.unsubscribe();
        }
    }
}
