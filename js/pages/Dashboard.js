import { ReportService } from "../services/ReportService.js";
import { CheckInService } from "../services/CheckInService.js";
import { MemberService } from "../services/MemberService.js";
import { Chart } from "../components/Chart.js";
import { Table } from "../components/Table.js";
import { store } from "../core/Store.js";

/**
 * Main dashboard view component.
 */
export class Dashboard {
    constructor() {
        this.table = new Table({
            columns: [
                { 
                    key: "timestamp", 
                    label: "Hora", 
                    render: (row) => new Date(row.timestamp).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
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
            pageSize: 5
        });
        this.unsubscribe = null;
    }

    /**
     * Renders dashboard screen.
     * @param {HTMLElement} container 
     */
    render(container) {
        container.innerHTML = `
            <div class="dashboard-page">
                <div style="margin-bottom: 24px;">
                    <h1 style="font-size: 28px; font-weight: 700; color: var(--color-text-primary); margin-bottom: 4px; letter-spacing: -0.5px;">Dashboard</h1>
                    <p style="color: var(--color-text-secondary); font-size: 14px;">Métricas operacionais e análises da academia em tempo real.</p>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 24px;">
                    <div class="card">
                        <span style="font-size: 11px; font-weight: 600; color: var(--color-text-secondary); text-transform: uppercase;">Alunos Ativos</span>
                        <div id="kpi-active-members" style="font-size: 28px; font-weight: 700; color: var(--color-accent); margin-top: 6px;">0</div>
                    </div>
                    <div class="card">
                        <span style="font-size: 11px; font-weight: 600; color: var(--color-text-secondary); text-transform: uppercase;">Acessos de Hoje</span>
                        <div id="kpi-checkins-today" style="font-size: 28px; font-weight: 700; color: var(--color-accent); margin-top: 6px;">0</div>
                    </div>
                    <div class="card">
                        <span style="font-size: 11px; font-weight: 600; color: var(--color-text-secondary); text-transform: uppercase;">Faturamento Mensal</span>
                        <div id="kpi-revenue-monthly" style="font-size: 28px; font-weight: 700; color: var(--color-success); margin-top: 6px;">R$ 0,00</div>
                    </div>
                    <div class="card">
                        <span style="font-size: 11px; font-weight: 600; color: var(--color-text-secondary); text-transform: uppercase;">Mensalidades Atrasadas</span>
                        <div id="kpi-overdue-payments" style="font-size: 28px; font-weight: 700; color: var(--color-danger); margin-top: 6px;">0</div>
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(360px, 1fr)); gap: 20px; margin-bottom: 24px;">
                    <div class="card" style="display: flex; flex-direction: column; gap: 12px;">
                        <h3 style="font-size: 15px; font-weight: 600; color: var(--color-text-primary);">Histórico de Faturamento (R$)</h3>
                        <div id="chart-revenue-container"></div>
                    </div>
                    <div class="card" style="display: flex; flex-direction: column; gap: 12px;">
                        <h3 style="font-size: 15px; font-weight: 600; color: var(--color-text-primary);">Acessos Recentes por Dia</h3>
                        <div id="chart-attendance-container"></div>
                    </div>
                </div>

                <div class="card" style="display: flex; flex-direction: column; gap: 16px;">
                    <h3 style="font-size: 15px; font-weight: 600; color: var(--color-text-primary);">Últimos Acessos</h3>
                    <div id="dashboard-checkins-table"></div>
                </div>
            </div>
        `;

        const tblContainer = container.querySelector("#dashboard-checkins-table");

        this.unsubscribe = store.subscribe(async (state) => {
            const kpis = await ReportService.getDashboardKPIs();
            const activeEl = document.getElementById("kpi-active-members");
            const checkinsEl = document.getElementById("kpi-checkins-today");
            const revEl = document.getElementById("kpi-revenue-monthly");
            const overdueEl = document.getElementById("kpi-overdue-payments");

            if (activeEl) activeEl.textContent = kpis.activeMembers.toString();
            if (checkinsEl) checkinsEl.textContent = kpis.checkinsToday.toString();
            if (revEl) revEl.textContent = `R$ ${kpis.monthlyRevenue.toFixed(2).replace(".", ",")}`;
            if (overdueEl) overdueEl.textContent = kpis.overduePayments.toString();

            const revHist = await ReportService.getRevenueHistory(6);
            const attHist = await ReportService.getAttendanceHistory(10);
            
            const chartRev = document.getElementById("chart-revenue-container");
            const chartAtt = document.getElementById("chart-attendance-container");

            if (chartRev) Chart.render(chartRev, { data: revHist, type: "bar" });
            if (chartAtt) Chart.render(chartAtt, { data: attHist, type: "line" });

            const sortedCheckins = [...state.checkins]
                .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
                .slice(0, 5);
            this.table.render(tblContainer, sortedCheckins);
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
export { Dashboard as default };
