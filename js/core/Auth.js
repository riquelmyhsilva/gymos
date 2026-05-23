import { auth } from "./firebase.js";
import { signInWithEmailAndPassword, signOut as fbSignOut, onAuthStateChanged, GoogleAuthProvider, signInWithPopup } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

/**
 * Service to manage Firebase Authentication state and credentials.
 */
export class Auth {
    /**
     * Authenticates a user with email and password.
     * @param {string} email 
     * @param {string} password 
     * @returns {Promise<import("https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js").UserCredential>}
     */
    static signIn(email, password) {
        return signInWithEmailAndPassword(auth, email, password);
    }

    /**
     * Authenticates a user using Google Provider.
     * @returns {Promise<import("https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js").UserCredential>}
     */
    static signInWithGoogle() {
        const provider = new GoogleAuthProvider();
        return signInWithPopup(auth, provider);
    }

    /**
     * Signs out the current authenticated user.
     * @returns {Promise<void>}
     */
    static signOut() {
        return fbSignOut(auth);
    }

    /**
     * Registers a listener to monitor authentication state changes.
     * @param {function} callback 
     * @returns {function} unsubscribe function
     */
    static onAuthChange(callback) {
        return onAuthStateChanged(auth, callback);
    }

    /**
     * Gets the currently authenticated user.
     * @returns {import("https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js").User|null}
     */
    static getCurrentUser() {
        return auth.currentUser;
    }
}
