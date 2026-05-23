import { MemberService } from "../services/MemberService.js";
import { PlanService } from "../services/PlanService.js";
import { CheckInService } from "../services/CheckInService.js";
import { Calendar } from "../components/Calendar.js";
import { Table } from "../components/Table.js";
import { store } from "../core/Store.js";

/**
 * Manager Reports page view component.
 */
export class Relatorios {
    constructor() {
        this.selectedReport = "inadimplentes";
        this.table = new Table({
            columns: [],
            actions: [],
            pageSize: 10
        });
        this.unsubscribe = null;
    }

    /**
     * Renders reports screen structure.
     * @param {HTMLElement} container 
     */
    render(container) {
        container.innerHTML = `
            <div class="reports-page">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 16px;">
                    <div>
                        <h1 style="font-size: 28px; font-weight: 700; color: var(--color-text-primary); margin-bottom: 4px; letter-spacing: -0.5px;">Relatórios Gerenciais</h1>
                        <p style="color: var(--color-text-secondary); font-size: 14px;">Frequência de check-ins, inadimplência e aniversariantes.</p>
                    </div>
                    <button id="btn-print-report" class="btn btn-secondary">🖨 Imprimir Relatório</button>
                </div>

                <div class="card" style="margin-bottom: 24px;">
                    <h3 style="font-size: 15px; font-weight: 600; color: var(--color-text-primary); margin-bottom: 12px;">Mapa de Calor de Acessos</h3>
                    <div id="heatmap-container"></div>
                </div>

                <div style="display: flex; gap: 12px; margin-bottom: 20px; border-bottom: 1px solid var(--color-border);">
                    <button id="rep-inadimplentes" class="btn" style="background: none; border: none; padding: 12px 16px; font-weight: 600; cursor: pointer;">Inadimplentes</button>
                    <button id="rep-aniversariantes" class="btn" style="background: none; border: none; padding: 12px 16px; font-weight: 600; cursor: pointer;">Aniversariantes</button>
                    <button id="rep-planos" class="btn" style="background: none; border: none; padding: 12px 16px; font-weight: 600; cursor: pointer;">Distribuição de Planos</button>
                </div>

                <div class="card" id="report-table-container"></div>
            </div>
        `;

        const heatmapContainer = container.querySelector("#heatmap-container");
        const tableContainer = container.querySelector("#report-table-container");
        const printBtn = container.querySelector("#btn-print-report");

        const btnInadimplentes = container.querySelector("#rep-inadimplentes");
        const btnAniversariantes = container.querySelector("#rep-aniversariantes");
        const btnPlanos = container.querySelector("#rep-planos");

        const selectReport = (type) => {
            this.selectedReport = type;
            [btnInadimplentes, btnAniversariantes, btnPlanos].forEach(b => {
                b.style.color = "var(--color-text-secondary)";
                b.style.borderBottom = "none";
            });

            let activeBtn = btnInadimplentes;
            if (type === "aniversariantes") activeBtn = btnAniversariantes;
            else if (type === "planos") activeBtn = btnPlanos;

            activeBtn.style.color = "var(--color-accent)";
            activeBtn.style.borderBottom = "2px solid var(--color-accent)";

            this.updateReportTable();
        };

        btnInadimplentes.addEventListener("click", () => selectReport("inadimplentes"));
        btnAniversariantes.addEventListener("click", () => selectReport("aniversariantes"));
        btnPlanos.addEventListener("click", () => selectReport("planos"));

        printBtn.addEventListener("click", () => window.print());

        selectReport("inadimplentes");

        this.unsubscribe = store.subscribe((state) => {
            Calendar.render(heatmapContainer, state.checkins);
            this.updateReportTable();
        });

        CheckInService.subscribe();
        MemberService.subscribe();
        PlanService.subscribe();
    }

    updateReportTable() {
        const container = document.getElementById("report-table-container");
        if (!container) return;

        const members = store.getState().members;
        const plans = store.getState().plans;

        if (this.selectedReport === "inadimplentes") {
            const list = members.filter(m => m.status === "vencido");
            
            const table = new Table({
                columns: [
                    { key: "nome", label: "Aluno" },
                    { key: "telefone", label: "Telefone" },
                    { key: "email", label: "E-mail" },
                    { 
                        key: "dataVencimento", 
                        label: "Plano Vencido em", 
                        render: (row) => new Date(row.dataVencimento + "T12:00:00").toLocaleDateString("pt-BR")
                    }
                ],
                actions: [],
                pageSize: 10
            });
            table.render(container, list);

        } else if (this.selectedReport === "aniversariantes") {
            const currentMonth = new Date().getMonth();
            const list = members.filter(m => {
                if (!m.dataNascimento) return false;
                const dob = new Date(m.dataNascimento + "T12:00:00");
                return dob.getMonth() === currentMonth;
            });

            list.sort((a, b) => {
                const dayA = new Date(a.dataNascimento + "T12:00:00").getDate();
                const dayB = new Date(b.dataNascimento + "T12:00:00").getDate();
                return dayA - dayB;
            });

            const table = new Table({
                columns: [
                    { key: "nome", label: "Aluno" },
                    { key: "telefone", label: "Telefone" },
                    { 
                        key: "dataNascimento", 
                        label: "Dia do Aniversário", 
                        render: (row) => {
                            const date = new Date(row.dataNascimento + "T12:00:00");
                            return `${date.getDate()} de ${date.toLocaleDateString("pt-BR", { month: "long" })}`;
                        }
                    }
                ],
                actions: [],
                pageSize: 10
            });
            table.render(container, list);

        } else if (this.selectedReport === "planos") {
            const planCounts = {};
            plans.forEach(p => {
                planCounts[p.id] = { nome: p.nome, count: 0 };
            });

            members.forEach(m => {
                if (planCounts[m.planId]) {
                    planCounts[m.planId].count++;
                }
            });

            const list = Object.values(planCounts).sort((a, b) => b.count - a.count);

            const table = new Table({
                columns: [
                    { key: "nome", label: "Plano" },
                    { key: "count", label: "Alunos Matriculados" }
                ],
                actions: [],
                pageSize: 10
            });
            table.render(container, list);
        }
    }

    destroy() {
        if (this.unsubscribe) {
            this.unsubscribe();
        }
    }
}
export { Relatorios as default };
