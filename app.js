/* =========================================
   FELICIA AYUNADYA WORKSPACE
   MAIN JAVASCRIPT
========================================= */


/* =========================================
   1. DATA PEKERJAAN
========================================= */

const files = [
    {
        name: "H. Dira.xlsx",
        folder: "Laporan Magang",
        type: "excel",
        description: "Dokumen pekerjaan magang"
    },
    {
        name: "H. Iwan Ziyad (1).xlsx",
        folder: "Laporan Magang",
        type: "excel",
        description: "Dokumen pekerjaan magang"
    },
    {
        name: "ST. 01 (L 8165 UO) Februari 2026.xlsx",
        folder: "Laporan Magang",
        type: "excel",
        description: "Dokumen pekerjaan magang"
    },
    {
        name: "TS 33 Maret s.d Agustus 2026.xlsx",
        folder: "Laporan Magang",
        type: "excel",
        description: "Dokumen pekerjaan magang"
    },
    {
        name: "TS 43 Agustus 2026.xlsx",
        folder: "Laporan Magang",
        type: "excel",
        description: "Dokumen pekerjaan magang"
    },
    {
        name: "TS. 23 (DT 9418 DB) Februari 2026.xlsx",
        folder: "Laporan Magang",
        type: "excel",
        description: "Dokumen pekerjaan magang"
    }
];


/* =========================================
   2. STATE
========================================= */

let recentFiles = [];
let favoriteFiles = [];
let activeFolder = "Semua";


/* =========================================
   3. ELEMENTS
========================================= */

const globalSearch = document.getElementById("global-search");
const folderFilter = document.getElementById("folder-filter");
const pageTitle = document.getElementById("page-title");


/* =========================================
   4. DATE
========================================= */

function updateDate() {

    const dateElement = document.getElementById("current-date");

    if (!dateElement) return;

    dateElement.textContent = new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(new Date()).toUpperCase();

}


/* =========================================
   5. PAGE NAVIGATION
========================================= */

function showPage(pageName) {

    // Ambil elemen terbaru setelah HTML dimuat
    const pageSections = document.querySelectorAll(".page-section");
    const navItems = document.querySelectorAll(".nav-item");

    pageSections.forEach(section => {
        section.classList.remove("active");
    });

    const selectedPage = document.getElementById("page-" + pageName);

    if (selectedPage) {
        selectedPage.classList.add("active");
    } else {
        console.error("Halaman tidak ditemukan:", "page-" + pageName);
    }

    navItems.forEach(item => {

        item.classList.toggle(
            "active",
            item.dataset.page === pageName
        );

    });

    const titles = {
        beranda: "Beranda",
        pekerjaan: "Pekerjaan",
        todo: "To-do list",
        terakhir: "Terakhir dibuka",
        berbintang: "Berbintang",
        kritik: "Kritik dan Saran",
        folder: "Folder pekerjaan"
    };

    if (pageTitle) {
        pageTitle.textContent = titles[pageName] || "Workspace";
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


/* =========================================
   6. SAFE HTML
========================================= */

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];

    });

}


/* =========================================
   7. FILE ICON
========================================= */

function getFileIcon(file) {

    if (file.type === "excel") {
        return `
            <div class="file-icon excel">
                <i class="fa-solid fa-file-excel"></i>
            </div>
        `;
    }

    if (file.type === "pdf") {
        return `
            <div class="file-icon pdf">
                <i class="fa-solid fa-file-pdf"></i>
            </div>
        `;
    }

    return `
        <div class="file-icon">
            <i class="fa-solid fa-file"></i>
        </div>
    `;

}


/* =========================================
   8. FAVORITES
========================================= */

function isFavorite(fileName) {
    return favoriteFiles.includes(fileName);
}


/* =========================================
   9. FILE CARD
========================================= */

function createFileCard(file) {

    const favorite = isFavorite(file.name);

    return `
        <article class="file-card">

            <div class="file-card-top">

                ${getFileIcon(file)}

                <div class="file-actions">

                    <button
                        class="favorite-button ${favorite ? "starred" : ""}"
                        data-favorite="${escapeHTML(file.name)}"
                        title="Tandai berbintang"
                        aria-label="Tandai berbintang"
                    >
                        <i class="${favorite ? "fa-solid" : "fa-regular"} fa-star"></i>
                    </button>

                </div>

            </div>

            <h3>${escapeHTML(file.name)}</h3>

            <p class="file-folder">
                ${escapeHTML(file.folder)}
            </p>

            <div class="file-card-bottom">

                <span>${escapeHTML(file.description)}</span>

                <button
                    class="file-open"
                    data-open="${escapeHTML(file.name)}"
                >
                    Buka
                    <i class="fa-solid fa-arrow-up-right-from-square"></i>
                </button>

            </div>

        </article>
    `;

}


/* =========================================
   10. EMPTY STATE
========================================= */

function showEmptyState(container, message = "Data belum ada") {

    if (!container) return;

    container.innerHTML = `
        <div class="empty-inline">

            <i class="fa-regular fa-folder-open"></i>

            <strong>${escapeHTML(message)}</strong>

            <p style="margin-top:8px">
                Belum terdapat pekerjaan yang ditampilkan.
            </p>

        </div>
    `;

}


/* =========================================
   11. RENDER FILES
========================================= */

function renderFiles(containerId, data) {

    const container = document.getElementById(containerId);

    if (!container) {
        console.warn("Container tidak ditemukan:", containerId);
        return;
    }

    if (!data || data.length === 0) {
        showEmptyState(container);
        return;
    }

    container.innerHTML = data.map(file => {
        return createFileCard(file);
    }).join("");

}


/* =========================================
   12. RENDER ALL
========================================= */

function renderAll() {

    renderFiles("home-files", files);

    renderFiles("archive-files", files);

    const recent = recentFiles
        .map(name => files.find(file => file.name === name))
        .filter(Boolean);

    renderFiles("recent-files", recent);

    const favorites = favoriteFiles
        .map(name => files.find(file => file.name === name))
        .filter(Boolean);

    renderFiles("favorite-files", favorites);

}


/* =========================================
   13. OPEN FILE
========================================= */

function openFile(fileName) {

    const file = files.find(item => item.name === fileName);

    if (!file) return;

    recentFiles = [
        fileName,
        ...recentFiles.filter(name => name !== fileName)
    ].slice(0, 10);

    renderAll();

    window.open(
        "./" + encodeURIComponent(file.name),
        "_blank",
        "noopener,noreferrer"
    );

}


/* =========================================
   14. OPEN FOLDER
========================================= */

function openFolder(folderName) {

    activeFolder = folderName;

    const folderTitle = document.getElementById("folder-page-title");

    if (folderTitle) {
        folderTitle.textContent = folderName;
    }

    const folderFiles = files.filter(file => {
        return file.folder === folderName;
    });

    renderFiles("folder-files", folderFiles);

    document.querySelectorAll(".folder-link").forEach(button => {

        button.classList.toggle(
            "selected",
            button.dataset.folder === folderName
        );

    });

    showPage("folder");

}


/* =========================================
   15. NAVIGATION EVENTS
========================================= */

document.addEventListener("click", function(event) {

    const target = event.target;

    if (!(target instanceof Element)) return;

    const pageButton = target.closest("[data-page]");

    if (pageButton) {

        showPage(pageButton.dataset.page);

    }

    const folderButton = target.closest("[data-folder]");

    if (folderButton) {

        openFolder(folderButton.dataset.folder);

    }

});


/* =========================================
   16. FILE CLICK
========================================= */

document.addEventListener("click", function(event) {

    const target = event.target;

    if (!(target instanceof Element)) return;

    const openButton = target.closest("[data-open]");

    if (openButton) {
        openFile(openButton.dataset.open);
    }

});


/* =========================================
   17. FAVORITE SYSTEM
========================================= */

document.addEventListener("click", function(event) {

    const target = event.target;

    if (!(target instanceof Element)) return;

    const favoriteButton = target.closest("[data-favorite]");

    if (!favoriteButton) return;

    const fileName = favoriteButton.dataset.favorite;

    if (isFavorite(fileName)) {

        favoriteFiles = favoriteFiles.filter(
            name => name !== fileName
        );

    } else {

        favoriteFiles.push(fileName);

    }

    renderAll();

});


/* =========================================
   18. FOLDER FILTER
========================================= */

if (folderFilter) {

    folderFilter.addEventListener("change", function() {

        const selected = this.value;

        const filteredFiles = selected === "Semua"
            ? files
            : files.filter(file => file.folder === selected);

        renderFiles("archive-files", filteredFiles);

    });

}


/* =========================================
   19. GLOBAL SEARCH
========================================= */

if (globalSearch) {

    globalSearch.addEventListener("input", function() {

        const keyword = this.value.toLowerCase().trim();

        if (!keyword) {

            showPage("beranda");
            renderAll();

            return;

        }

        const results = files.filter(file => {

            return (
                file.name.toLowerCase().includes(keyword) ||
                file.folder.toLowerCase().includes(keyword) ||
                file.description.toLowerCase().includes(keyword)
            );

        });

        showPage("pekerjaan");

        if (pageTitle) {
            pageTitle.textContent = "Hasil pencarian";
        }

        renderFiles("archive-files", results);

        const description = document.getElementById("archive-description");

        if (description) {
            description.textContent = results.length
                ? "Hasil pencarian ditemukan"
                : "Data belum ada";
        }

    });

}


/* =========================================
   20. KEYBOARD SHORTCUT
========================================= */

document.addEventListener("keydown", function(event) {

    if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
    ) {

        event.preventDefault();

        const search = document.getElementById("global-search");

        if (search) {
            search.focus();
        }

    }

    if (event.key === "Escape") {

        const search = document.getElementById("global-search");

        if (search) {
            search.value = "";
            search.blur();
        }

        showPage("beranda");
        renderAll();

    }

});


/* =========================================
   21. FEEDBACK FORM
========================================= */

function initializeFeedbackForm() {

    const feedbackForm = document.getElementById("feedback-form");

    const successMessage = document.getElementById("success-message");

    const feedbackFormContainer = document.getElementById(
        "feedback-form-container"
    );

    const submitFeedback = document.getElementById("submit-feedback");

    if (!feedbackForm || !submitFeedback) return;

    feedbackForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        if (!feedbackForm.reportValidity()) return;

        const originalButton = submitFeedback.innerHTML;

        submitFeedback.disabled = true;

        submitFeedback.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Mengirim pesan...
        `;

        try {

            const formData = new FormData(feedbackForm);

            formData.set(
                "_subject",
                "Kritik dan Saran - Felicia Ayunadya Workspace"
            );

            formData.set("_template", "table");

            const response = await fetch(
                "https://formsubmit.co/ajax/ayunadyafelicia@gmail.com",
                {
                    method: "POST",
                    headers: {
                        "Accept": "application/json"
                    },
                    body: formData
                }
            );

            const result = await response.json();

            console.log("FormSubmit:", result);

            if (
                !response.ok ||
                String(result.success).toLowerCase() !== "true"
            ) {

                throw new Error(
                    result.message || "Pengiriman pesan gagal."
                );

            }

            feedbackForm.reset();

            if (feedbackFormContainer) {
                feedbackFormContainer.style.display = "none";
            }

            if (successMessage) {
                successMessage.classList.add("show");
            }

            setTimeout(() => {

                if (successMessage) {
                    successMessage.classList.remove("show");
                }

                if (feedbackFormContainer) {
                    feedbackFormContainer.style.display = "";
                }

                submitFeedback.disabled = false;
                submitFeedback.innerHTML = originalButton;

            }, 5000);

        } catch (error) {

            console.error("Feedback error:", error);

            alert(
                "Pesan belum berhasil dikirim: " + error.message
            );

            submitFeedback.disabled = false;
            submitFeedback.innerHTML = originalButton;

        }

    });

}


/* =========================================
   22. INITIALIZATION
========================================= */

function initializeWorkspace() {

    console.log("Felicia Ayunadya Workspace initialized.");

    updateDate();

    renderAll();

    initializeFeedbackForm();

    // Pastikan halaman beranda tampil
    showPage("beranda");

}


// Menjamin script berjalan setelah HTML siap
if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeWorkspace,
        { once: true }
    );

} else {

    initializeWorkspace();

}
