import { Auth } from "../core/Auth.js";
import { Toast } from "../components/Toast.js";

/**
 * Login screen view component.
 */
export default class Login {
    constructor() {}

    /**
     * Renders the login screen structure and binds event handlers.
     * @param {HTMLElement} container 
     */
    render(container) {
        container.innerHTML = `
            <div class="auth-container">
                <div class="card" style="width: 100%; max-width: 400px; padding: 32px;">
                    <div style="text-align: center; margin-bottom: 24px;">
                        <h1 style="font-size: 28px; font-weight: 700; color: var(--color-text-primary); margin-bottom: 8px; letter-spacing: -1px;">GymOS</h1>
                        <p style="font-size: 14px; color: var(--color-text-secondary);">Gerenciador de Academia Inteligente</p>
                    </div>
                    <form id="login-form" novalidate>
                        <div class="form-group">
                            <label class="form-label" for="email">E-mail Administrativo</label>
                            <input class="form-control" type="email" id="email" required placeholder="admin@gymos.com" autocomplete="email">
                        </div>
                        <div class="form-group" style="margin-bottom: 24px;">
                            <label class="form-label" for="password">Senha de Acesso</label>
                            <input class="form-control" type="password" id="password" required placeholder="••••••••" autocomplete="current-password">
                        </div>
                        <button type="submit" id="btn-login-submit" class="btn btn-primary" style="width: 100%; height: 44px; font-weight: 600;">
                            <span>Entrar no Sistema</span>
                            <div class="spinner hidden" id="login-spinner" style="width: 16px; height: 16px; border-width: 2px;"></div>
                        </button>
                    </form>
                    <div style="display: flex; align-items: center; justify-content: center; gap: 8px; margin: 20px 0; color: var(--color-text-secondary); font-size: 13px;">
                        <span style="flex: 1; height: 1px; background-color: var(--color-border);"></span>
                        <span>ou</span>
                        <span style="flex: 1; height: 1px; background-color: var(--color-border);"></span>
                    </div>
                    <button type="button" id="btn-login-google" class="btn btn-secondary" style="width: 100%; height: 44px; display: flex; align-items: center; justify-content: center; gap: 10px; font-weight: 600;">
                        <svg viewBox="0 0 24 24" width="18" height="18" style="flex-shrink: 0;">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                        </svg>
                        <span>Entrar com Google</span>
                    </button>
                </div>
            </div>
        `;

        const form = container.querySelector("#login-form");
        const submitBtn = container.querySelector("#btn-login-submit");
        const spinner = container.querySelector("#login-spinner");
        const googleBtn = container.querySelector("#btn-login-google");

        googleBtn.addEventListener("click", async () => {
            try {
                googleBtn.disabled = true;
                await Auth.signInWithGoogle();
                Toast.success("Acesso autorizado via Google!");
            } catch (err) {
                console.error("Google Login failed:", err);
                Toast.error("Falha no login com Google: " + (err.message || ""));
                googleBtn.disabled = false;
            }
        });

        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const email = form.email.value.trim();
            const password = form.password.value;

            if (!email || !password) {
                Toast.error("Preencha todos os campos obrigatórios.");
                return;
            }

            try {
                submitBtn.disabled = true;
                spinner.classList.remove("hidden");

                await Auth.signIn(email, password);
                Toast.success("Acesso autorizado!");
            } catch (err) {
                console.error("Login failed:", err);
                let message = "Falha na autenticação. Verifique os dados.";
                if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
                    message = "Usuário ou senha inválidos.";
                } else if (err.code === "auth/invalid-email") {
                    message = "Formato de e-mail inválido.";
                }
                Toast.error(message);
                submitBtn.disabled = false;
                spinner.classList.add("hidden");
            }
        });
    }
}
export { Login };
