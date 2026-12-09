const ME = "Sanghyeon Lee";

function esc(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderAuthors(authors) {
  return (authors || [])
    .map(a => (a === ME ? `<span class="me">${esc(a)}</span>` : esc(a)))
    .join(", ");
}

function link(label, href) {
  if (!href) return "";
  return `<a href="${esc(href)}">${esc(label)}</a>`;
}

/**
 * Sort newest first:
 *  - year (desc)
 *  - optional order within a year (desc)
 *  - month (desc), month is 1–12
 */
function sortByDateDesc(a, b) {
  const ay = Number(a.year ?? 0);
  const by = Number(b.year ?? 0);
  if (by !== ay) return by - ay;

  const ao = Number(a.order ?? 0);
  const bo = Number(b.order ?? 0);
  if (bo !== ao) return bo - ao;

  const am = Number(a.month ?? 0);
  const bm = Number(b.month ?? 0);
  return bm - am;
}

async function loadPubs() {
  const container = document.getElementById("pub-list");
  const url = "data/publications.json";

  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    let pubs = data.publications || [];
    pubs = pubs.slice().sort(sortByDateDesc);

    if (pubs.length === 0) {
      container.innerHTML = `<div class="muted">No publications yet.</div>`;
      return;
    }

    container.innerHTML = pubs.map(p => {
      const L = p.links || {};
      const links = [
        link("Paper", L.paper_pdf || L.paper || null),
        link("Slides", L.slides_pdf || null),
        link("Lightning", L.lightning_pdf || null),
        link("arXiv", L.arxiv || null),
        link("Code", L.code || null),
        link("DOI", L.doi || null),
      ].filter(Boolean).join(" &middot; ");

      // "Full Venue Name (ABBR)" -> ABBR first, full name after.
      const m = String(p.venue ?? "").match(/^(.*?)\s*\(([^)]+)\)\s*$/);
      const full = m ? m[1] : p.venue;
      const abbr = m ? `${m[2]} ${p.year}` : p.year;
      const badge = p.published === false ? `<span class="pub-badge">To appear</span>` : "";
      const award = p.award ? `<div class="pub-award">${esc(p.award)}</div>` : "";

      return `
        <div class="pub">
          <div class="pub-title">${esc(p.title)}</div>
          <div class="pub-authors">${renderAuthors(p.authors)}</div>
          <div class="pub-meta"><span class="pub-abbr">${esc(abbr)}</span><span class="pub-venue">${esc(full)}</span>${badge}${links ? `<span class="pub-links">${links}</span>` : ""}</div>
          ${award}
        </div>
      `;
    }).join("");
  } catch (e) {
    console.error("loadPubs failed:", e);
    container.innerHTML = `<div class="muted">Failed to load publications.json</div>`;
  }
}

loadPubs();
