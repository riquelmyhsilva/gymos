/**
 * Plan Model Schema definition and validation rules.
 */
export class Plan {
    /**
     * Validate Plan record structure.
     * @param {Object} data 
     * @returns {{ valid: boolean, errors: Object }}
     */
    static validate(data) {
        const errors = {};

        if (!data.nome || data.nome.trim().length < 2) {
            errors.nome = "Nome do plano deve conter no mínimo 2 caracteres.";
        }

        if (data.preco === undefined || isNaN(data.preco) || data.preco <= 0) {
            errors.preco = "O preço do plano deve ser maior que R$ 0,00.";
        }

        if (!data.duracao || isNaN(data.duracao) || data.duracao <= 0) {
            errors.duracao = "A duração deve ser de pelo menos 1 dia.";
        }

        if (!data.modalidades || !Array.isArray(data.modalidades) || data.modalidades.length === 0) {
            errors.modalidades = "Selecione ao menos 1 modalidade.";
        }

        return {
            valid: Object.keys(errors).length === 0,
            errors
        };
    }
}
export { Plan as default };
