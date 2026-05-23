import { DB } from "../core/DB.js";
import { Payment } from "../models/Payment.js";
import { store } from "../core/Store.js";

/**
 * Service managing financial operations and payment registrations.
 */
export class FinanceService {
    /**
     * Get all payments.
     * @returns {Promise<Array>}
     */
    static async getAllPayments() {
        const payments = await DB.getAll("payments");
        store.setState({ payments });
        return payments;
    }

    /**
     * Get payments by member ID.
     * @param {string} memberId 
     * @returns {Promise<Array>}
     */
    static async getPaymentsByMember(memberId) {
        return await DB.query("payments", [{ field: "memberId", op: "==", value: memberId }]);
    }

    /**
     * Create a new payment record.
     * @param {Object} data 
     * @returns {Promise<Object>}
     */
    static async createPayment(data) {
        const validation = Payment.validate(data);
        if (!validation.valid) {
            throw { name: "ValidationError", errors: validation.errors };
        }
        const created = await DB.insert("payments", data);
        const current = store.getState().payments;
        store.setState({ payments: [...current, created] });
        return created;
    }

    /**
     * Confirms and registers a payment transaction.
     * @param {string} paymentId 
     * @param {string} metodoPagamento 
     * @returns {Promise<Object>}
     */
    static async registrarPagamento(paymentId, metodoPagamento) {
        const payment = await DB.getById("payments", paymentId);
        if (!payment) {
            throw new Error("Lançamento de pagamento não encontrado.");
        }

        const updateData = {
            status: "pago",
            metodoPagamento,
            dataPagamento: new Date().toISOString()
        };

        const updated = await DB.update("payments", paymentId, updateData);
        
        // Auto restore member status to active upon payment check
        const member = await DB.getById("members", payment.memberId);
        if (member && (member.status === "vencido" || member.status === "pendente")) {
            const nextVenc = new Date();
            nextVenc.setDate(nextVenc.getDate() + 30);
            
            await DB.update("members", member.id, {
                status: "ativo",
                dataVencimento: nextVenc.toISOString().split("T")[0]
            });
            
            const refreshedMember = await DB.getById("members", member.id);
            const currentMembers = store.getState().members;
            store.setState({
                members: currentMembers.map(m => m.id === member.id ? refreshedMember : m)
            });
        }

        const currentPayments = store.getState().payments;
        store.setState({
            payments: currentPayments.map(p => p.id === paymentId ? updated : p)
        });

        return updated;
    }

    /**
     * Subscribe to real-time payments updates.
     * @returns {function} unsubscribe function
     */
    static subscribe() {
        return DB.subscribe("payments", (payments) => {
            store.setState({ payments });
        });
    }
}
export { FinanceService as default };
