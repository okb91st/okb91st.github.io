function setLang(lang) {
    localStorage.setItem("siteLang", lang);

    document.querySelectorAll("[data-lang]").forEach(function(element) {
        if (element.getAttribute("data-lang") === lang) {
            element.style.display = "";
        } else {
            element.style.display = "none";
        }
    });
}

window.setLanguage = setLang;

document.addEventListener("click", function(event) {
    const button = event.target?.closest?.("button[data-set-lang]");
    if (!button) return;

    const lang = button.getAttribute("data-set-lang");
    if (["en", "zh", "ru"].includes(lang)) setLang(lang);
});

document.addEventListener("DOMContentLoaded", function() {
    var savedLang = localStorage.getItem("siteLang") || "zh";
    setLang(savedLang);
});

function loadJSON(path) {
    return fetch(path)
        .then(r => {
            if (!r.ok) throw new Error(path + " failed");
            return r.json();
        })
        .catch(err => {
            console.error("Failed to load:", path, err);
            return [];
        });
}

function loadAllBlueprints() {
    return Promise.all([
        loadJSON("data/blueprints.json"),
        loadJSON("data/soviet-ww2-smg.json"),
        loadJSON("data/soviet-ww2-bar.json"),
        loadJSON("data/t5455-armored.json"),
        loadJSON("data/1464d-series.json?v=2605-5"),
        loadJSON("data/pr1124-series.json"),
        loadJSON("data/1447S-series.json"),
        loadJSON("data/redarmy1940-infantry-production.json"),
        loadJSON("data/redarmy1940-rifle-battalion.json")
    ]).then(datasets => datasets.flat());
}
function loadProjectFromJSON() {
    const params = new URLSearchParams(window.location.search);
    const projectId = params.get("id");

    if (!projectId) return;

    loadAllBlueprints()
    .then(data => {
            const p = data.find(x => x.id === projectId);
            if (!p) return;

            document.title = p.name.en + " - OKB-91";

            document.getElementById("name-en").textContent = p.name.en;
            document.getElementById("name-zh").textContent = p.name.zh;
            document.getElementById("name-ru").textContent = p.name.ru;

            const cover = document.getElementById("cover-image");
            if (p.coverImage) cover.src = p.coverImage;

            const caption = document.getElementById("cover-caption");
            if (p.coverImage && p.coverCaption && caption) {
                for (const lang of ["en", "zh", "ru"]) {
                    document.getElementById("cover-caption-" + lang).textContent = p.coverCaption[lang];
                }
                cover.setAttribute("aria-describedby", caption.id);
                caption.hidden = false;
            }

            document.getElementById("status-en").textContent = p.status.en;
            document.getElementById("status-zh").textContent = p.status.zh;
            document.getElementById("status-ru").textContent = p.status.ru;

            document.getElementById("scale").textContent = p.scale;

            document.getElementById("category-en").textContent = p.category.en;
            document.getElementById("category-zh").textContent = p.category.zh;
            document.getElementById("category-ru").textContent = p.category.ru;

            document.getElementById("affiliation-en").textContent = p.affiliation.en;
            document.getElementById("affiliation-zh").textContent = p.affiliation.zh;
            document.getElementById("affiliation-ru").textContent = p.affiliation.ru;

            document.getElementById("focus-en").textContent = p.focus.en;
            document.getElementById("focus-zh").textContent = p.focus.zh;
            document.getElementById("focus-ru").textContent = p.focus.ru;

            document.getElementById("description-en").textContent = p.description.en;
            document.getElementById("description-zh").textContent = p.description.zh;
            document.getElementById("description-ru").textContent = p.description.ru;

            document.getElementById("notes-en").textContent = p.notes.en;
            document.getElementById("notes-zh").textContent = p.notes.zh;
            document.getElementById("notes-ru").textContent = p.notes.ru;

            document.getElementById("document-type-en").textContent = p.documentType.en;
            document.getElementById("document-type-zh").textContent = p.documentType.zh;
            document.getElementById("document-type-ru").textContent = p.documentType.ru;

            const alternatives = p.pdfVariants || {};
            const choices = document.getElementById("pdf-variants");
            const buttons = Array.from(choices?.querySelectorAll("[data-pdf-variant]") || []);
            const enabled = buttons.filter(button => button.dataset.pdfVariant === "white"
                ? !!alternatives.brown?.pdfPath
                : !!alternatives[button.dataset.pdfVariant]?.pdfPath);
            const download = document.getElementById("pdf-download");

            function showPdf(key) {
                const current = key === "brown" && alternatives.brown?.pdfPath ? alternatives.brown : p;
                document.getElementById("document").textContent = current.document;
                document.getElementById("version-code").textContent = current.versionCode;
                const path = current === p && alternatives.brown?.pdfPath
                    ? current.pdfPath + "?v=2605-2" : current.pdfPath;
                document.getElementById("pdf-link").href = path;
                document.getElementById("pdf-preview").src = path;
                if (download && enabled.length > 1) {
                    download.href = path;
                    download.download = current.document;
                    download.hidden = false;
                }
                const active = current === p ? "white" : key;
                enabled.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.pdfVariant === active)));
            }

            if (choices && enabled.length > 1) {
                choices.hidden = false;
                enabled.forEach(button => button.addEventListener("click", () => {
                    const key = button.dataset.pdfVariant;
                    if (button.getAttribute("aria-pressed") === "true") return;
                    showPdf(key);
                    const url = new URL(window.location.href);
                    if (key === "white") url.searchParams.delete("variant");
                    else url.searchParams.set("variant", key);
                    window.history.replaceState(null, "", url);
                }));
            }

            showPdf(params.get("variant"));
        });
}

loadProjectFromJSON();

function loadProjectList() {
    const container = document.getElementById("project-list");
    if (!container) return;

    loadAllBlueprints()
    .then(data => {
            container.innerHTML = "";

            data.forEach(p => {
                const div = document.createElement("div");
                div.className = "project";

                div.innerHTML = `
                    <h2>
                        <a href="project.html?id=${p.id}">
                            ${p.name.en}
                        </a>
                    </h2>
                    <p><strong>Status:</strong> ${p.status.en}</p>
                    <p><strong>Scale:</strong> ${p.scale}</p>
                    <p><strong>Focus:</strong> ${p.focus.en}</p>
                `;

                container.appendChild(div);
            });
        });
}

loadProjectList();
