import { FinanceService } from "../services/FinanceService.js";
import { MemberService } from "../services/MemberService.js";
import { PlanService } from "../services/PlanService.js";
import { Table } from "../components/Table.js";
import { Modal } from "../components/Modal.js";
import { Toast } from "../components/Toast.js";
import { store } from "../core/Store.js";

/**
 * Gym financial transactions view.
 */
export class Financeiro {
    constructor() {
        this.activeTab = "todos";
        this.table = new Table({
            columns: [
                { 
                    key: "dataVencimento", 
                    label: "Vencimento", 
                    render: (row) => new Date(row.dataVencimento + "T12:00:00").toLocaleDateString("pt-BR")
                },
                { 
                    key: "dataPagamento", 
                    label: "Pagamento", 
                    render: (row) => row.dataPagamento ? new Date(row.dataPagamento).toLocaleDateString("pt-BR") : "-"
                },
                { 
                    key: "memberId", 
                    label: "Aluno", 
                    render: (row) => {
                        const m = store.getState().members.find(member => member.id === row.memberId);
                        return m ? m.nome : "Desconhecido";
                    } 
                },
                { 
                    key: "planId", 
                    label: "Plano", 
                    render: (row) => {
                        const p = store.getState().plans.find(plan => plan.id === row.planId);
                        return p ? p.nome : "Excluído";
                    } 
                },
                { 
                    key: "valor", 
                    label: "Valor", 
                    render: (row) => `R$ ${(row.valor / 100).toFixed(2).replace(".", ",")}`
                },
                { 
                    key: "status", 
                    label: "Status", 
                    render: (row) => {
                        let badgeClass = "badge-info";
                        if (row.status === "pago") badgeClass = "badge-success";
                        else if (row.status === "cancelado") badgeClass = "badge-danger";
                        else if (row.status === "pendente") {
                            const isLate = row.dataVencimento < new Date().toISOString().split("T")[0];
                            badgeClass = isLate ? "badge-danger" : "badge-warning";
                            return `<span class="badge ${badgeClass}">${isLate ? 'atrasado' : 'pendente'}</span>`;
                        }
                        return `<span class="badge ${badgeClass}">${row.status}</span>`;
                    }
                }
            ],
            actions: [],
            pageSize: 8
        });
        this.unsubscribe = null;
    }

    /**
     * Renders financial screen.
     * @param {HTMLElement} container 
     */
    render(container) {
        container.innerHTML = `
            <div class="finance-page">
                <div style="margin-bottom: 24px;">
                    <h1 style="font-size: 28px; font-weight: 700; color: var(--color-text-primary); margin-bottom: 4px; letter-spacing: -0.5px;">Painel Financeiro</h1>
                    <p style="color: var(--color-text-secondary); font-size: 14px;">Gestão de mensalidades, recebimentos e fluxo de caixa.</p>
                </div>

                <div class="finance-summary" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 24px;">
                    <div class="card">
                        <span style="font-size: 11px; font-weight: 600; color: var(--color-text-secondary); text-transform: uppercase;">Total Recebido (Mês)</span>
                        <div id="fin-total-received" style="font-size: 24px; font-weight: 700; color: var(--color-success); margin-top: 6px;">R$ 0,00</div>
                    </div>
                    <div class="card">
                        <span style="font-size: 11px; font-weight: 600; color: var(--color-text-secondary); text-transform: uppercase;">Contas a Receber</span>
                        <div id="fin-total-pending" style="font-size: 24px; font-weight: 700; color: var(--color-warning); margin-top: 6px;">R$ 0,00</div>
                    </div>
                    <div class="card">
                        <span style="font-size: 11px; font-weight: 600; color: var(--color-text-secondary); text-transform: uppercase;">Faturas em Atraso</span>
                        <div id="fin-total-overdue" style="font-size: 24px; font-weight: 700; color: var(--color-danger); margin-top: 6px;">0</div>
                    </div>
                </div>

                <div style="display: flex; gap: 12px; border-bottom: 1px solid var(--color-border); margin-bottom: 20px;">
                    <button id="tab-todos" class="btn active" style="background: none; border: none; border-bottom: 2px solid var(--color-accent); color: var(--color-accent); font-weight: 600; border-radius: 0; padding: 12px 16px;">Todos os Lançamentos</button>
                    <button id="tab-atrasados" class="btn" style="background: none; border: none; color: var(--color-text-secondary); border-radius: 0; padding: 12px 16px;">Pendências / Atrasados</button>
                </div>

                <div class="card" id="finance-table-container"></div>
            </div>
        `;

        const tableContainer = container.querySelector("#finance-table-container");
        const tabTodos = container.querySelector("#tab-todos");
        const tabAtrasados = container.querySelector("#tab-atrasados");

        const selectTab = (tab) => {
            this.activeTab = tab;
            if (tab === "todos") {
                tabTodos.style.color = "var(--color-accent)";
                tabTodos.style.borderBottom = "2px solid var(--color-accent)";
                tabAtrasados.style.color = "var(--color-text-secondary)";
                tabAtrasados.style.borderBottom = "none";
            } else {
                tabAtrasados.style.color = "var(--color-accent)";
                tabAtrasados.style.borderBottom = "2px solid var(--color-accent)";
                tabTodos.style.color = "var(--color-text-secondary)";
                tabTodos.style.borderBottom = "none";
            }
            this.updateTable(store.getState().payments);
        };

        tabTodos.addEventListener("click", () => selectTab("todos"));
        tabAtrasados.addEventListener("click", () => selectTab("atrasados"));

        this.unsubscribe = store.subscribe((state) => {
            this.calculateSummary(state.payments);
            this.updateTable(state.payments);
        });

        FinanceService.subscribe();
        MemberService.subscribe();
        PlanService.subscribe();
    }

    calculateSummary(payments) {
        const todayStr = new Date().toISOString().split("T")[0];
        const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0];

        const received = payments
            .filter(p => p.status === "pago" && p.dataPagamento && p.dataPagamento >= startOfMonth)
            .reduce((sum, p) => sum + (p.valor - (p.desconto || 0)), 0);

        const pending = payments
            .filter(p => p.status === "pendente")
            .reduce((sum, p) => sum + (p.valor - (p.desconto || 0)), 0);

        const overdueCount = payments.filter(p => p.status === "pendente" && p.dataVencimento < todayStr).length;

        const totalRecEl = document.getElementById("fin-total-received");
        const totalPenEl = document.getElementById("fin-total-pending");
        const totalOveEl = document.getElementById("fin-total-overdue");

        if (totalRecEl) totalRecEl.textContent = `R$ ${(received / 100).toFixed(2).replace(".", ",")}`;
        if (totalPenEl) totalPenEl.textContent = `R$ ${(pending / 100).toFixed(2).replace(".", ",")}`;
        if (totalOveEl) totalOveEl.textContent = overdueCount.toString();
    }

    updateTable(payments) {
        const tableContainer = document.getElementById("finance-table-container");
        if (!tableContainer) return;

        let filtered = [...payments];
        if (this.activeTab === "atrasados") {
            filtered = payments.filter(p => p.status !== "pago" && p.status !== "cancelado");
        }

        filtered.sort((a, b) => b.dataVencimento.localeCompare(a.dataVencimento));

        const colActions = {
            key: "id",
            label: "Ação",
            render: (row) => {
                if (row.status === "pago") {
                    return `<span style="color: var(--color-success); font-weight: 600; font-size: 13px;">✔ Recebido</span>`;
                }
                if (row.status === "cancelado") {
                    return `<span style="color: var(--color-text-secondary); font-size: 13px;">Cancelado</span>`;
                }
                const btn = document.createElement("button");
                btn.className = "btn btn-primary";
                btn.style.padding = "4px 8px";
                btn.style.fontSize = "11px";
                btn.textContent = "Receber";
                btn.addEventListener("click", () => this.handleConfirmPayment(row));
                return btn;
            }
        };

        const customTable = new Table({
            columns: [...this.table.columns, colActions],
            actions: [],
            pageSize: this.table.pageSize
        });
        
        customTable.render(tableContainer, filtered);
    }

    handleConfirmPayment(payment) {
        const modal = new Modal();
        const content = document.createElement("div");
        content.innerHTML = `
            <p style="margin-bottom: 16px; color: var(--color-text-primary); font-size: 14px;">
                Selecione o método para confirmar o recebimento desta fatura:
            </p>
            <div class="form-group">
                <label class="form-label" for="pay-method">Método de Recebimento</label>
                <select id="pay-method" class="form-control">
                    <option value="pix">PIX</option>
                    <option value="cartao_credito">Cartão de Crédito</option>
                    <option value="cartao_debito">Cartão de Débito</option>
                    <option value="dinheiro">Dinheiro</option>
                    <option value="boleto">Boleto Bancário</option>
                </select>
            </div>
        `;

        modal.open({
            title: "Registrar Recebimento",
            content,
            actions: [
                { label: "Cancelar", class: "btn-secondary" },
                { 
                    label: "Confirmar Pago", 
                    class: "btn-primary", 
                    onClick: async () => {
                        const metodo = content.querySelector("#pay-method").value;
                        try {
                            await FinanceService.registrarPagamento(payment.id, metodo);
                            Toast.success("Mensalidade recebida com sucesso!");
                            modal.close();
                        } catch (err) {
                            Toast.error("Erro ao registrar pagamento.");
                        }
                    } 
                }
            ]
        });
    }

    destroy() {
        if (this.unsubscribe) {
            this.unsubscribe();
        }
    }
}
export { Financeiro as default };
