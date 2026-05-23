/**
 * Declarative Form builder and validation handler component.
 */
export class Form {
    /**
     * Create a declarative form builder.
     * @param {Array<Object>} schema List of field definitions
     * @param {function} onSubmit Callback on submit
     */
    constructor(schema, onSubmit) {
        this.schema = schema;
        this.onSubmit = onSubmit;
        this.formElement = null;
    }

    /**
     * Renders form fields to a container.
     * @param {HTMLElement} container 
     */
    render(container) {
        const form = document.createElement("form");
        form.className = "declarative-form";
        form.style.display = "flex";
        form.style.flexDirection = "column";
        form.style.gap = "16px";

        this.schema.forEach(field => {
            const formGroup = document.createElement("div");
            formGroup.className = "form-group";
            formGroup.style.margin = "0";

            const label = document.createElement("label");
            label.className = "form-label";
            label.textContent = field.label + (field.required ? " *" : "");
            formGroup.appendChild(label);

            let input;
            if (field.type === "select") {
                input = document.createElement("select");
                input.className = "form-control";
                input.style.width = "100%";
                
                const defaultOpt = document.createElement("option");
                defaultOpt.value = "";
                defaultOpt.textContent = field.placeholder || "Selecione uma opção...";
                defaultOpt.disabled = true;
                defaultOpt.selected = true;
                input.appendChild(defaultOpt);

                if (field.options) {
                    field.options.forEach(opt => {
                        const option = document.createElement("option");
                        option.value = opt.value;
                        option.textContent = opt.label;
                        input.appendChild(option);
                    });
                }
            } else if (field.type === "textarea") {
                input = document.createElement("textarea");
                input.className = "form-control";
                input.rows = field.rows || 3;
                input.placeholder = field.placeholder || "";
            } else {
                input = document.createElement("input");
                input.type = field.type || "text";
                input.className = "form-control";
                input.placeholder = field.placeholder || "";
                if (field.min !== undefined) input.min = field.min;
                if (field.max !== undefined) input.max = field.max;
            }

            input.name = field.name;
            input.id = `input-${field.name}`;
            if (field.required) input.required = true;
            
            formGroup.appendChild(input);

            const errorText = document.createElement("span");
            errorText.className = "form-error";
            errorText.id = `error-${field.name}`;
            errorText.style.display = "none";
            formGroup.appendChild(errorText);

            form.appendChild(formGroup);
        });

        const submitBtn = document.createElement("button");
        submitBtn.type = "submit";
        submitBtn.className = "btn btn-primary";
        submitBtn.style.marginTop = "8px";
        submitBtn.textContent = "Confirmar";
        form.appendChild(submitBtn);

        this.formElement = form;
        container.appendChild(form);

        form.addEventListener("submit", (e) => {
            e.preventDefault();
            this.clearErrors();
            const values = this.getValues();
            if (this.onSubmit) {
                this.onSubmit(values, this);
            }
        });
    }

    /**
     * Gather form inputs.
     * @returns {Object}
     */
    getValues() {
        if (!this.formElement) return {};
        const values = {};
        this.schema.forEach(field => {
            const el = this.formElement[field.name];
            if (el) {
                if (field.type === "number") {
                    values[field.name] = el.value === "" ? null : Number(el.value);
                } else if (field.type === "checkbox") {
                    values[field.name] = el.checked;
                } else {
                    values[field.name] = el.value;
                }
            }
        });
        return values;
    }

    /**
     * Populate form values.
     * @param {Object} values 
     */
    setValues(values) {
        if (!this.formElement) return;
        this.schema.forEach(field => {
            const el = this.formElement[field.name];
            if (el && values[field.name] !== undefined) {
                if (field.type === "checkbox") {
                    el.checked = !!values[field.name];
                } else {
                    el.value = values[field.name] === null ? "" : values[field.name];
                }
            }
        });
    }

    /**
     * Show validation errors under inputs.
     * @param {Object} errors { fieldName: errorMessage }
     */
    showErrors(errors) {
        this.clearErrors();
        Object.entries(errors).forEach(([field, msg]) => {
            const errEl = this.formElement.querySelector(`#error-${field}`);
            const inputEl = this.formElement.querySelector(`#input-${field}`);
            if (errEl) {
                errEl.textContent = msg;
                errEl.style.display = "block";
            }
            if (inputEl) {
                inputEl.style.borderColor = "var(--color-danger)";
            }
        });
    }

    /**
     * Clear error messages.
     */
    clearErrors() {
        if (!this.formElement) return;
        this.schema.forEach(field => {
            const errEl = this.formElement.querySelector(`#error-${field}`);
            const inputEl = this.formElement.querySelector(`#input-${field}`);
            if (errEl) {
                errEl.style.display = "none";
            }
            if (inputEl) {
                inputEl.style.borderColor = "var(--color-border)";
            }
        });
    }
}
export { Form as default };
