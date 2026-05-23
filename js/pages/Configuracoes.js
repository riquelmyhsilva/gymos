/**
 * Configuracoes page component.
 */
export default class Configuracoes {
    constructor() {}

    render(container) {
        container.innerHTML = `
            <div class="settings-page">
                <h1 style="font-size: 28px; font-weight: 700; color: var(--color-text-primary); margin-bottom: 4px; letter-spacing: -0.5px;">Configurações</h1>
                <p style="color: var(--color-text-secondary); margin-bottom: 24px; font-size: 14px;">Gerencie dados da academia, backups e preferências do sistema.</p>
                <div class="card" style="display: flex; flex-direction: column; gap: 20px;">
                    <div>
                        <h3 style="font-size: 16px; font-weight: 600; margin-bottom: 12px;">Preferências Globais</h3>
                        <div style="display: flex; gap: 12px; align-items: center;">
                            <button id="btn-theme-toggle" class="btn btn-secondary">Alterar Tema (Light/Dark)</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const themeBtn = container.querySelector("#btn-theme-toggle");
        themeBtn.addEventListener("click", () => {
            const currentTheme = document.documentElement.getAttribute("data-theme");
            const nextTheme = currentTheme === "dark" ? "light" : "dark";
            document.documentElement.setAttribute("data-theme", nextTheme);
            localStorage.setItem("gymos_theme", nextTheme);
        });
    }
}
