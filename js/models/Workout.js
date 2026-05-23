/**
 * Workout Model Schema definition and validation rules.
 */
export class Workout {
    /**
     * Validate Workout record structure.
     * @param {Object} data 
     * @returns {{ valid: boolean, errors: Object }}
     */
    static validate(data) {
        const errors = {};

        if (!data.memberId) {
            errors.memberId = "ID do aluno é obrigatório.";
        }

        if (!data.nome || data.nome.trim().length < 2) {
            errors.nome = "O nome da ficha de treino (ex: Treino A) é obrigatório.";
        }

        if (!data.exercicios || !Array.isArray(data.exercicios) || data.exercicios.length === 0) {
            errors.exercicios = "Adicione ao menos um exercício na ficha.";
        } else {
            const exErrors = [];
            data.exercicios.forEach((ex, idx) => {
                const errs = {};
                if (!ex.nome || ex.nome.trim().length === 0) errs.nome = "Nome é obrigatório.";
                if (ex.series === undefined || isNaN(ex.series) || ex.series <= 0) errs.series = "Séries inválidas.";
                if (!ex.repeticoes || ex.repeticoes.trim().length === 0) errs.repeticoes = "Repetições obrigatórias.";
                if (Object.keys(errs).length > 0) {
                    exErrors[idx] = errs;
                }
            });
            if (exErrors.some(e => e !== undefined)) {
                errors.exercicios = "Existem pendências no preenchimento de exercícios.";
                errors.exerciciosDetalhados = exErrors;
            }
        }

        return {
            valid: Object.keys(errors).length === 0,
            errors
        };
    }
}
export { Workout as default };
