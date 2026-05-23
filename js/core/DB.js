import { db } from "./firebase.js";
import { uuidv4 } from "../utils/uuid.js";
import {
    collection,
    doc,
    getDoc,
    getDocs,
    setDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    onSnapshot,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

/**
 * DB abstraction wrapping Firestore SDK for CRUD operations.
 */
export class DB {
    /**
     * Serializes Firestore timestamps into standard ISO strings.
     * @param {Object} data 
     * @returns {Object}
     */
    static serialize(data) {
        if (!data) return data;
        const serialized = { ...data };
        for (const [key, val] of Object.entries(serialized)) {
            if (val && typeof val === "object" && typeof val.toDate === "function") {
                serialized[key] = val.toDate().toISOString();
            }
        }
        return serialized;
    }

    /**
     * Get all documents from collection.
     * @param {string} entity 
     * @returns {Promise<Array>}
     */
    static async getAll(entity) {
        const colRef = collection(db, entity);
        const snapshot = await getDocs(colRef);
        return snapshot.docs.map(d => ({
            id: d.id,
            ...this.serialize(d.data())
        }));
    }

    /**
     * Get document by ID.
     * @param {string} entity 
     * @param {string} id 
     * @returns {Promise<Object|null>}
     */
    static async getById(entity, id) {
        const docRef = doc(db, entity, id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return {
                id: docSnap.id,
                ...this.serialize(docSnap.data())
            };
        }
        return null;
    }

    /**
     * Insert new document with UUIDv4.
     * @param {string} entity 
     * @param {Object} data 
     * @returns {Promise<Object>}
     */
    static async insert(entity, data) {
        const id = data.id || uuidv4();
        const docRef = doc(db, entity, id);
        const record = {
            ...data,
            id,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        };
        await setDoc(docRef, record);
        return {
            ...record,
            id,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
    }

    /**
     * Update existing document.
     * @param {string} entity 
     * @param {string} id 
     * @param {Object} data 
     * @returns {Promise<Object>}
     */
    static async update(entity, id, data) {
        const docRef = doc(db, entity, id);
        const updateData = {
            ...data,
            updatedAt: serverTimestamp()
        };
        await updateDoc(docRef, updateData);
        const updated = await this.getById(entity, id);
        return updated;
    }

    /**
     * Delete document by ID.
     * @param {string} entity 
     * @param {string} id 
     * @returns {Promise<boolean>}
     */
    static async delete(entity, id) {
        const docRef = doc(db, entity, id);
        await deleteDoc(docRef);
        return true;
    }

    /**
     * Query documents based on filters.
     * @param {string} entity 
     * @param {Array<Object>} predicates 
     * @returns {Promise<Array>}
     */
    static async query(entity, predicates = []) {
        const colRef = collection(db, entity);
        let q = colRef;
        const queryConstraints = predicates.map(p => where(p.field, p.op, p.value));
        if (queryConstraints.length > 0) {
            q = query(colRef, ...queryConstraints);
        }
        const snapshot = await getDocs(q);
        return snapshot.docs.map(d => ({
            id: d.id,
            ...this.serialize(d.data())
        }));
    }

    /**
     * Subscribe to updates on Snapshot.
     * @param {string} entity 
     * @param {function} callback 
     * @param {Array<Object>} predicates 
     * @returns {function} unsubscribe function
     */
    static subscribe(entity, callback, predicates = []) {
        const colRef = collection(db, entity);
        let q = colRef;
        const queryConstraints = predicates.map(p => where(p.field, p.op, p.value));
        if (queryConstraints.length > 0) {
            q = query(colRef, ...queryConstraints);
        }
        return onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(d => ({
                id: d.id,
                ...this.serialize(d.data())
            }));
            callback(data);
        }, (err) => {
            console.error(`Firestore subscription error on ${entity}:`, err);
        });
    }

    /**
     * Seed initial demo data dynamically if the collection is empty.
     */
    static async seed() {
        const members = await this.getAll("members");
        if (members.length > 0) {
            console.log("Database contains records. Skipping seed.");
            return;
        }
        console.log("Seeding Database...");
        const { runSeeder } = await import("../utils/seeder.js");
        await runSeeder(this);
    }
}
