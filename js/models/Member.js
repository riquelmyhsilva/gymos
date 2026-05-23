import { isValidEmail, isValidCPF, isValidDate } from "../utils/validators.js";

/**
 * Member Model Schema definition and validation rules.
 */
export class Member {
    /**
     * Validate member record structure.
     * @param {Object} data 
     * @returns {{ valid: boolean, errors: Object }}
     */
    static validate(data) {
        const errors = {};

        if (!data.nome || data.nome.trim().length < 3) {
            errors.nome = "Nome deve conter no mínimo 3 caracteres.";
        }

        if (!data.cpf || !isValidCPF(data.cpf)) {
            errors.cpf = "CPF informado é inválido.";
        }

        if (!data.email || !isValidEmail(data.email)) {
            errors.email = "Endereço de e-mail inválido.";
        }

        if (!data.telefone || data.telefone.trim().replace(/\D/g, "").length < 10) {
            errors.telefone = "Telefone celular inválido.";
        }

        if (!data.dataNascimento || !isValidDate(data.dataNascimento)) {
            errors.dataNascimento = "Data de nascimento inválida.";
        }

        if (!data.planId) {
            errors.planId = "Definição de plano é obrigatória.";
        }

        if (!data.dataInicio || !isValidDate(data.dataInicio)) {
            errors.dataInicio = "Data de início de matrícula inválida.";
        }

        if (data.dataVencimento && !isValidDate(data.dataVencimento)) {
            errors.dataVencimento = "Data de vencimento inválida.";
        }

        const validStatuses = ["ativo", "vencido", "pendente", "inativo"];
        if (data.status && !validStatuses.includes(data.status)) {
            errors.status = "Status do aluno inválido.";
        }

        return {
            valid: Object.keys(errors).length === 0,
            errors
        };
    }
}
export { Member as default };
