import { isValidDate } from "../utils/validators.js";

/**
 * CheckIn Model Schema definition and validation rules.
 */
export class CheckIn {
    /**
     * Validate CheckIn record structure.
     * @param {Object} data 
     * @returns {{ valid: boolean, errors: Object }}
     */
    static validate(data) {
        const errors = {};

        if (!data.memberId) {
            errors.memberId = "ID do aluno associado é obrigatório.";
        }

        if (data.timestamp && !isValidDate(data.timestamp)) {
            errors.timestamp = "Marcação de horário inválida.";
        }

        const validTipos = ["entrada", "saida"];
        if (data.tipo && !validTipos.includes(data.tipo)) {
            errors.tipo = "Tipo de check-in deve ser 'entrada' ou 'saida'.";
        }

        if (!data.modalidade || data.modalidade.trim().length === 0) {
            errors.modalidade = "A modalidade do check-in deve ser informada.";
        }

        return {
            valid: Object.keys(errors).length === 0,
            errors
        };
    }
}
export { CheckIn as default };
