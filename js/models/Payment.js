import { isValidDate } from "../utils/validators.js";

/**
 * Payment Model Schema definition and validation rules.
 */
export class Payment {
    /**
     * Validate Payment record structure.
     * @param {Object} data 
     * @returns {{ valid: boolean, errors: Object }}
     */
    static validate(data) {
        const errors = {};

        if (!data.memberId) {
            errors.memberId = "ID do aluno é obrigatório.";
        }

        if (!data.planId) {
            errors.planId = "ID do plano associado é obrigatório.";
        }

        if (data.valor === undefined || isNaN(data.valor) || data.valor < 0) {
            errors.valor = "O valor da cobrança é inválido.";
        }

        if (data.desconto !== undefined && (isNaN(data.desconto) || data.desconto < 0)) {
            errors.desconto = "O valor de desconto é inválido.";
        }

        const validMetodos = ["dinheiro", "pix", "cartao_credito", "cartao_debito", "boleto"];
        if (data.metodoPagamento && !validMetodos.includes(data.metodoPagamento)) {
            errors.metodoPagamento = "Método de pagamento inválido.";
        }

        const validStatuses = ["pago", "pendente", "atrasado", "cancelado"];
        if (!data.status || !validStatuses.includes(data.status)) {
            errors.status = "Status de pagamento inválido.";
        }

        if (!data.dataVencimento || !isValidDate(data.dataVencimento)) {
            errors.dataVencimento = "Data de vencimento inválida.";
        }

        if (data.dataPagamento && !isValidDate(data.dataPagamento)) {
            errors.dataPagamento = "Data de pagamento inválida.";
        }

        if (!data.referencia || !/^\d{4}-\d{2}$/.test(data.referencia)) {
            errors.referencia = "A referência deve seguir o formato YYYY-MM (Ano-Mês).";
        }

        return {
            valid: Object.keys(errors).length === 0,
            errors
        };
    }
}
export { Payment as default };
