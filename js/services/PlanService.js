import { DB } from "../core/DB.js";
import { Plan } from "../models/Plan.js";
import { store } from "../core/Store.js";

/**
 * Service managing Plan operations.
 */
export class PlanService {
    /**
     * Get all plans from database.
     * @returns {Promise<Array>}
     */
    static async getAll() {
        const plans = await DB.getAll("plans");
        store.setState({ plans });
        return plans;
    }

    /**
     * Get plan by ID.
     * @param {string} id 
     * @returns {Promise<Object|null>}
     */
    static async getById(id) {
        return await DB.getById("plans", id);
    }

    /**
     * Create a new plan.
     * @param {Object} data 
     * @returns {Promise<Object>}
     */
    static async create(data) {
        const validation = Plan.validate(data);
        if (!validation.valid) {
            throw { name: "ValidationError", errors: validation.errors };
        }
        const created = await DB.insert("plans", data);
        const current = store.getState().plans;
        store.setState({ plans: [...current, created] });
        return created;
    }

    /**
     * Update an existing plan.
     * @param {string} id 
     * @param {Object} data 
     * @returns {Promise<Object>}
     */
    static async update(id, data) {
        const validation = Plan.validate({ ...data, id });
        if (!validation.valid) {
            throw { name: "ValidationError", errors: validation.errors };
        }
        const updated = await DB.update("plans", id, data);
        const current = store.getState().plans;
        store.setState({
            plans: current.map(p => p.id === id ? updated : p)
        });
        return updated;
    }

    /**
     * Delete a plan.
     * @param {string} id 
     * @returns {Promise<boolean>}
     */
    static async delete(id) {
        await DB.delete("plans", id);
        const current = store.getState().plans;
        store.setState({
            plans: current.filter(p => p.id !== id)
        });
        return true;
    }

    /**
     * Subscribe to real-time updates of plans.
     * @returns {function} unsubscribe function
     */
    static subscribe() {
        return DB.subscribe("plans", (plans) => {
            store.setState({ plans });
        });
    }
}
export { PlanService as default };
