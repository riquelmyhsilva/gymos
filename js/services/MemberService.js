import { DB } from "../core/DB.js";
import { Member } from "../models/Member.js";
import { store } from "../core/Store.js";

/**
 * Service orchestrating member database queries, validations, and store commits.
 */
export class MemberService {
    /**
     * Fetch all members from database.
     * @returns {Promise<Array>}
     */
    static async getAll() {
        const members = await DB.getAll("members");
        store.setState({ members });
        return members;
    }

    /**
     * Get member by ID.
     * @param {string} id 
     * @returns {Promise<Object|null>}
     */
    static async getById(id) {
        return await DB.getById("members", id);
    }

    /**
     * Validate and create a new member record.
     * @param {Object} data 
     * @returns {Promise<Object>}
     */
    static async create(data) {
        const validation = Member.validate(data);
        if (!validation.valid) {
            throw { name: "ValidationError", errors: validation.errors };
        }
        const created = await DB.insert("members", data);
        const current = store.getState().members;
        store.setState({ members: [...current, created] });
        return created;
    }

    /**
     * Validate and update an existing member.
     * @param {string} id 
     * @param {Object} data 
     * @returns {Promise<Object>}
     */
    static async update(id, data) {
        const validation = Member.validate({ ...data, id });
        if (!validation.valid) {
            throw { name: "ValidationError", errors: validation.errors };
        }
        const updated = await DB.update("members", id, data);
        const current = store.getState().members;
        store.setState({
            members: current.map(m => m.id === id ? updated : m)
        });
        return updated;
    }

    /**
     * Delete member from database.
     * @param {string} id 
     * @returns {Promise<boolean>}
     */
    static async delete(id) {
        await DB.delete("members", id);
        const current = store.getState().members;
        store.setState({
            members: current.filter(m => m.id !== id)
        });
        return true;
    }

    /**
     * Set up real-time observer subscription for members.
     * @returns {function} unsubscribe function
     */
    static subscribe() {
        return DB.subscribe("members", (members) => {
            store.setState({ members });
        });
    }
}
export { MemberService as default };
