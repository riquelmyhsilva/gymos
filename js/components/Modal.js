/**
 * Reusable modal overlay component.
 */
export class Modal {
    constructor(id = "global-modal") {
        this.id = id;
    }

    /**
     * Renders and opens the modal.
     * @param {Object} options { title, content, width, actions: [{ label, class, onClick }] }
     */
    open(options) {
        this.close();

        const overlay = document.createElement("div");
        overlay.id = this.id;
        overlay.className = "modal-overlay";
        overlay.style = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0, 0, 0, 0.6);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 999;
            backdrop-filter: blur(4px);
            opacity: 0;
            transition: opacity 0.2s ease;
        `;

        const modal = document.createElement("div");
        modal.className = "card modal-content";
        modal.style = `
            width: 90%;
            max-width: ${options.width || "500px"};
            max-height: 90vh;
            display: flex;
            flex-direction: column;
            padding: 0;
            overflow: hidden;
            transform: translateY(20px);
            transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
        `;

        const header = document.createElement("div");
        header.style = `
            padding: 18px 24px;
            border-bottom: 1px solid var(--color-border);
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-shrink: 0;
        `;
        header.innerHTML = `
            <h3 style="font-size: 16px; font-weight: 600; color: var(--color-text-primary);">${options.title}</h3>
            <button class="modal-close-btn" style="background:none; border:none; color:var(--color-text-secondary); cursor:pointer; font-size: 20px; line-height: 1;">&times;</button>
        `;

        const body = document.createElement("div");
        body.style = `
            padding: 24px;
            overflow-y: auto;
            flex: 1;
        `;
        if (typeof options.content === "string") {
            body.innerHTML = options.content;
        } else if (options.content instanceof HTMLElement) {
            body.appendChild(options.content);
        }

        const footer = document.createElement("div");
        footer.style = `
            padding: 16px 24px;
            border-top: 1px solid var(--color-border);
            display: flex;
            justify-content: flex-end;
            gap: 12px;
            background-color: var(--color-bg-elevated);
            flex-shrink: 0;
        `;

        overlay.appendChild(modal);
        modal.appendChild(header);
        modal.appendChild(body);
        
        if (options.actions && options.actions.length > 0) {
            options.actions.forEach(action => {
                const btn = document.createElement("button");
                btn.className = `btn ${action.class || "btn-secondary"}`;
                btn.textContent = action.label;
                btn.addEventListener("click", () => {
                    if (action.onClick) action.onClick(this);
                    else this.close();
                });
                footer.appendChild(btn);
            });
            modal.appendChild(footer);
        }

        document.body.appendChild(overlay);

        setTimeout(() => {
            overlay.style.opacity = "1";
            modal.style.transform = "translateY(0)";
        }, 10);

        const closeFn = () => this.close();
        header.querySelector(".modal-close-btn").addEventListener("click", closeFn);
        overlay.addEventListener("click", (e) => {
            if (e.target === overlay) closeFn();
        });
    }

    /**
     * Closes the modal with animation.
     */
    close() {
        const overlay = document.getElementById(this.id);
        if (overlay) {
            overlay.style.opacity = "0";
            const modal = overlay.querySelector(".modal-content");
            if (modal) modal.style.transform = "translateY(20px)";
            
            setTimeout(() => {
                if (overlay.parentNode) {
                    overlay.parentNode.removeChild(overlay);
                }
            }, 200);
        }
    }
}
export { Modal as default };
