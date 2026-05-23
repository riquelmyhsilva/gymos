import { eventBus } from "./EventBus.js";

/**
 * Centralized Store for managing GymOS global state immutably.
 */
export class Store {
    constructor() {
        this.state = {
            members: [],
            plans: [],
            checkins: [],
            payments: [],
            workouts: [],
            ui: {
                currentRoute: "",
                sidebarOpen: localStorage.getItem("gymos_sidebar_open") !== "false",
                activeModal: null,
                toasts: []
            },
            config: {
                gymName: "GymOS Academia",
                cnpj: "00.000.000/0001-00",
                timezone: "America/Sao_Paulo",
                currency: "BRL"
            }
        };
        this.subscribers = [];
    }

    /**
     * Get read-only copy of the current state.
     * @returns {Object}
     */
    getState() {
        return structuredClone(this.state);
    }

    /**
     * Updates the state. Mutates state immutably and notifies subscribers.
     * @param {Object} partialState 
     * @param {string} [actionType] Event category to emit to EventBus
     */
    setState(partialState, actionType = "state:change") {
        // Deep merge or update root properties
        const nextState = { ...this.state };
        for (const [key, value] of Object.entries(partialState)) {
            if (typeof value === "object" && value !== null && !Array.isArray(value)) {
                nextState[key] = { ...nextState[key], ...value };
            } else {
                nextState[key] = value;
            }
        }
        
        this.state = structuredClone(nextState);
        
        // Notify store subscribers
        this.subscribers.forEach(cb => cb(this.state));
        
        // Emit via EventBus
        eventBus.emit(actionType, this.state);
    }

    /**
     * Subscribe to state changes.
     * @param {function} callback 
     * @returns {function} unsubscribe function
     */
    subscribe(callback) {
        this.subscribers.push(callback);
        callback(this.state);
        return () => {
            this.subscribers = this.subscribers.filter(cb => cb !== callback);
        };
    }
}

export const store = new Store();
