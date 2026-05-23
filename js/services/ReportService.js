import { DB } from "../core/DB.js";

/**
 * Service calculating reports, KPIs, and aggregates.
 */
export class ReportService {
    /**
     * Compute current KPI dashboard stats.
     * @returns {Promise<Object>}
     */
    static async getDashboardKPIs() {
        const todayStr = new Date().toISOString().split("T")[0];
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0];

        const [members, checkins, payments] = await Promise.all([
            DB.getAll("members"),
            DB.getAll("checkins"),
            DB.getAll("payments")
        ]);

        const activeMembers = members.filter(m => m.status === "ativo").length;
        const checkinsToday = checkins.filter(c => c.timestamp.startsWith(todayStr)).length;

        const monthlyRevenue = payments
            .filter(p => p.status === "pago" && p.dataPagamento && p.dataPagamento >= startOfMonth)
            .reduce((sum, p) => sum + (p.valor - (p.desconto || 0)), 0);

        const overduePayments = payments.filter(p => 
            p.status !== "pago" && 
            p.status !== "cancelado" && 
            p.dataVencimento < todayStr
        ).length;

        return {
            activeMembers,
            checkinsToday,
            monthlyRevenue: monthlyRevenue / 100,
            overduePayments
        };
    }

    /**
     * Aggregates revenue data by reference (YYYY-MM) for charts.
     * @param {number} [monthsCount=6] 
     * @returns {Promise<Array>}
     */
    static async getRevenueHistory(monthsCount = 6) {
        const payments = await DB.getAll("payments");
        const paid = payments.filter(p => p.status === "pago");
        
        const groups = {};
        paid.forEach(p => {
            const ref = p.referencia || p.dataPagamento.split("T")[0].substring(0, 7);
            if (!groups[ref]) groups[ref] = 0;
            groups[ref] += (p.valor - (p.desconto || 0));
        });

        const sortedRefs = Object.keys(groups).sort().slice(-monthsCount);
        return sortedRefs.map(ref => ({
            label: ref,
            value: groups[ref] / 100
        }));
    }

    /**
     * Aggregates daily check-ins for the last N days.
     * @param {number} [daysCount=15] 
     * @returns {Promise<Array>}
     */
    static async getAttendanceHistory(daysCount = 15) {
        const checkins = await DB.getAll("checkins");
        const daysMap = {};
        
        for (let i = 0; i < daysCount; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split("T")[0];
            daysMap[dateStr] = 0;
        }

        checkins.forEach(c => {
            const dateStr = c.timestamp.split("T")[0];
            if (daysMap[dateStr] !== undefined) {
                daysMap[dateStr]++;
            }
        });

        return Object.entries(daysMap)
            .map(([date, count]) => ({ 
                label: date.substring(8, 10) + "/" + date.substring(5, 7), 
                value: count 
            }))
            .reverse();
    }
}
export { ReportService as default };
