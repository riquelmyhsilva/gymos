import { PlanService } from "../services/PlanService.js";
import { Table } from "../components/Table.js";
import { Modal } from "../components/Modal.js";
import { Form } from "../components/Form.js";
import { Toast } from "../components/Toast.js";
import { store } from "../core/Store.js";

/**
 * Plans and modalities page view component.
 */
export default class Plans {
    constructor() {
        this.table = new Table({
            columns: [
                { key: "nome", label: "Nome" },
                { key: "duracao", label: "Duração (dias)" },
                { 
                    key: "preco", 
                    label: "Preço", 
                    render: (row) => `R$ ${(row.preco / 100).toFixed(2).replace(".", ",")}` 
                },
                { 
                    key: "modalidades", 
                    label: "Modalidades", 
                    render: (row) => row.modalidades ? row.modalidades.join(", ") : "" 
                }
            ],
            actions: [
                { label: "Editar", class: "btn-secondary", onClick: (row) => this.handleEdit(row) },
                { label: "Excluir", class: "btn-danger", onClick: (row) => this.handleDelete(row) }
            ],
            pageSize: 5
        });
        this.unsubscribe = null;
    }

    /**
     * Renders Plans screen structure.
     * @param {HTMLElement} container 
     */
    render(container) {
        container.innerHTML = `
            <div class="plans-page">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                    <div>
                        <h1 style="font-size: 28px; font-weight: 700; color: var(--color-text-primary); margin-bottom: 4px; letter-spacing: -0.5px;">Planos & Modalidades</h1>
                        <p style="color: var(--color-text-secondary); font-size: 14px;">Gerencie planos da academia e seus valores.</p>
                    </div>
                    <button id="btn-add-plan" class="btn btn-primary">Adicionar Plano</button>
                </div>
                <div class="card" id="plans-table-container"></div>
            </div>
        `;

        container.querySelector("#btn-add-plan").addEventListener("click", () => this.handleCreate());
        const tableContainer = container.querySelector("#plans-table-container");

        this.unsubscribe = store.subscribe((state) => {
            this.table.render(tableContainer, state.plans);
        });

        PlanService.subscribe();
    }

    getFormSchema() {
        return [
            { name: "nome", label: "Nome do Plano", type: "text", required: true, placeholder: "Ex: Trimestral Completo" },
            { name: "preco", label: "Preço (R$)", type: "number", required: true, placeholder: "Ex: 129.90" },
            { name: "duracao", label: "Duração (em dias)", type: "number", required: true, placeholder: "Ex: 90" },
            { name: "modalidades", label: "Modalidades (separadas por vírgula)", type: "text", required: true, placeholder: "Ex: musculação, spinning, pilates" }
        ];
    }

    handleCreate() {
        const modal = new Modal();
        const contentDiv = document.createElement("div");
        
        const form = new Form(this.getFormSchema(), async (values) => {
            const formatted = {
                nome: values.nome,
                preco: Math.round(values.preco * 100),
                duracao: Number(values.duracao),
                modalidades: values.modalidades.split(",").map(m => m.trim()).filter(Boolean),
                ativo: true
            };

            try {
                await PlanService.create(formatted);
                Toast.success("Plano criado com sucesso!");
                modal.close();
            } catch (err) {
                if (err.name === "ValidationError") {
                    form.showErrors(err.errors);
                } else {
                    Toast.error("Erro ao criar plano.");
                }
            }
        });

        form.render(contentDiv);
        modal.open({
            title: "Criar Novo Plano",
            content: contentDiv
        });
    }

    handleEdit(plan) {
        const modal = new Modal();
        const contentDiv = document.createElement("div");

        const form = new Form(this.getFormSchema(), async (values) => {
            const formatted = {
                nome: values.nome,
                preco: Math.round(values.preco * 100),
                duracao: Number(values.duracao),
                modalidades: values.modalidades.split(",").map(m => m.trim()).filter(Boolean),
                ativo: plan.ativo
            };

            try {
                await PlanService.update(plan.id, formatted);
                Toast.success("Plano atualizado com sucesso!");
                modal.close();
            } catch (err) {
                if (err.name === "ValidationError") {
                    form.showErrors(err.errors);
                } else {
                    Toast.error("Erro ao atualizar plano.");
                }
            }
        });

        form.render(contentDiv);
        form.setValues({
            nome: plan.nome,
            preco: plan.preco / 100,
            duracao: plan.duracao,
            modalidades: plan.modalidades ? plan.modalidades.join(", ") : ""
        });

        modal.open({
            title: "Editar Plano",
            content: contentDiv
        });
    }

    handleDelete(plan) {
        const modal = new Modal();
        modal.open({
            title: "Confirmar Exclusão",
            content: `<p style="color: var(--color-text-primary);">Deseja mesmo remover o plano <strong>${plan.nome}</strong>?</p>`,
            actions: [
                { label: "Cancelar", class: "btn-secondary" },
                { 
                    label: "Excluir", 
                    class: "btn-danger", 
                    onClick: async () => {
                        try {
                            await PlanService.delete(plan.id);
                            Toast.success("Plano removido com sucesso!");
                            modal.close();
                        } catch (err) {
                            Toast.error("Erro ao remover plano.");
                        }
                    } 
                }
            ]
        });
    }

    destroy() {
        if (this.unsubscribe) {
            this.unsubscribe();
        }
    }
}
export { Plans };
