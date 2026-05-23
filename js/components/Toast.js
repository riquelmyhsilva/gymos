/**
 * Reusable Non-blocking Toast notification component.
 */
export class Toast {
    /**
     * Display a success toast.
     * @param {string} message 
     * @param {number} [duration=3000] 
     */
    static success(message, duration = 3000) {
        this.show(message, "success", duration);
    }

    /**
     * Display an error toast.
     * @param {string} message 
     * @param {number} [duration=4000] 
     */
    static error(message, duration = 4000) {
        this.show(message, "error", duration);
    }

    /**
     * Display a warning toast.
     * @param {string} message 
     * @param {number} [duration=3000] 
     */
    static warning(message, duration = 3000) {
        this.show(message, "warning", duration);
    }

    /**
     * Display an info toast.
     * @param {string} message 
     * @param {number} [duration=3000] 
     */
    static info(message, duration = 3000) {
        this.show(message, "info", duration);
    }

    /**
     * Create and insert the toast element into theDOM.
     * @param {string} message 
     * @param {string} type 
     * @param {number} duration 
     */
    static show(message, type = "info", duration = 3000) {
        let container = document.getElementById("toast-container");
        if (!container) {
            container = document.createElement("div");
            container.id = "toast-container";
            container.style.position = "fixed";
            container.style.bottom = "24px";
            container.style.right = "24px";
            container.style.zIndex = "9999";
            container.style.display = "flex";
            container.style.flexDirection = "column";
            container.style.gap = "8px";
            document.body.appendChild(container);
        }

        // Limit toast list length to 5
        if (container.children.length >= 5) {
            container.removeChild(container.firstChild);
        }

        const toast = document.createElement("div");
        toast.className = `toast toast-${type}`;
        toast.style.padding = "12px 20px";
        toast.style.borderRadius = "var(--radius-sm)";
        toast.style.fontSize = "14px";
        toast.style.fontWeight = "500";
        toast.style.color = "#ffffff";
        toast.style.boxShadow = "var(--shadow-lg)";
        toast.style.display = "flex";
        toast.style.alignItems = "center";
        toast.style.gap = "8px";
        toast.style.transition = "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)";
        toast.style.transform = "translateY(20px)";
        toast.style.opacity = "0";

        let bgColor = "var(--color-bg-surface)";
        let borderLeft = "4px solid var(--color-accent)";
        if (type === "success") {
            bgColor = "#15803d";
            borderLeft = "4px solid #22c55e";
        } else if (type === "error") {
            bgColor = "#b91c1c";
            borderLeft = "4px solid #ef4444";
        } else if (type === "warning") {
            bgColor = "#b45309";
            borderLeft = "4px solid #f59e0b";
        } else if (type === "info") {
            bgColor = "#1d4ed8";
            borderLeft = "4px solid #3b82f6";
        }

        toast.style.backgroundColor = bgColor;
        toast.style.borderLeft = borderLeft;
        toast.textContent = message;

        container.appendChild(toast);

        // Animate entrance
        setTimeout(() => {
            toast.style.transform = "translateY(0)";
            toast.style.opacity = "1";
        }, 10);

        // Animate exit
        setTimeout(() => {
            toast.style.transform = "translateY(-20px)";
            toast.style.opacity = "0";
            setTimeout(() => {
                if (toast.parentNode === container) {
                    container.removeChild(toast);
                }
            }, 300);
        }, duration);
    }
}
