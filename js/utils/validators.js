/**
 * Utility functions for form and model field validation.
 */

/**
 * Validates email format.
 * @param {string} email 
 * @returns {boolean}
 */
export function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

/**
 * Validates Brazilian CPF checksum.
 * @param {string} cpf 
 * @returns {boolean}
 */
export function isValidCPF(cpf) {
    if (!cpf) return false;
    const clean = cpf.replace(/[^\d]/g, "");
    if (clean.length !== 11) return false;
    if (/^(\d)\1{10}$/.test(clean)) return false;
    
    let sum = 0;
    for (let i = 0; i < 9; i++) {
        sum += parseInt(clean.charAt(i)) * (10 - i);
    }
    let rev = 11 - (sum % 11);
    if (rev === 10 || rev === 11) rev = 0;
    if (rev !== parseInt(clean.charAt(9))) return false;
    
    sum = 0;
    for (let i = 0; i < 10; i++) {
        sum += parseInt(clean.charAt(i)) * (11 - i);
    }
    rev = 11 - (sum % 11);
    if (rev === 10 || rev === 11) rev = 0;
    if (rev !== parseInt(clean.charAt(10))) return false;
    
    return true;
}

/**
 * Validates standard ISO Date YYYY-MM-DD.
 * @param {string} dateStr 
 * @returns {boolean}
 */
export function isValidDate(dateStr) {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    return d instanceof Date && !isNaN(d.getTime());
}
