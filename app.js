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

const navItems = document.querySelectorAll(".nav-item");
const pageSections = document.querySelectorAll(".page-section");
const pageTitle = document.getElementById("page-title");
const globalSearch = document.getElementById("global-search");
const folderFilter = document.getElementById("folder-filter");


/* =========================================
   4. DATE
========================================= */

function updateDate() {

    const dateElement = document.getElementById("current-date");

    if (!dateElement) return;

    const now = new Date();

    const formatted = new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(now);

    dateElement.textContent = formatted.toUpperCase();

}

updateDate();


/* =========================================
   5. PAGE NAVIGATION
========================================= */

function showPage(pageName) {

    pageSections.forEach(section => {
        section.classList.remove("active");
    });

    const selectedPage = document.getElementById(
        "page-" + pageName
    );

    if (selectedPage) {
        selectedPage.classList.add("active");
    }

    navItems.forEach(item => {

        item.classList.remove("active");

        if (item.dataset.page === pageName) {
            item.classList.add("active");
        }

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
   6. NAVIGATION EVENTS
========================================= */

document.addEventListener("click", function(event) {

    const pageButton = event.target.closest("[data-page]");

    if (pageButton) {
        showPage(pageButton.dataset.page);
    }

    const folderButton = event.target.closest("[data-folder]");

    if (folderButton) {
        openFolder(folderButton.dataset.folder);
    }

});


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
   8. CHECK FAVORITES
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

                <span>
                    ${escapeHTML(file.description)}
                </span>

                <button
                    class="file-open"
                    data-open="${escapeHTML(file.name)}"
                >
                    Buka <i class="fa-solid fa-arrow-up-right-from-square"></i>
                </button>

            </div>

        </article>

    `;

}


/* =========================================
   10. SAFE HTML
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
   11. EMPTY STATE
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
   12. RENDER FILES
========================================= */

function renderFiles(containerId, data) {

    const container = document.getElementById(containerId);

    if (!container) return;

    if (!data || data.length === 0) {
        showEmptyState(container);
        return;
    }

    container.innerHTML = data.map(file => {
        return createFileCard(file);
    }).join("");

}


/* =========================================
   13. RENDER ALL PAGES
========================================= */

function renderAll() {

    renderFiles("home-files", files);

    renderFiles("archive-files", files);

    renderFiles(
        "recent-files",
        recentFiles.map(name =>
            files.find(file => file.name === name)
        ).filter(Boolean)
    );

    renderFiles(
        "favorite-files",
        favoriteFiles.map(name =>
            files.find(file => file.name === name)
        ).filter(Boolean)
    );

}

renderAll();


/* =========================================
   14. OPEN FILE
========================================= */

function openFile(fileName) {

    const file = files.find(item => item.name === fileName);

    if (!file) return;

    if (!recentFiles.includes(fileName)) {

        recentFiles.unshift(fileName);

    } else {

        recentFiles = recentFiles.filter(name => name !== fileName);

        recentFiles.unshift(fileName);

    }

    recentFiles = recentFiles.slice(0, 10);

    renderAll();

    const fileURL = encodeURI("./" + file.name);

    window.open(fileURL, "_blank", "noopener,noreferrer");

}


/* =========================================
   15. FILE CLICK
========================================= */

document.addEventListener("click", function(event) {

    const openButton = event.target.closest("[data-open]");

    if (openButton) {
        openFile(openButton.dataset.open);
    }

});


/* =========================================
   16. FAVORITE SYSTEM
========================================= */

document.addEventListener("click", function(event) {

    const favoriteButton = event.target.closest("[data-favorite]");

    if (!favoriteButton) return;

    const fileName = favoriteButton.dataset.favorite;

    if (favoriteFiles.includes(fileName)) {

        favoriteFiles = favoriteFiles.filter(
            name => name !== fileName
        );

    } else {

        favoriteFiles.push(fileName);

    }

    renderAll();

});


/* =========================================
   17. FOLDER NAVIGATION
========================================= */

function openFolder(folderName) {

    activeFolder = folderName;

    const folderTitle = document.getElementById(
        "folder-page-title"
    );

    if (folderTitle) {
        folderTitle.textContent = folderName;
    }

    const folderFiles = files.filter(file => {
        return file.folder === folderName;
    });

    renderFiles("folder-files", folderFiles);

    showPage("folder");

    document.querySelectorAll(".folder-link").forEach(button => {

        button.classList.toggle(
            "selected",
            button.dataset.folder === folderName
        );

    });

}


/* =========================================
   18. FOLDER FILTER
========================================= */

if (folderFilter) {

    folderFilter.addEventListener("change", function() {

        const selected = this.value;

        let filteredFiles = files;

        if (selected !== "Semua") {

            filteredFiles = files.filter(file => {
                return file.folder === selected;
            });

        }

        renderFiles("archive-files", filteredFiles);

    });

}


/* =========================================
   19. GLOBAL SEARCH
========================================= */

if (globalSearch) {

    globalSearch.addEventListener("input", function() {

        const keyword = this.value
            .toLowerCase()
            .trim();

        if (keyword === "") {

            showPage("beranda");

            renderFiles("archive-files", files);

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

        const description = document.getElementById(
            "archive-description"
        );

        if (description) {

            description.textContent = results.length
                ? "Hasil pencarian ditemukan"
                : "Data belum ada";

        }

    });

}


/* =========================================
   20. KEYBOARD SEARCH SHORTCUT
========================================= */

document.addEventListener("keydown", function(event) {

    if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
    ) {

        event.preventDefault();

        if (globalSearch) {
            globalSearch.focus();
        }

    }

    if (event.key === "Escape" && globalSearch) {

        globalSearch.value = "";

        globalSearch.blur();

        showPage("beranda");

        renderAll();

    }

});


/* =========================================
   21. FEEDBACK FORM
========================================= */

const feedbackForm = document.getElementById("feedback-form");

const successMessage = document.getElementById("success-message");

const feedbackFormContainer = document.getElementById(
    "feedback-form-container"
);

const submitFeedback = document.getElementById("submit-feedback");

const FEEDBACK_ENDPOINT =
    "https://formsubmit.co/ajax/ayunadyafelicia@gmail.com";

let feedbackTimer = null;

if (feedbackForm && submitFeedback) {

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

            formData.append(
                "_subject",
                "Kritik dan Saran - Felicia Ayunadya Workspace"
            );

            formData.append("_template", "table");

            const response = await fetch(FEEDBACK_ENDPOINT, {

                method: "POST",

                headers: {
                    "Accept": "application/json"
                },

                body: formData

            });

            let result;

            try {

                result = await response.json();

            } catch (parseError) {

                throw new Error(
                    "Server tidak mengirim respons yang dapat dibaca."
                );

            }

            console.log("FormSubmit response:", result);

            const success =
                String(result.success).toLowerCase() === "true";

            if (!response.ok || !success) {

                throw new Error(
                    result.message ||
                    `Pengiriman gagal (HTTP ${response.status}). Periksa aktivasi email FormSubmit.`
                );

            }

            if (feedbackFormContainer) {
                feedbackFormContainer.style.display = "none";
            }

            if (successMessage) {
                successMessage.classList.add("show");
            }

            clearTimeout(feedbackTimer);

            feedbackTimer = setTimeout(function() {

                feedbackForm.reset();

                if (successMessage) {
                    successMessage.classList.remove("show");
                }

                if (feedbackFormContainer) {
                    feedbackFormContainer.style.display = "block";
                }

                submitFeedback.disabled = false;

                submitFeedback.innerHTML = originalButton;

            }, 5000);

        } catch (error) {

            console.error("Feedback error:", error);

            alert(
                "Pesan belum berhasil dikirim. " +
                (error.message ||
                    "Silakan periksa koneksi dan aktivasi email FormSubmit.")
            );

            submitFeedback.disabled = false;

            submitFeedback.innerHTML = originalButton;

        }

    });

}


/* =========================================
   22. INITIALIZATION
========================================= */

document.addEventListener("DOMContentLoaded", function() {

    renderAll();

    showPage("beranda");

});
