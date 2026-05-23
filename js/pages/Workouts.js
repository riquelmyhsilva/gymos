import { DB } from "../core/DB.js";
import { MemberService } from "../services/MemberService.js";
import { Workout } from "../models/Workout.js";
import { Modal } from "../components/Modal.js";
import { Toast } from "../components/Toast.js";

/**
 * Workout sheet manager page view component.
 */
export class Workouts {
    constructor() {
        this.selectedMember = null;
        this.workouts = [];
    }

    /**
     * Renders workouts screen based on URL parameters.
     * @param {HTMLElement} container 
     */
    async render(container) {
        const params = this.getQueryParams();
        const memberId = params.memberId;

        if (!memberId) {
            this.renderMemberSelection(container);
            return;
        }

        try {
            const member = await MemberService.getById(memberId);
            if (!member) {
                Toast.error("Aluno não encontrado.");
                window.location.hash = "#/workouts";
                return;
            }
            this.selectedMember = member;
            await this.loadWorkouts(memberId);
            this.renderWorkoutsView(container);
        } catch (err) {
            console.error(err);
            Toast.error("Erro ao carregar fichas de treino.");
        }
    }

    getQueryParams() {
        const hash = window.location.hash;
        const qIndex = hash.indexOf("?");
        if (qIndex === -1) return {};
        const query = hash.substring(qIndex + 1);
        const params = {};
        query.split("&").forEach(param => {
            const [key, val] = param.split("=");
            if (key) params[key] = decodeURIComponent(val || "");
        });
        return params;
    }

    async loadWorkouts(memberId) {
        this.workouts = await DB.query("workouts", [{ field: "memberId", op: "==", value: memberId }]);
    }

    renderMemberSelection(container) {
        container.innerHTML = `
            <div class="workouts-page">
                <div style="margin-bottom: 24px;">
                    <h1 style="font-size: 28px; font-weight: 700; color: var(--color-text-primary); margin-bottom: 4px; letter-spacing: -0.5px;">Fichas de Treino</h1>
                    <p style="color: var(--color-text-secondary); font-size: 14px;">Selecione um aluno para gerenciar suas fichas de treino.</p>
                </div>
                <div class="card" style="padding: 24px;">
                    <label class="form-label" style="font-size: 14px; margin-bottom: 8px;">Pesquisar Aluno</label>
                    <select id="select-member-workout" class="form-control" style="max-width: 400px; margin-bottom: 16px;">
                        <option value="" disabled selected>Escolha um aluno...</option>
                    </select>
                    <button id="btn-select-member" class="btn btn-primary">Ver Ficha de Treino</button>
                </div>
            </div>
        `;

        const select = container.querySelector("#select-member-workout");
        const btn = container.querySelector("#btn-select-member");

        MemberService.getAll().then(members => {
            members.sort((a, b) => a.nome.localeCompare(b.nome));
            members.forEach(m => {
                const opt = document.createElement("option");
                opt.value = m.id;
                opt.textContent = m.nome;
                select.appendChild(opt);
            });
        });

        btn.addEventListener("click", () => {
            const val = select.value;
            if (val) {
                window.location.hash = `#/workouts?memberId=${val}`;
            } else {
                Toast.warning("Selecione um aluno primeiro.");
            }
        });
    }

    renderWorkoutsView(container) {
        container.innerHTML = `
            <div class="workouts-page">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 16px;">
                    <div>
                        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 4px;">
                            <a href="#/workouts" class="btn btn-secondary" style="padding: 6px 12px; font-size: 13px;">← Voltar</a>
                            <h1 style="font-size: 24px; font-weight: 700; color: var(--color-text-primary); letter-spacing: -0.5px; margin: 0;">Fichas de ${this.selectedMember.nome}</h1>
                        </div>
                        <p style="color: var(--color-text-secondary); font-size: 14px; margin-left: 80px;">Gerencie as rotinas de exercícios do aluno.</p>
                    </div>
                    <button id="btn-add-workout" class="btn btn-primary">Criar Treino</button>
                </div>

                <div id="workouts-list-container" style="display: flex; flex-direction: column; gap: 20px;"></div>
            </div>
        `;

        container.querySelector("#btn-add-workout").addEventListener("click", () => this.handleCreateWorkout());
        this.drawWorkoutsList();
    }

    drawWorkoutsList() {
        const container = document.getElementById("workouts-list-container");
        if (!container) return;

        container.innerHTML = "";

        if (this.workouts.length === 0) {
            container.innerHTML = `
                <div class="card" style="text-align: center; padding: 40px;">
                    <p style="color: var(--color-text-secondary); margin-bottom: 12px;">Este aluno não possui fichas cadastradas.</p>
                    <button id="btn-first-workout" class="btn btn-secondary">Criar Primeiro Treino</button>
                </div>
            `;
            container.querySelector("#btn-first-workout").addEventListener("click", () => this.handleCreateWorkout());
            return;
        }

        this.workouts.forEach(workout => {
            const card = document.createElement("div");
            card.className = "card";
            card.style = "display: flex; flex-direction: column; gap: 16px;";

            const header = document.createElement("div");
            header.style = "display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--color-border); padding-bottom: 12px;";
            header.innerHTML = `
                <div>
                    <h3 style="font-size: 18px; font-weight: 600; color: var(--color-text-primary);">${workout.nome}</h3>
                    <p style="color: var(--color-text-secondary); font-size: 12px; margin-top: 2px;">Instrutor: ${workout.criadoPor || 'Prof. da Academia'}</p>
                </div>
                <div style="display: flex; gap: 8px;">
                    <button class="btn btn-secondary btn-edit-workout" style="padding: 6px 12px; font-size: 13px;">Editar</button>
                    <button class="btn btn-danger btn-delete-workout" style="padding: 6px 12px; font-size: 13px;">Excluir</button>
                </div>
            `;

            const exercisesList = document.createElement("div");
            exercisesList.style = "display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px;";
            
            workout.exercicios.forEach(ex => {
                const item = document.createElement("div");
                item.style = "padding: 12px; background: var(--color-bg-elevated); border-radius: var(--radius-sm); border: 1px solid var(--color-border);";
                item.innerHTML = `
                    <h4 style="font-size: 14px; font-weight: 600; color: var(--color-text-primary); margin-bottom: 4px;">${ex.nome}</h4>
                    <p style="font-size: 13px; color: var(--color-text-secondary);">Séries: <strong>${ex.series}</strong> | Reps: <strong>${ex.repeticoes}</strong></p>
                    <p style="font-size: 12px; color: var(--color-text-secondary); margin-top: 2px;">Carga: ${ex.carga || '-'} | Pausa: ${ex.descanso ? ex.descanso + 's' : '-'}</p>
                `;
                exercisesList.appendChild(item);
            });

            card.appendChild(header);
            card.appendChild(exercisesList);
            container.appendChild(card);

            card.querySelector(".btn-edit-workout").addEventListener("click", () => this.handleEditWorkout(workout));
            card.querySelector(".btn-delete-workout").addEventListener("click", () => this.handleDeleteWorkout(workout));
        });
    }

    handleCreateWorkout() {
        this.openWorkoutModal();
    }

    handleEditWorkout(workout) {
        this.openWorkoutModal(workout);
    }

    handleDeleteWorkout(workout) {
        const modal = new Modal();
        modal.open({
            title: "Confirmar Remoção",
            content: `<p style="color: var(--color-text-primary);">Deseja mesmo remover a ficha <strong>${workout.nome}</strong>?</p>`,
            actions: [
                { label: "Cancelar", class: "btn-secondary" },
                { 
                    label: "Excluir", 
                    class: "btn-danger", 
                    onClick: async () => {
                        try {
                            await DB.delete("workouts", workout.id);
                            Toast.success("Ficha removida com sucesso!");
                            await this.loadWorkouts(this.selectedMember.id);
                            this.drawWorkoutsList();
                            modal.close();
                        } catch (err) {
                            Toast.error("Erro ao remover ficha.");
                        }
                    } 
                }
            ]
        });
    }

    openWorkoutModal(workout = null) {
        const modal = new Modal();
        const content = document.createElement("div");
        content.style = "display: flex; flex-direction: column; gap: 16px;";

        content.innerHTML = `
            <div class="form-group">
                <label class="form-label" for="work-nome">Nome da Ficha</label>
                <input type="text" id="work-nome" class="form-control" placeholder="Ex: Treino A - Superior" value="${workout ? workout.nome : ''}">
            </div>
            <div class="form-group">
                <label class="form-label" for="work-instructor">Instrutor</label>
                <input type="text" id="work-instructor" class="form-control" placeholder="Professor Responsável" value="${workout ? (workout.criadoPor || '') : ''}">
            </div>

            <div style="border-top: 1px solid var(--color-border); padding-top: 16px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                    <h4 style="font-size: 14px; font-weight: 600; color: var(--color-text-primary);">Exercícios</h4>
                    <button type="button" id="btn-add-exercise-row" class="btn btn-secondary" style="padding: 4px 8px; font-size: 11px;">+ Adicionar</button>
                </div>
                <div id="exercises-editor-list" style="display: flex; flex-direction: column; gap: 8px;"></div>
            </div>
        `;

        const listContainer = content.querySelector("#exercises-editor-list");
        const addBtn = content.querySelector("#btn-add-exercise-row");

        const addRow = (ex = null) => {
            const row = document.createElement("div");
            row.className = "exercise-row";
            row.style = "display: grid; grid-template-columns: 2fr 1fr 1fr 1fr 1fr auto; gap: 8px; align-items: center;";
            row.innerHTML = `
                <input type="text" class="form-control ex-nome" placeholder="Exercício" value="${ex ? ex.nome : ''}" required>
                <input type="number" class="form-control ex-series" placeholder="Séries" value="${ex ? ex.series : '3'}" required min="1">
                <input type="text" class="form-control ex-reps" placeholder="Reps" value="${ex ? ex.repeticoes : '12'}" required>
                <input type="text" class="form-control ex-carga" placeholder="Carga" value="${ex ? (ex.carga || '') : ''}">
                <input type="number" class="form-control ex-descanso" placeholder="Pausa" value="${ex ? (ex.descanso || '') : ''}">
                <button type="button" class="btn btn-danger btn-remove-row" style="padding: 8px 10px; line-height: 1;">&times;</button>
            `;
            listContainer.appendChild(row);
            row.querySelector(".btn-remove-row").addEventListener("click", () => row.remove());
        };

        if (workout && workout.exercicios) {
            workout.exercicios.forEach(ex => addRow(ex));
        } else {
            addRow();
        }

        addBtn.addEventListener("click", () => addRow());

        modal.open({
            title: workout ? "Editar Ficha de Treino" : "Nova Ficha de Treino",
            content,
            width: "620px",
            actions: [
                { label: "Cancelar", class: "btn-secondary" },
                { 
                    label: "Salvar", 
                    class: "btn-primary", 
                    onClick: async () => {
                        const nome = content.querySelector("#work-nome").value.trim();
                        const criadoPor = content.querySelector("#work-instructor").value.trim();
                        
                        const rows = listContainer.querySelectorAll(".exercise-row");
                        const exercicios = [];
                        rows.forEach(r => {
                            const exNome = r.querySelector(".ex-nome").value.trim();
                            const series = Number(r.querySelector(".ex-series").value);
                            const repeticoes = r.querySelector(".ex-reps").value.trim();
                            const carga = r.querySelector(".ex-carga").value.trim();
                            const descanso = r.querySelector(".ex-descanso").value ? Number(r.querySelector(".ex-descanso").value) : null;
                            if (exNome) {
                                exercicios.push({ nome: exNome, series, repeticoes, carga, descanso });
                            }
                        });

                        const data = {
                            memberId: this.selectedMember.id,
                            nome,
                            criadoPor,
                            exercicios,
                            ativo: true
                        };

                        const validation = Workout.validate(data);
                        if (!validation.valid) {
                            Toast.warning(validation.errors.nome || validation.errors.exercicios || "Verifique as pendências nos exercícios.");
                            return;
                        }

                        try {
                            if (workout) {
                                await DB.update("workouts", workout.id, data);
                                Toast.success("Ficha de treino atualizada!");
                            } else {
                                await DB.insert("workouts", data);
                                Toast.success("Ficha de treino cadastrada!");
                            }
                            await this.loadWorkouts(this.selectedMember.id);
                            this.drawWorkoutsList();
                            modal.close();
                        } catch (err) {
                            Toast.error("Erro ao salvar treino.");
                        }
                    } 
                }
            ]
        });
    }
}
export { Workouts as default };
