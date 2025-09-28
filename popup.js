const list = document.getElementById("notes");
const refreshBtn = document.getElementById("refresh");
const clearBtn = document.getElementById("clear");
const exportBtn = document.getElementById("export");

async function loadNotes() {
    const { notes = [] } = await chrome.storage.local.get(["notes"]);
    list.innerHTML = "";
    if (!notes.length) {
        list.innerHTML = "<div class='small'>No notes yet. Hover any paragraph/div and click “Add to Notes”.</div>";
        return;
    }
    // Newest first
    notes.slice().reverse().forEach(n => {
        const div = document.createElement("div");
        div.className = "note";
        div.innerHTML = `
      <div>${escapeHtml(n.text)}</div>
      <div class="small">${new Date(n.ts).toLocaleString()} — ${n.url}</div>
    `;
        list.appendChild(div);
    });
}

function escapeHtml(s) {
    return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

refreshBtn.addEventListener("click", loadNotes);

clearBtn.addEventListener("click", async () => {
    await chrome.storage.local.set({ notes: [] });
    await loadNotes();
});

exportBtn.addEventListener("click", async () => {
    const { notes = [] } = await chrome.storage.local.get(["notes"]);
    if (!notes.length) return;

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });

    const margin = 40;
    const maxWidth = 515; // A4 width (595pt) - 2*margin
    let y = margin;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("Hover Notes Export", margin, y);
    y += 18;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text(`Generated: ${new Date().toLocaleString()}`, margin, y);
    y += 20;

    notes.forEach((n, idx) => {
        const header = `[${new Date(n.ts).toLocaleString()}] ${n.url}`;
        const headerLines = doc.splitTextToSize(header, maxWidth);
        const textLines = doc.splitTextToSize(n.text, maxWidth);

        // page break if needed
        const needed = headerLines.length * 14 + textLines.length * 14 + 20;
        if (y + needed > 842 - margin) {
            doc.addPage();
            y = margin;
        }

        doc.setFont("helvetica", "bold");
        doc.text(headerLines, margin, y);
        y += headerLines.length * 14 + 6;

        doc.setFont("helvetica", "normal");
        doc.text(textLines, margin, y);
        y += textLines.length * 14 + 14;

        if (idx < notes.length - 1) {
            doc.setDrawColor(200);
            doc.line(margin, y, margin + maxWidth, y);
            y += 12;
        }
    });

    doc.save("hover-notes.pdf");
});

document.addEventListener("DOMContentLoaded", loadNotes);
