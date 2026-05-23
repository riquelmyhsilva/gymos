/**
 * Reusable paginated Data Table component.
 */
export class Table {
    /**
     * Create a paginated data table component.
     * @param {Object} options { columns, actions, pageSize }
     */
    constructor(options = {}) {
        this.columns = options.columns || [];
        this.actions = options.actions || [];
        this.pageSize = options.pageSize || 10;
        this.currentPage = 1;
        this.data = [];
        this.container = null;
    }

    /**
     * Renders the table grid and pagination controls.
     * @param {HTMLElement} container 
     * @param {Array} data 
     */
    render(container, data = []) {
        this.container = container;
        this.data = data;
        this.currentPage = 1;
        this.draw();
    }

    /**
     * Update table content dynamically.
     * @param {Array} data 
     */
    updateData(data) {
        this.data = data;
        this.draw();
    }

    /**
     * Main drawing method.
     */
    draw() {
        if (!this.container) return;
        this.container.innerHTML = "";

        const totalPages = Math.max(1, Math.ceil(this.data.length / this.pageSize));
        if (this.currentPage > totalPages) this.currentPage = totalPages;

        const startIndex = (this.currentPage - 1) * this.pageSize;
        const endIndex = Math.min(startIndex + this.pageSize, this.data.length);
        const paginatedData = this.data.slice(startIndex, endIndex);

        const wrapper = document.createElement("div");
        wrapper.className = "table-responsive-wrapper";
        wrapper.style.overflowX = "auto";
        wrapper.style.width = "100%";

        const table = document.createElement("table");
        table.style = `
            width: 100%;
            border-collapse: collapse;
            font-size: 14px;
            text-align: left;
        `;

        const thead = document.createElement("thead");
        thead.style.borderBottom = "2px solid var(--color-border)";
        
        const trHeader = document.createElement("tr");
        this.columns.forEach(col => {
            const th = document.createElement("th");
            th.style.padding = "12px 16px";
            th.style.fontWeight = "600";
            th.style.color = "var(--color-text-secondary)";
            th.textContent = col.label;
            trHeader.appendChild(th);
        });

        if (this.actions.length > 0) {
            const thActions = document.createElement("th");
            thActions.style.padding = "12px 16px";
            thActions.style.fontWeight = "600";
            thActions.style.color = "var(--color-text-secondary)";
            thActions.style.textAlign = "right";
            thActions.textContent = "Ações";
            trHeader.appendChild(thActions);
        }
        thead.appendChild(trHeader);
        table.appendChild(thead);

        const tbody = document.createElement("tbody");
        if (paginatedData.length === 0) {
            const trEmpty = document.createElement("tr");
            const tdEmpty = document.createElement("td");
            tdEmpty.colSpan = this.columns.length + (this.actions.length > 0 ? 1 : 0);
            tdEmpty.style.padding = "24px 16px";
            tdEmpty.style.textAlign = "center";
            tdEmpty.style.color = "var(--color-text-secondary)";
            tdEmpty.textContent = "Nenhum registro encontrado.";
            trEmpty.appendChild(tdEmpty);
            tbody.appendChild(trEmpty);
        } else {
            paginatedData.forEach(row => {
                const tr = document.createElement("tr");
                tr.style.borderBottom = "1px solid var(--color-border)";
                tr.style.transition = "background-color 0.15s ease";
                tr.addEventListener("mouseover", () => tr.style.backgroundColor = "rgba(255, 255, 255, 0.02)");
                tr.addEventListener("mouseout", () => tr.style.backgroundColor = "transparent");

                this.columns.forEach(col => {
                    const td = document.createElement("td");
                    td.style.padding = "14px 16px";
                    
                    if (col.render) {
                        const cellContent = col.render(row);
                        if (cellContent instanceof HTMLElement) {
                            td.appendChild(cellContent);
                        } else {
                            td.innerHTML = cellContent;
                        }
                    } else {
                        td.textContent = row[col.key] !== undefined ? row[col.key] : "";
                    }
                    tr.appendChild(td);
                });

                if (this.actions.length > 0) {
                    const tdActions = document.createElement("td");
                    tdActions.style.padding = "14px 16px";
                    tdActions.style.display = "flex";
                    tdActions.style.gap = "8px";
                    tdActions.style.justifyContent = "flex-end";

                    this.actions.forEach(action => {
                        const btn = document.createElement("button");
                        btn.className = `btn ${action.class || "btn-secondary"}`;
                        btn.style.padding = "6px 10px";
                        btn.style.fontSize = "12px";
                        btn.textContent = action.label;
                        btn.addEventListener("click", () => action.onClick(row));
                        tdActions.appendChild(btn);
                    });
                    tr.appendChild(tdActions);
                }
                tbody.appendChild(tr);
            });
        }
        table.appendChild(tbody);
        wrapper.appendChild(table);
        this.container.appendChild(wrapper);

        if (this.data.length > 0) {
            const paginationContainer = document.createElement("div");
            paginationContainer.style = `
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-top: 16px;
                padding: 8px 0;
            `;

            const info = document.createElement("span");
            info.style.fontSize = "13px";
            info.style.color = "var(--color-text-secondary)";
            info.textContent = `Exibindo de ${startIndex + 1} a ${endIndex} de ${this.data.length} registros`;
            paginationContainer.appendChild(info);

            const buttonsGroup = document.createElement("div");
            buttonsGroup.style.display = "flex";
            buttonsGroup.style.gap = "6px";

            const btnPrev = document.createElement("button");
            btnPrev.className = "btn btn-secondary";
            btnPrev.style.padding = "6px 12px";
            btnPrev.style.fontSize = "13px";
            btnPrev.textContent = "Anterior";
            btnPrev.disabled = this.currentPage === 1;
            btnPrev.addEventListener("click", () => {
                this.currentPage--;
                this.draw();
            });
            buttonsGroup.appendChild(btnPrev);

            const btnNext = document.createElement("button");
            btnNext.className = "btn btn-secondary";
            btnNext.style.padding = "6px 12px";
            btnNext.style.fontSize = "13px";
            btnNext.textContent = "Próximo";
            btnNext.disabled = this.currentPage === totalPages;
            btnNext.addEventListener("click", () => {
                this.currentPage++;
                this.draw();
            });
            buttonsGroup.appendChild(btnNext);

            paginationContainer.appendChild(buttonsGroup);
            this.container.appendChild(paginationContainer);
        }
    }
}
export { Table as default };
