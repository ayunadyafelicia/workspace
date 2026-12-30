"use strict";

/* DATA PEKERJAAN (file Excel satu folder dengan index.html) */
const files = [
    "H. Dira.xlsx",
    "H. Iwan Ziyad (1).xlsx",
    "ST. 01 (L 8165 UO) Februari 2026.xlsx",
    "TS 33 Maret s.d Agustus 2026.xlsx",
    "TS 43 Agustus 2026.xlsx",
    "TS. 23 (DT 9418 DB) Februari 2026.xlsx"
].map(name => ({
    name,
    folder: "Pekerjaan",
    type: "excel",
    description: "Dokumen pekerjaan magang"
}));

const EMAIL_PENERIMA = "ayunadyafelicia@gmail.com";
const FEEDBACK_ENDPOINT = `https://formsubmit.co/ajax/${EMAIL_PENERIMA}`;

const STORAGE_KEYS = {
    recent: "felicia_recent_files",
    favorites: "felicia_favorite_files"
};

let recentFiles = readStorage(STORAGE_KEYS.recent, []);
let favoriteFiles = readStorage(STORAGE_KEYS.favorites, []);
let successTimer = null;

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

/* LOCAL STORAGE */
function readStorage(key, fallback) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return Array.isArray(value) ? value : fallback;
    } catch (error) {
        return fallback;
    }
}

function saveStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.warn("Penyimpanan browser tidak tersedia:", error);
    }
}

/* UTILITAS */
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    }[character]));
}

function updateDate() {
    const element = $("#current-date");
    if (!element) return;

    element.textContent = new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(new Date()).toUpperCase();
}

/* NAVIGASI */
function showPage(pageName) {
    $$(".page-section").forEach(section => {
        section.classList.toggle("active", section.id === `page-${pageName}`);
    });

    $$(".nav-item[data-page]").forEach(button => {
        button.classList.toggle("active", button.dataset.page === pageName);
    });

    const titles = {
        beranda: "Beranda",
        pekerjaan: "Pekerjaan",
        todo: "To-do List",
        terakhir: "Terakhir Dibuka",
        berbintang: "Berbintang",
        kritik: "Kritik dan Saran",
        folder: "Folder Pekerjaan"
    };

    const title = $("#page-title");
    if (title) title.textContent = titles[pageName] || "Workspace";

    window.scrollTo({ top: 0, behavior: "smooth" });
}

/* KARTU FILE */
function getFileIcon(file) {
    let icon = "fa-file";
    if (file.type === "excel") icon = "fa-file-excel";
    else if (file.type === "pdf") icon = "fa-file-pdf";

    return `
        <div class="file-icon ${escapeHTML(file.type)}">
            <i class="fa-solid ${icon}"></i>
        </div>
    `;
}

function createFileCard(file) {
    const favorite = favoriteFiles.includes(file.name);

    return `
        <article class="file-card">
            <div class="file-card-top">
                ${getFileIcon(file)}
                <button
                    class="favorite-button ${favorite ? "starred" : ""}"
                    data-favorite="${escapeHTML(file.name)}"
                    title="${favorite ? "Hapus dari berbintang" : "Tambahkan ke berbintang"}"
                    aria-label="Tandai ${escapeHTML(file.name)}"
                >
                    <i class="${favorite ? "fa-solid" : "fa-regular"} fa-star"></i>
                </button>
            </div>
            <h3>${escapeHTML(file.name)}</h3>
            <p class="file-folder">
                <i class="fa-solid fa-folder"></i>
                ${escapeHTML(file.folder)}
            </p>
            <div class="file-card-bottom">
                <span>${escapeHTML(file.description)}</span>
                <button class="file-open" data-open="${escapeHTML(file.name)}">
                    Buka
                    <i class="fa-solid fa-arrow-up-right-from-square"></i>
                </button>
            </div>
        </article>
    `;
}

function showEmptyState(container, message = "Data belum ada") {
    if (!container) return;

    container.innerHTML = `
        <div class="empty-inline">
            <i class="fa-regular fa-folder-open"></i>
            <strong>${escapeHTML(message)}</strong>
            <p>Belum terdapat pekerjaan yang ditampilkan.</p>
        </div>
    `;
}

function renderFiles(containerId, data) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!data || data.length === 0) {
        showEmptyState(container);
        return;
    }

    container.innerHTML = data.map(createFileCard).join("");
}

function filterFiles(selected) {
    return selected === "Semua"
        ? files
        : files.filter(file => file.folder === selected);
}

function renderAll() {
    const filter = $("#folder-filter")?.value || "Semua";
    const findByName = name => files.find(file => file.name === name);

    renderFiles("archive-files", filterFiles(filter));
    renderFiles("recent-files", recentFiles.map(findByName).filter(Boolean));
    renderFiles("favorite-files", favoriteFiles.map(findByName).filter(Boolean));
}

/* BUKA FILE DAN BERBINTANG */
function openFile(fileName) {
    const file = files.find(item => item.name === fileName);
    if (!file) return;

    recentFiles = [
        fileName,
        ...recentFiles.filter(name => name !== fileName)
    ].slice(0, 10);

    saveStorage(STORAGE_KEYS.recent, recentFiles);
    renderAll();

    window.open(`./${encodeURIComponent(file.name)}`, "_blank", "noopener,noreferrer");
}

function toggleFavorite(fileName) {
    if (favoriteFiles.includes(fileName)) {
        favoriteFiles = favoriteFiles.filter(name => name !== fileName);
    } else {
        favoriteFiles.push(fileName);
    }

    saveStorage(STORAGE_KEYS.favorites, favoriteFiles);
    renderAll();
}

/* FOLDER */
function openFolder(folderName) {
    const title = $("#folder-page-title");
    if (title) title.textContent = folderName;

    renderFiles("folder-files", files.filter(file => file.folder === folderName));

    $$(".folder-link").forEach(button => {
        button.classList.toggle("selected", button.dataset.folder === folderName);
    });

    showPage("folder");
}

/* EVENT KLIK */
document.addEventListener("click", event => {
    const pageButton = event.target.closest("[data-page]");
    if (pageButton) {
        showPage(pageButton.dataset.page);
        return;
    }

    const folderButton = event.target.closest("[data-folder]");
    if (folderButton) {
        openFolder(folderButton.dataset.folder);
        return;
    }

    const openButton = event.target.closest("[data-open]");
    if (openButton) {
        openFile(openButton.dataset.open);
        return;
    }

    const favoriteButton = event.target.closest("[data-favorite]");
    if (favoriteButton) toggleFavorite(favoriteButton.dataset.favorite);
});

/* FILTER DAN PENCARIAN */
$("#folder-filter")?.addEventListener("change", event => {
    const selected = event.target.value;
    renderFiles("archive-files", filterFiles(selected));

    const description = $("#archive-description");
    if (description) {
        description.textContent = selected === "Semua"
            ? "Dokumentasi pekerjaan"
            : `Folder: ${selected}`;
    }
});

$("#global-search")?.addEventListener("input", event => {
    const keyword = event.target.value.toLowerCase().trim();

    if (!keyword) {
        showPage("beranda");
        renderAll();
        return;
    }

    const results = files.filter(file =>
        `${file.name} ${file.folder} ${file.description}`.toLowerCase().includes(keyword)
    );

    showPage("pekerjaan");

    if ($("#page-title")) $("#page-title").textContent = "Hasil Pencarian";
    if ($("#archive-description")) {
        $("#archive-description").textContent = `${results.length} hasil ditemukan`;
    }

    renderFiles("archive-files", results);
});

document.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        $("#global-search")?.focus();
    }

    if (event.key === "Escape") {
        const search = $("#global-search");
        if (search) {
            search.value = "";
            search.blur();
            renderAll();
            showPage("beranda");
        }
    }
});

/* KRITIK DAN SARAN */
const feedbackForm = $("#feedback-form");
const feedbackContainer = $("#feedback-form-container");
const successMessage = $("#success-message");
const feedbackStatus = $("#feedback-status");
const submitButton = $("#submit-feedback");

feedbackForm?.addEventListener("submit", async event => {
    event.preventDefault();
    if (!feedbackForm.reportValidity()) return;

    const originalButton = submitButton.innerHTML;
    submitButton.disabled = true;
    submitButton.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Mengirim...`;
    feedbackStatus.textContent = "";
    feedbackStatus.classList.remove("success");

    try {
        const formData = new FormData(feedbackForm);
        formData.append("_subject", "Kritik dan Saran - Felicia Ayunadya Workspace");
        formData.append("_template", "table");
        formData.append("_captcha", "false");

        const response = await fetch(FEEDBACK_ENDPOINT, {
            method: "POST",
            headers: { "Accept": "application/json" },
            body: formData
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok || String(result.success).toLowerCase() !== "true") {
            throw new Error(
                result.message ||
                "Pesan belum berhasil dikirim. Periksa aktivasi FormSubmit."
            );
        }

        feedbackForm.reset();
        feedbackContainer.hidden = true;
        successMessage.classList.add("show");

        if (successTimer) clearTimeout(successTimer);

        successTimer = setTimeout(() => {
            successMessage.classList.remove("show");
            feedbackContainer.hidden = false;
            feedbackStatus.textContent = "";
            successTimer = null;
        }, 5000);

    } catch (error) {
        console.error("Feedback error:", error);
        feedbackStatus.textContent = `Pesan belum terkirim: ${error.message}`;
    } finally {
        submitButton.disabled = false;
        submitButton.innerHTML = originalButton;
    }
});

/* INISIALISASI */
document.addEventListener("DOMContentLoaded", () => {
    updateDate();
    renderAll();
    showPage("beranda");
});
