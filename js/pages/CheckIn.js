import { CheckInService } from "../services/CheckInService.js";
import { MemberService } from "../services/MemberService.js";
import { Table } from "../components/Table.js";
import { store } from "../core/Store.js";

/**
 * Access terminal / check-in page view.
 */
export default class CheckIn {
    constructor() {
        this.table = new Table({
            columns: [
                { 
                    key: "timestamp", 
                    label: "Horário", 
                    render: (row) => new Date(row.timestamp).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) 
                },
                { 
                    key: "memberId", 
                    label: "Aluno", 
                    render: (row) => {
                        const m = store.getState().members.find(member => member.id === row.memberId);
                        return m ? m.nome : "Desconhecido";
                    } 
                },
                { key: "modalidade", label: "Modalidade" }
            ],
            actions: [],
            pageSize: 8
        });
        this.unsubscribe = null;
    }

    /**
     * Renders CheckIn kiosk screen.
     * @param {HTMLElement} container 
     */
    render(container) {
        container.innerHTML = `
            <div class="checkin-page" style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; min-height: calc(100vh - 120px);">
                <div class="card" style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 24px; text-align: center; padding: 40px 24px;">
                    <div>
                        <h2 style="font-size: 24px; font-weight: 700; margin-bottom: 8px; letter-spacing: -0.5px;">Acesso da Catraca</h2>
                        <p style="color: var(--color-text-secondary); font-size: 14px;">Insira o CPF do aluno para validar entrada</p>
                    </div>
                    
                    <form id="checkin-kiosk-form" style="width: 100%; max-width: 320px; display: flex; flex-direction: column; gap: 12px;">
                        <input type="text" id="kiosk-cpf" class="form-control" placeholder="000.000.000-00" style="font-size: 22px; padding: 14px; text-align: center; font-weight: 600;" required autocomplete="off">
                        <button type="submit" class="btn btn-primary" style="height: 50px; font-size: 16px; font-weight: 600;">Validar Acesso</button>
                    </form>

                    <div id="checkin-feedback-card" style="display: none; width: 100%; max-width: 320px; padding: 24px; border-radius: var(--radius-md); text-align: center;">
                        <h3 id="feedback-title" style="font-size: 16px; font-weight: 700; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 1px;"></h3>
                        <p id="feedback-subtitle" style="font-size: 18px; font-weight: 600; margin-bottom: 4px; color: var(--color-text-primary);"></p>
                        <p id="feedback-detail" style="font-size: 13px; color: var(--color-text-secondary);"></p>
                    </div>
                </div>

                <div class="card" style="display: flex; flex-direction: column; gap: 16px; min-height: 400px;">
                    <div>
                        <h2 style="font-size: 20px; font-weight: 700; margin-bottom: 4px; letter-spacing: -0.5px;">Fluxo de Hoje</h2>
                        <p style="color: var(--color-text-secondary); font-size: 13px;">Histórico reativo de entradas no dia de hoje.</p>
                    </div>
                    <div id="checkin-table-container" style="flex: 1; overflow-y: auto;"></div>
                </div>
            </div>
        `;

        const form = container.querySelector("#checkin-kiosk-form");
        const cpfInput = container.querySelector("#kiosk-cpf");
        const feedbackCard = container.querySelector("#checkin-feedback-card");
        const feedbackTitle = container.querySelector("#feedback-title");
        const feedbackSubtitle = container.querySelector("#feedback-subtitle");
        const feedbackDetail = container.querySelector("#feedback-detail");

        cpfInput.addEventListener("input", (e) => {
            let v = e.target.value.replace(/\D/g, "");
            if (v.length > 11) v = v.slice(0, 11);
            if (v.length > 9) {
                v = `${v.slice(0, 3)}.${v.slice(3, 6)}.${v.slice(6, 9)}-${v.slice(9)}`;
            } else if (v.length > 6) {
                v = `${v.slice(0, 3)}.${v.slice(3, 6)}.${v.slice(6)}`;
            } else if (v.length > 3) {
                v = `${v.slice(0, 3)}.${v.slice(3)}`;
            }
            e.target.value = v;
        });

        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const cpf = cpfInput.value.trim();
            if (!cpf) return;

            feedbackCard.style.display = "none";

            try {
                const res = await CheckInService.registrarCheckIn(cpf);
                
                feedbackCard.style.display = "block";
                feedbackCard.style.backgroundColor = "rgba(34, 197, 94, 0.08)";
                feedbackCard.style.border = "1px solid var(--color-success)";
                feedbackTitle.style.color = "var(--color-success)";
                
                feedbackTitle.textContent = "✔ Acesso Liberado";
                feedbackSubtitle.textContent = res.member.nome;
                feedbackDetail.textContent = `Plano: ${res.plan ? res.plan.nome : 'N/A'} • Expira: ${new Date(res.member.dataVencimento).toLocaleDateString("pt-BR")}`;
                
                cpfInput.value = "";
                cpfInput.focus();
                
                setTimeout(() => {
                    if (cpfInput.value === "") feedbackCard.style.display = "none";
                }, 5000);
            } catch (err) {
                feedbackCard.style.display = "block";
                feedbackCard.style.backgroundColor = "rgba(239, 68, 68, 0.08)";
                feedbackCard.style.border = "1px solid var(--color-danger)";
                feedbackTitle.style.color = "var(--color-danger)";
                
                feedbackTitle.textContent = "✖ Acesso Negado";
                feedbackSubtitle.textContent = err.message || "Falha na validação.";
                feedbackDetail.textContent = "";
            }
        });

        const tableContainer = container.querySelector("#checkin-table-container");

        this.unsubscribe = store.subscribe((state) => {
            const todayStr = new Date().toISOString().split("T")[0];
            const todays = state.checkins.filter(c => c.timestamp.startsWith(todayStr));
            this.table.render(tableContainer, todays);
        });

        CheckInService.subscribe();
        MemberService.subscribe();
    }

    destroy() {
        if (this.unsubscribe) {
            this.unsubscribe();
        }
    }
}
export { CheckIn as default };
