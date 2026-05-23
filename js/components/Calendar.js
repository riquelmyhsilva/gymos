/**
 * GitHub-style heatmap calendar component for student attendance frequency.
 */
export class Calendar {
    /**
     * Renders a GitHub-style frequency heatmap of check-ins.
     * @param {HTMLElement} container 
     * @param {Array} checkins List of check-in records
     */
    static render(container, checkins = []) {
        const weeksToShow = 15;
        const totalDays = weeksToShow * 7;
        
        const dates = [];
        const today = new Date();
        const dayOfWeek = today.getDay();
        const daysToShift = 6 - (dayOfWeek === 0 ? 6 : dayOfWeek - 1);
        const endDate = new Date(today);
        endDate.setDate(today.getDate() + daysToShift);

        for (let i = totalDays - 1; i >= 0; i--) {
            const date = new Date(endDate);
            date.setDate(endDate.getDate() - i);
            dates.push(date.toISOString().split("T")[0]);
        }

        const counts = {};
        dates.forEach(d => counts[d] = 0);

        checkins.forEach(c => {
            const dateStr = c.timestamp.split("T")[0];
            if (counts[dateStr] !== undefined) {
                counts[dateStr]++;
            }
        });

        const weeks = [];
        for (let i = 0; i < weeksToShow; i++) {
            weeks.push(dates.slice(i * 7, (i + 1) * 7));
        }

        let gridHtml = `
            <div class="heatmap-wrapper" style="display: flex; gap: 8px; font-family: Sora, sans-serif; overflow-x: auto; padding: 12px 0;">
                <div class="heatmap-row-labels" style="display: grid; grid-template-rows: repeat(7, 10px); gap: 4px; font-size: 9px; color: var(--color-text-secondary); padding-top: 2px;">
                    <div>Seg</div>
                    <div></div>
                    <div>Qua</div>
                    <div></div>
                    <div>Sex</div>
                    <div></div>
                    <div>Dom</div>
                </div>
                <div class="heatmap-grid" style="display: flex; gap: 4px;">
        `;

        weeks.forEach(week => {
            gridHtml += `<div class="heatmap-week-column" style="display: grid; grid-template-rows: repeat(7, 10px); gap: 4px;">`;
            week.forEach(day => {
                const count = counts[day];
                let color = "rgba(255, 255, 255, 0.05)";
                if (count === 1) color = "rgba(34, 197, 94, 0.35)";
                else if (count === 2) color = "rgba(34, 197, 94, 0.65)";
                else if (count >= 3) color = "rgba(34, 197, 94, 0.95)";

                gridHtml += `
                    <div class="heatmap-cell" 
                         style="width: 10px; height: 10px; border-radius: 2px; background-color: ${color}; cursor: pointer;" 
                         title="${new Date(day + 'T12:00:00').toLocaleDateString('pt-BR')}: ${count} entradas">
                    </div>
                `;
            });
            gridHtml += `</div>`;
        });

        gridHtml += `
                </div>
            </div>
            <div style="display: flex; gap: 8px; align-items: center; margin-top: 8px; font-size: 10px; color: var(--color-text-secondary); justify-content: flex-end;">
                <span>Menos</span>
                <div style="width: 10px; height: 10px; border-radius: 2px; background-color: rgba(255, 255, 255, 0.05);"></div>
                <div style="width: 10px; height: 10px; border-radius: 2px; background-color: rgba(34, 197, 94, 0.35);"></div>
                <div style="width: 10px; height: 10px; border-radius: 2px; background-color: rgba(34, 197, 94, 0.65);"></div>
                <div style="width: 10px; height: 10px; border-radius: 2px; background-color: rgba(34, 197, 94, 0.95);"></div>
                <span>Mais</span>
            </div>
        `;

        container.innerHTML = gridHtml;
    }
}
export { Calendar as default };
