import { DB } from "../core/DB.js";
import { CheckIn } from "../models/CheckIn.js";
import { store } from "../core/Store.js";

/**
 * Service managing access control check-ins.
 */
export class CheckInService {
    /**
     * Get all check-ins.
     * @returns {Promise<Array>}
     */
    static async getAll() {
        const checkins = await DB.getAll("checkins");
        store.setState({ checkins });
        return checkins;
    }

    /**
     * Validates and registers a check-in by CPF.
     * @param {string} cpf 
     * @returns {Promise<Object>}
     */
    static async registrarCheckIn(cpf) {
        const cleanCpf = cpf.replace(/[^\d]/g, "");
        if (!cleanCpf) {
            throw new Error("CPF inválido.");
        }

        // Fetch all to support comparison without CPF format constraints
        const allMembers = await DB.getAll("members");
        const member = allMembers.find(m => m.cpf.replace(/[^\d]/g, "") === cleanCpf);

        if (!member) {
            throw new Error("Aluno não encontrado com o CPF informado.");
        }

        const todayStr = new Date().toISOString().split("T")[0];
        
        if (member.status === "inativo") {
            throw new Error("Acesso Negado: Aluno com cadastro inativo.");
        }

        if (member.dataVencimento < todayStr || member.status === "vencido") {
            if (member.status !== "vencido") {
                await DB.update("members", member.id, { status: "vencido" });
            }
            throw new Error(`Acesso Negado: Plano vencido em ${member.dataVencimento}.`);
        }

        const plan = await DB.getById("plans", member.planId);
        const modalidade = plan && plan.modalidades ? plan.modalidades[0] : "musculação";

        const checkinData = {
            memberId: member.id,
            timestamp: new Date().toISOString(),
            tipo: "entrada",
            modalidade
        };

        const validation = CheckIn.validate(checkinData);
        if (!validation.valid) {
            throw { name: "ValidationError", errors: validation.errors };
        }

        const created = await DB.insert("checkins", checkinData);
        
        const current = store.getState().checkins;
        store.setState({ checkins: [created, ...current] });

        return {
            member,
            checkin: created,
            plan
        };
    }

    /**
     * Subscribe to real-time check-ins.
     * @returns {function} unsubscribe function
     */
    static subscribe() {
        return DB.subscribe("checkins", (checkins) => {
            store.setState({ checkins });
        });
    }
}
export { CheckInService as default };
