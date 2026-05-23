import { MemberService } from "../services/MemberService.js";
import { PlanService } from "../services/PlanService.js";
import { Table } from "../components/Table.js";
import { Modal } from "../components/Modal.js";
import { Form } from "../components/Form.js";
import { Toast } from "../components/Toast.js";
import { store } from "../core/Store.js";
import { ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js";
import { storage } from "../core/firebase.js";

/**
 * Members page view controller.
 */
export class Members {
    constructor() {
        this.table = new Table({
            columns: [
                { 
                    key: "foto", 
                    label: "Foto", 
                    render: (row) => {
                        const src = row.foto || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80";
                        return `<img src="${src}" style="width: 36px; height: 36px; border-radius: 50%; object-fit: cover; border: 1px solid var(--color-border);">`;
                    } 
                },
                { key: "nome", label: "Nome" },
                { key: "cpf", label: "CPF" },
                { key: "email", label: "E-mail" },
                { 
                    key: "status", 
                    label: "Status", 
                    render: (row) => {
                        const statusColors = {
                            ativo: "badge-success",
                            vencido: "badge-danger",
                            pendente: "badge-warning",
                            inativo: "badge-info"
                        };
                        return `<span class="badge ${statusColors[row.status] || 'badge-info'}">${row.status}</span>`;
                    }
                }
            ],
            actions: [
                { label: "Treino", class: "btn-secondary", onClick: (row) => this.handleTreino(row) },
                { label: "Editar", class: "btn-secondary", onClick: (row) => this.handleEdit(row) },
                { label: "Excluir", class: "btn-danger", onClick: (row) => this.handleDelete(row) }
            ],
            pageSize: 6
        });
        this.unsubscribe = null;
        this.searchTerm = "";
    }

    /**
     * Renders screen.
     * @param {HTMLElement} container 
     */
    render(container) {
        container.innerHTML = `
            <div class="members-page">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 16px;">
                    <div>
                        <h1 style="font-size: 28px; font-weight: 700; color: var(--color-text-primary); margin-bottom: 4px; letter-spacing: -0.5px;">Alunos</h1>
                        <p style="color: var(--color-text-secondary); font-size: 14px;">Controle de matrículas, treinos e cadastros.</p>
                    </div>
                    <button id="btn-add-member" class="btn btn-primary">Novo Aluno</button>
                </div>

                <div class="card" style="margin-bottom: 20px; padding: 16px;">
                    <input type="text" id="member-search" class="form-control" placeholder="Buscar aluno por nome ou CPF..." style="max-width: 360px;">
                </div>

                <div class="card" id="members-table-container"></div>
            </div>
        `;

        const tableContainer = container.querySelector("#members-table-container");
        const searchInput = container.querySelector("#member-search");
        container.querySelector("#btn-add-member").addEventListener("click", () => this.handleCreate());

        const doSearch = this.debounce((val) => {
            this.searchTerm = val.toLowerCase().trim();
            this.updateTable(store.getState().members);
        }, 300);

        searchInput.addEventListener("input", (e) => doSearch(e.target.value));

        this.unsubscribe = store.subscribe((state) => {
            this.updateTable(state.members);
        });

        MemberService.subscribe();
        PlanService.subscribe();
    }

    debounce(fn, delay) {
        let timeout;
        return function (...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => fn.apply(this, args), delay);
        };
    }

    updateTable(members) {
        const container = document.getElementById("members-table-container");
        if (!container) return;

        let filtered = [...members];
        if (this.searchTerm) {
            filtered = members.filter(m => 
                m.nome.toLowerCase().includes(this.searchTerm) || 
                m.cpf.replace(/\D/g, "").includes(this.searchTerm)
            );
        }

        this.table.render(container, filtered);
    }

    handleCreate() {
        const modal = new Modal();
        let step = 1;
        let memberData = {};
        let selectedFile = null;

        const wizardContainer = document.createElement("div");
        wizardContainer.style.display = "flex";
        wizardContainer.style.flexDirection = "column";
        wizardContainer.style.gap = "20px";

        const renderStep = () => {
            wizardContainer.innerHTML = "";
            
            const progress = document.createElement("div");
            progress.style = "display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 13px; font-weight: 600;";
            progress.innerHTML = `
                <span style="color: ${step >= 1 ? 'var(--color-accent)' : 'var(--color-text-secondary)'};">1. Dados Pessoais</span>
                <span style="color: ${step >= 2 ? 'var(--color-accent)' : 'var(--color-text-secondary)'};">2. Plano & Início</span>
                <span style="color: ${step >= 3 ? 'var(--color-accent)' : 'var(--color-text-secondary)'};">3. Foto Perfil</span>
            `;
            wizardContainer.appendChild(progress);

            const formDiv = document.createElement("div");
            wizardContainer.appendChild(formDiv);

            if (step === 1) {
                const schema = [
                    { name: "nome", label: "Nome Completo", type: "text", required: true, placeholder: "Roberto Souza" },
                    { name: "cpf", label: "CPF", type: "text", required: true, placeholder: "000.000.000-00" },
                    { name: "email", label: "E-mail", type: "email", required: true, placeholder: "roberto@email.com" },
                    { name: "telefone", label: "Telefone Celular", type: "text", required: true, placeholder: "(11) 99999-9999" },
                    { name: "dataNascimento", label: "Data de Nascimento", type: "date", required: true },
                    { name: "sexo", label: "Sexo", type: "select", options: [{ value: "M", label: "Masculino" }, { value: "F", label: "Feminino" }, { value: "Outro", label: "Outro" }], required: true }
                ];
                
                const form = new Form(schema, (values) => {
                    memberData = { ...memberData, ...values };
                    step = 2;
                    renderStep();
                });
                form.render(formDiv);
                form.setValues(memberData);
                
                const submit = formDiv.querySelector("button[type='submit']");
                submit.textContent = "Avançar";
            } 
            else if (step === 2) {
                const plans = store.getState().plans;
                const planOptions = plans.map(p => ({ value: p.id, label: `${p.nome} (R$ ${(p.preco / 100).toFixed(2)})` }));

                const schema = [
                    { name: "planId", label: "Selecionar Plano", type: "select", options: planOptions, required: true },
                    { name: "dataInicio", label: "Data de Início", type: "date", required: true },
                    { name: "status", label: "Status Inicial", type: "select", options: [{ value: "ativo", label: "Ativo" }, { value: "pendente", label: "Pendente" }], required: true }
                ];

                const form = new Form(schema, (values) => {
                    const plan = plans.find(p => p.id === values.planId);
                    const dur = plan ? plan.duracao : 30;
                    
                    const start = new Date(values.dataInicio + "T12:00:00");
                    start.setDate(start.getDate() + dur);
                    const vencimento = start.toISOString().split("T")[0];

                    memberData = { 
                        ...memberData, 
                        ...values, 
                        dataVencimento: vencimento 
                    };
                    step = 3;
                    renderStep();
                });

                form.render(formDiv);
                
                if (!memberData.dataInicio) {
                    memberData.dataInicio = new Date().toISOString().split("T")[0];
                }
                form.setValues(memberData);

                const btnGroup = document.createElement("div");
                btnGroup.style = "display: flex; gap: 12px; margin-top: 12px;";
                const btnBack = document.createElement("button");
                btnBack.type = "button";
                btnBack.className = "btn btn-secondary";
                btnBack.textContent = "Voltar";
                btnBack.addEventListener("click", () => {
                    memberData = { ...memberData, ...form.getValues() };
                    step = 1;
                    renderStep();
                });
                
                const submit = formDiv.querySelector("button[type='submit']");
                submit.textContent = "Avançar";
                submit.parentNode.insertBefore(btnBack, submit);
            } 
            else if (step === 3) {
                formDiv.innerHTML = `
                    <div style="display: flex; flex-direction: column; align-items: center; gap: 16px;">
                        <div id="photo-preview-container" style="width: 120px; height: 120px; border-radius: 50%; border: 2px dashed var(--color-border); display: flex; justify-content: center; align-items: center; overflow: hidden; background-color: var(--color-bg-elevated);">
                            <span style="font-size: 12px; color: var(--color-text-secondary);">Sem Foto</span>
                        </div>
                        <input type="file" id="member-photo-input" accept="image/*" class="form-control" style="font-size: 13px;">
                        <canvas id="photo-canvas" style="display: none;"></canvas>
                        
                        <div style="display: flex; gap: 12px; width: 100%; justify-content: flex-end; margin-top: 16px;">
                            <button id="btn-wizard-back" class="btn btn-secondary">Voltar</button>
                            <button id="btn-wizard-finish" class="btn btn-primary">Finalizar Cadastro</button>
                        </div>
                    </div>
                `;

                const fileInput = formDiv.querySelector("#member-photo-input");
                const previewContainer = formDiv.querySelector("#photo-preview-container");
                const canvas = formDiv.querySelector("#photo-canvas");

                if (selectedFile) {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        previewContainer.innerHTML = `<img src="${e.target.result}" style="width:100%; height:100%; object-fit:cover;">`;
                    };
                    reader.readAsDataURL(selectedFile);
                }

                fileInput.addEventListener("change", (e) => {
                    const file = e.target.files[0];
                    if (file) {
                        selectedFile = file;
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                            previewContainer.innerHTML = `<img src="${ev.target.result}" style="width:100%; height:100%; object-fit:cover;">`;
                            
                            const img = new Image();
                            img.onload = () => {
                                const ctx = canvas.getContext("2d");
                                canvas.width = 300;
                                canvas.height = 300;
                                const size = Math.min(img.width, img.height);
                                const x = (img.width - size) / 2;
                                const y = (img.height - size) / 2;
                                ctx.drawImage(img, x, y, size, size, 0, 0, 300, 300);
                            };
                            img.src = ev.target.result;
                        };
                        reader.readAsDataURL(file);
                    }
                });

                formDiv.querySelector("#btn-wizard-back").addEventListener("click", () => {
                    step = 2;
                    renderStep();
                });

                formDiv.querySelector("#btn-wizard-finish").addEventListener("click", async () => {
                    const finishBtn = formDiv.querySelector("#btn-wizard-finish");
                    finishBtn.disabled = true;
                    finishBtn.textContent = "Salvando...";

                    try {
                        const created = await MemberService.create({
                            ...memberData,
                            foto: null
                        });

                        let photoUrl = null;
                        if (selectedFile && canvas.width > 0) {
                            const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.85));
                            const storageRef = ref(storage, `members/${created.id}.jpg`);
                            await uploadBytes(storageRef, blob);
                            photoUrl = await getDownloadURL(storageRef);

                            await MemberService.update(created.id, {
                                ...created,
                                foto: photoUrl
                            });
                        }

                        Toast.success("Aluno cadastrado com sucesso!");
                        modal.close();
                    } catch (err) {
                        console.error(err);
                        finishBtn.disabled = false;
                        finishBtn.textContent = "Finalizar Cadastro";
                        Toast.error("Erro ao concluir o cadastro do aluno.");
                    }
                });
            }
        };

        renderStep();
        modal.open({
            title: "Cadastro de Aluno (Wizard)",
            content: wizardContainer,
            width: "560px"
        });
    }

    handleEdit(member) {
        const modal = new Modal();
        const contentDiv = document.createElement("div");
        const plans = store.getState().plans;
        const planOptions = plans.map(p => ({ value: p.id, label: p.nome }));

        const schema = [
            { name: "nome", label: "Nome Completo", type: "text", required: true },
            { name: "email", label: "E-mail", type: "email", required: true },
            { name: "telefone", label: "Telefone Celular", type: "text", required: true },
            { name: "planId", label: "Plano Selecionado", type: "select", options: planOptions, required: true },
            { name: "status", label: "Status", type: "select", options: [{ value: "ativo", label: "Ativo" }, { value: "vencido", label: "Vencido" }, { value: "pendente", label: "Pendente" }, { value: "inativo", label: "Inativo" }], required: true }
        ];

        const form = new Form(schema, async (values) => {
            try {
                await MemberService.update(member.id, {
                    ...member,
                    ...values
                });
                Toast.success("Aluno atualizado com sucesso!");
                modal.close();
            } catch (err) {
                if (err.name === "ValidationError") {
                    form.showErrors(err.errors);
                } else {
                    Toast.error("Erro ao atualizar aluno.");
                }
            }
        });

        form.render(contentDiv);
        form.setValues({
            nome: member.nome,
            email: member.email,
            telefone: member.telefone,
            planId: member.planId,
            status: member.status
        });

        modal.open({
            title: "Editar Aluno",
            content: contentDiv
        });
    }

    handleDelete(member) {
        const modal = new Modal();
        modal.open({
            title: "Excluir Aluno",
            content: `<p style="color:var(--color-text-primary);">Tem certeza que deseja excluir o cadastro de <strong>${member.nome}</strong>?</p>`,
            actions: [
                { label: "Cancelar", class: "btn-secondary" },
                { 
                    label: "Excluir", 
                    class: "btn-danger", 
                    onClick: async () => {
                        try {
                            await MemberService.delete(member.id);
                            Toast.success("Aluno removido com sucesso!");
                            modal.close();
                        } catch (err) {
                            Toast.error("Erro ao excluir aluno.");
                        }
                    } 
                }
            ]
        });
    }

    handleTreino(member) {
        window.location.hash = `#/workouts?memberId=${member.id}`;
    }

    destroy() {
        if (this.unsubscribe) {
            this.unsubscribe();
        }
    }
}
export { Members as default };
