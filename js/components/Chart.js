/**
 * Lightweight SVG Chart component (supports Bar and Line charts).
 */
export class Chart {
    /**
     * Renders a pure SVG bar/line chart.
     * @param {HTMLElement} container 
     * @param {Object} options { title, data: [{ label, value }], type: 'bar' | 'line', width, height }
     */
    static render(container, options = {}) {
        const data = options.data || [];
        const type = options.type || "bar";
        
        if (data.length === 0) {
            container.innerHTML = `<p style="text-align: center; color: var(--color-text-secondary); padding: 24px; font-size: 13px;">Sem dados para exibição gráfica.</p>`;
            return;
        }

        const width = options.width || 500;
        const height = options.height || 220;
        const padding = 40;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;

        const maxVal = Math.max(1, ...data.map(d => d.value));

        let svgContent = "";

        if (type === "bar") {
            const barWidth = (chartWidth / data.length) * 0.7;
            const gap = (chartWidth / data.length) * 0.3;

            data.forEach((d, i) => {
                const x = padding + i * (barWidth + gap) + gap / 2;
                const barHeight = (d.value / maxVal) * chartHeight;
                const y = height - padding - barHeight;

                svgContent += `
                    <g class="chart-bar-group" style="cursor: pointer;">
                        <rect x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" rx="4" ry="4" fill="var(--color-accent)" opacity="0.85" style="transition: opacity 0.2s ease;">
                            <title>${d.label}: ${d.value}</title>
                        </rect>
                        <text x="${x + barWidth / 2}" y="${height - padding + 18}" text-anchor="middle" fill="var(--color-text-secondary)" font-size="9" font-family="Sora, sans-serif">${d.label}</text>
                        <text x="${x + barWidth / 2}" y="${y - 8}" text-anchor="middle" fill="var(--color-text-primary)" font-size="10" font-weight="600" font-family="Sora, sans-serif">${d.value.toFixed(1).replace(".0", "")}</text>
                    </g>
                `;
            });
        } else if (type === "line") {
            let points = [];
            data.forEach((d, i) => {
                const x = padding + (i * (chartWidth / (data.length - 1 || 1)));
                const y = height - padding - (d.value / maxVal) * chartHeight;
                points.push(`${x},${y}`);

                svgContent += `
                    <g style="cursor: pointer;">
                        <circle cx="${x}" cy="${y}" r="4" fill="var(--color-accent)">
                            <title>${d.label}: ${d.value}</title>
                        </circle>
                        <text x="${x}" y="${height - padding + 18}" text-anchor="middle" fill="var(--color-text-secondary)" font-size="9" font-family="Sora, sans-serif">${d.label}</text>
                        <text x="${x}" y="${y - 10}" text-anchor="middle" fill="var(--color-text-primary)" font-size="9" font-weight="600" font-family="Sora, sans-serif">${d.value.toFixed(1).replace(".0", "")}</text>
                    </g>
                `;
            });

            svgContent = `
                <path d="M ${points.join(" L ")}" fill="none" stroke="var(--color-accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
            ` + svgContent;
        }

        let gridlines = "";
        const gridCount = 4;
        for (let i = 0; i <= gridCount; i++) {
            const y = padding + (i * (chartHeight / gridCount));
            gridlines += `
                <line x1="${padding}" y1="${y}" x2="${width - padding}" y2="${y}" stroke="var(--color-border)" stroke-width="1" stroke-dasharray="4,4" />
            `;
        }

        container.innerHTML = `
            <div class="chart-wrapper" style="width: 100%;">
                <svg viewBox="0 0 ${width} ${height}" style="width: 100%; max-width: ${width}px; height: auto;">
                    ${gridlines}
                    ${svgContent}
                </svg>
            </div>
        `;
    }
}
export { Chart as default };
