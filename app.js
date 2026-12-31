"use strict";

/* DAFTAR FOLDER */
const FOLDERS = [
    "Pekerjaan",
    "Project",
    "Laporan Magang",
    "Data dan Analisis"
];

/* DATA PEKERJAAN (satu folder dengan index.html)
   Untuk mengelompokkan file, ubah nilai `folder` sesuai nama di FOLDERS. */
const files = [
    { name: "H. Dira.xlsx", folder: "Pekerjaan", description: "Dokumen pekerjaan magang" },
    { name: "H. Iwan Ziyad (1).xlsx", folder: "Pekerjaan", description: "Dokumen pekerjaan magang" },
    { name: "ST. 01 (L 8165 UO) Februari 2026.xlsx", folder: "Pekerjaan", description: "Dokumen pekerjaan magang" },
    { name: "TS 33 Maret s.d Agustus 2026.xlsx", folder: "Pekerjaan", description: "Dokumen pekerjaan magang" },
    { name: "TS 43 Agustus 2026.xlsx", folder: "Pekerjaan", description: "Dokumen pekerjaan magang" },
    { name: "TS. 23 (DT 9418 DB) Februari 2026.xlsx", folder: "Pekerjaan", description: "Dokumen pekerjaan magang" }
].map(item => ({
    ...item,
    type: detectFileType(item.name)
}));

/* DATA TO-DO LIST (READ-ONLY — hanya pemilik yang mengubah di kode ini)
   status yang tersedia: "pending" (Belum), "progress" (Berjalan), "done" (Selesai) */
const TODO_ITEMS = [
    { text: "Input Data di Database SJS", status: "pending" },
    { text: "Planner Management", status: "pending" }
];

const EMAIL_PENERIMA = "ayunadyafelicia@gmail.com";
const FEEDBACK_ENDPOINT = `https://formsubmit.co/ajax/${EMAIL_PENERIMA}`;

const STORAGE_KEYS = {
    recent: "felicia_recent_files",
    favorites: "felicia_favorite_files"
};

const ICONS = {
    folder: `<svg class="icon icon-xs" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>`,
    star: `<svg class="icon icon-xs" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.5 2.6 5.3 5.9.9-4.2 4.1 1 5.8L12 16.8 6.7 19.6l1-5.8-4.2-4.1 5.9-.9Z"/></svg>`
};

let recentFiles = readArrayStorage(STORAGE_KEYS.recent);
let favoriteFiles = readArrayStorage(STORAGE_KEYS.favorites);
let activePage = "beranda";
let lastNonSearchPage = "beranda";
let successTimer = null;

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

/* LOCAL STORAGE */
function readArrayStorage(key) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return Array.isArray(value) ? value : [];
    } catch {
        return [];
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
    return String(value).replace(/[&<>"']/g, ch => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    }[ch]));
}

function detectFileType(fileName) {
    const lower = String(fileName).toLowerCase();
    if (lower.endsWith(".xlsx") || lower.endsWith(".xls") || lower.endsWith(".csv")) return "excel";
    if (lower.endsWith(".pdf")) return "pdf";
    return "file";
}

function getFileBadge(type) {
    const label = type === "excel" ? "XLS" : type === "pdf" ? "PDF" : "FILE";
    return `<span class="file-badge ${escapeHTML(type)}">${label}</span>`;
}

function updateDate() {
    const dateEl = $("#current-date");
    if (dateEl) {
        dateEl.textContent = new Intl.DateTimeFormat("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }).format(new Date());
    }

    const yearEl = $("#sidebar-year");
    if (yearEl) {
        yearEl.textContent = `© ${new Date().getFullYear()} Felicia Ayunadya`;
    }
}

function updateCounters() {
    const fileCount = $("#count-files");
    if (fileCount) fileCount.textContent = files.length ? String(files.length) : "";

    const favCount = $("#count-favorite");
    const activeFavs = favoriteFiles.filter(name => files.some(f => f.name === name)).length;
    if (favCount) favCount.textContent = activeFavs ? String(activeFavs) : "";
}

/* FOLDER SIDEBAR & FILTER */
function renderFolderControls() {
    const sidebarFolders = $("#sidebar-folders");
    if (sidebarFolders) {
        sidebarFolders.innerHTML = FOLDERS.map(folder => `
            <button type="button" class="folder-link" data-folder="${escapeHTML(folder)}">
                ${ICONS.folder}
                <span>${escapeHTML(folder)}</span>
            </button>
        `).join("");
    }

    const filterSelect = $("#folder-filter");
    if (filterSelect) {
        const previous = filterSelect.value || "Semua";
        filterSelect.innerHTML = [
            `<option value="Semua">Semua folder</option>`,
            ...FOLDERS.map(folder => `<option value="${escapeHTML(folder)}">${escapeHTML(folder)}</option>`)
        ].join("");
        filterSelect.value = FOLDERS.includes(previous) ? previous : "Semua";
    }
}

/* NAVIGASI */
function showPage(pageName, options = {}) {
    activePage = pageName;
    if (!options.isSearch) {
        lastNonSearchPage = pageName;
    }

    $$(".page-section").forEach(section => {
        section.classList.toggle("active", section.id === `page-${pageName}`);
    });

    $$(".nav-item[data-page]").forEach(button => {
        const isCurrent = button.dataset.page === pageName;
        button.classList.toggle("active", isCurrent);
        if (isCurrent) {
            button.setAttribute("aria-current", "page");
        } else {
            button.removeAttribute("aria-current");
        }
    });

    if (pageName !== "folder") {
        $$(".folder-link").forEach(button => button.classList.remove("selected"));
    }

    const titles = {
        beranda: "Beranda",
        pekerjaan: "Pekerjaan",
        todo: "To-do List",
        terakhir: "Terakhir Dibuka",
        berbintang: "Berbintang",
        kritik: "Kritik dan Saran",
        folder: $("#folder-page-title")?.textContent || "Folder"
    };

    const title = $("#page-title");
    if (title) title.textContent = options.customTitle || titles[pageName] || "Beranda";

    window.scrollTo({ top: 0, behavior: "smooth" });
}

/* RENDER FILE */
function createFileRow(file) {
    const isStarred = favoriteFiles.includes(file.name);

    return `
        <article class="file-row">
            <div class="file-name-cell">
                ${getFileBadge(file.type)}
                <span class="file-name">${escapeHTML(file.name)}</span>
            </div>
            <span class="file-folder-tag">${escapeHTML(file.folder)}</span>
            <span class="file-desc">${escapeHTML(file.description)}</span>
            <div class="file-actions">
                <button
                    type="button"
                    class="favorite-button ${isStarred ? "starred" : ""}"
                    data-favorite="${escapeHTML(file.name)}"
                    title="${isStarred ? "Hapus dari berbintang" : "Tambahkan ke berbintang"}"
                    aria-label="${isStarred ? "Hapus bintang" : "Beri bintang"} ${escapeHTML(file.name)}"
                    aria-pressed="${isStarred}"
                >
                    ${ICONS.star}
                </button>
                <button type="button" class="file-open" data-open="${escapeHTML(file.name)}">Buka</button>
            </div>
        </article>
    `;
}

function renderFiles(containerId, data, emptyTitle = "Belum ada berkas", emptyText = "Belum ada file yang ditampilkan.") {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!data || data.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <strong>${escapeHTML(emptyTitle)}</strong>
                <p>${escapeHTML(emptyText)}</p>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <div class="file-table-head" aria-hidden="true">
            <span>Nama Berkas</span>
            <span>Folder</span>
            <span class="file-col-desc">Keterangan</span>
            <span>Aksi</span>
        </div>
        ${data.map(createFileRow).join("")}
    `;
}

function filterFiles(selected) {
    return selected === "Semua"
        ? files
        : files.filter(file => file.folder === selected);
}

function updateArchiveView() {
    const selected = $("#folder-filter")?.value || "Semua";
    const list = filterFiles(selected);
    renderFiles("archive-files", list, "Folder kosong", `Belum ada berkas di folder "${selected}".`);

    const meta = $("#archive-description");
    if (meta) meta.textContent = `${list.length} berkas`;
}

function renderAllFiles() {
    const findByName = name => files.find(file => file.name === name);

    updateArchiveView();
    renderFiles(
        "recent-files",
        recentFiles.map(findByName).filter(Boolean),
        "Belum ada riwayat",
        "Berkas yang pernah dibuka akan muncul di sini."
    );
    renderFiles(
        "favorite-files",
        favoriteFiles.map(findByName).filter(Boolean),
        "Belum ada berkas berbintang",
        "Klik ikon bintang pada berkas untuk menandainya sebagai penting."
    );

    if (activePage === "folder") {
        const currentFolder = $("#folder-page-title")?.textContent;
        if (currentFolder) {
            renderFiles(
                "folder-files",
                files.filter(file => file.folder === currentFolder),
                "Folder kosong",
                `Belum ada berkas di folder "${currentFolder}".`
            );
        }
    }

    updateCounters();
}

/* TO-DO LIST (READ-ONLY) */
function renderTodos() {
    const container = $("#todo-list");
    const summary = $("#todo-summary");
    if (!container) return;

    const statusLabels = {
        pending: "Belum",
        progress: "Berjalan",
        done: "Selesai"
    };

    const doneCount = TODO_ITEMS.filter(item => item.status === "done").length;
    if (summary) {
        summary.textContent = TODO_ITEMS.length
            ? `${TODO_ITEMS.length} kegiatan · ${doneCount} selesai`
            : "Belum ada kegiatan";
    }

    if (TODO_ITEMS.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <strong>Belum ada kegiatan</strong>
                <p>Daftar to-do saat ini kosong.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = TODO_ITEMS.map(item => {
        const status = statusLabels[item.status] ? item.status : "pending";
        return `
            <div class="todo-item status-${status}">
                <span class="todo-dot" aria-hidden="true"></span>
                <span class="todo-text">${escapeHTML(item.text)}</span>
                <span class="todo-status-badge">${statusLabels[status]}</span>
            </div>
        `;
    }).join("");
}

/* BUKA FILE & BERBINTANG */
function openFile(fileName) {
    const file = files.find(item => item.name === fileName);
    if (!file) return;

    recentFiles = [fileName, ...recentFiles.filter(name => name !== fileName)].slice(0, 10);
    saveStorage(STORAGE_KEYS.recent, recentFiles);
    renderAllFiles();

    window.open(`./${encodeURIComponent(file.name)}`, "_blank", "noopener,noreferrer");
}

function toggleFavorite(fileName) {
    if (favoriteFiles.includes(fileName)) {
        favoriteFiles = favoriteFiles.filter(name => name !== fileName);
    } else {
        favoriteFiles.push(fileName);
    }

    saveStorage(STORAGE_KEYS.favorites, favoriteFiles);
    renderAllFiles();
}

function openFolder(folderName) {
    const title = $("#folder-page-title");
    if (title) title.textContent = folderName;

    const list = files.filter(file => file.folder === folderName);
    const desc = $("#folder-page-desc");
    if (desc) desc.textContent = `${list.length} berkas di dalam folder ini.`;

    renderFiles("folder-files", list, "Folder kosong", `Belum ada berkas di folder "${folderName}".`);

    $$(".folder-link").forEach(button => {
        button.classList.toggle("selected", button.dataset.folder === folderName);
    });

    showPage("folder", { customTitle: folderName });
}

/* EVENT KLIK */
document.addEventListener("click", event => {
    const pageButton = event.target.closest("[data-page]");
    if (pageButton) {
        const search = $("#global-search");
        if (search) search.value = "";
        showPage(pageButton.dataset.page);
        if (pageButton.dataset.page === "pekerjaan") {
            updateArchiveView();
        }
        return;
    }

    const folderButton = event.target.closest("[data-folder]");
    if (folderButton) {
        const search = $("#global-search");
        if (search) search.value = "";
        openFolder(folderButton.dataset.folder);
        return;
    }

    const openButton = event.target.closest("[data-open]");
    if (openButton) {
        openFile(openButton.dataset.open);
        return;
    }

    const favoriteButton = event.target.closest("[data-favorite]");
    if (favoriteButton) {
        toggleFavorite(favoriteButton.dataset.favorite);
    }
});

/* FILTER & PENCARIAN */
$("#folder-filter")?.addEventListener("change", () => {
    const search = $("#global-search");
    if (search) search.value = "";
    updateArchiveView();
});

$("#global-search")?.addEventListener("input", event => {
    const keyword = event.target.value.toLowerCase().trim();

    if (!keyword) {
        renderAllFiles();
        showPage(lastNonSearchPage === "folder" ? "pekerjaan" : lastNonSearchPage);
        return;
    }

    const results = files.filter(file =>
        `${file.name} ${file.folder} ${file.description}`.toLowerCase().includes(keyword)
    );

    showPage("pekerjaan", { isSearch: true, customTitle: "Hasil Pencarian" });

    const meta = $("#archive-description");
    if (meta) meta.textContent = `${results.length} hasil ditemukan`;

    renderFiles("archive-files", results, "Tidak ditemukan", "Coba kata kunci lain.");
});

document.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        $("#global-search")?.focus();
    }

    if (event.key === "Escape") {
        const search = $("#global-search");
        if (search && document.activeElement === search) {
            search.value = "";
            search.blur();
            renderAllFiles();
            showPage(lastNonSearchPage === "folder" ? "pekerjaan" : lastNonSearchPage);
        }
    }
});

/* KRITIK DAN SARAN */
const feedbackForm = $("#feedback-form");
const feedbackContainer = $("#feedback-form-container");
const successMessage = $("#success-message");
const feedbackStatus = $("#feedback-status");
const submitButton = $("#submit-feedback");
const feedbackReset = $("#feedback-reset");

function buildGmailFallback(name, email, type, message) {
    const subject = `[${type}] Masukan dari ${name}`;
    const body = `Nama: ${name}\nEmail: ${email}\nJenis: ${type}\n\nPesan:\n${message}`;
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(EMAIL_PENERIMA)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function showFeedbackError(message, gmailUrl) {
    if (!feedbackStatus) return;
    feedbackStatus.innerHTML = `
        <span>${escapeHTML(message)}</span>
        <br>
        <a class="fallback-link" href="${gmailUrl}" target="_blank" rel="noopener noreferrer">Kirim langsung lewat Gmail</a>
    `;
}

function resetFeedbackView() {
    if (successTimer) {
        clearTimeout(successTimer);
        successTimer = null;
    }
    if (successMessage) successMessage.hidden = true;
    if (feedbackContainer) feedbackContainer.hidden = false;
    if (feedbackStatus) feedbackStatus.innerHTML = "";
}

feedbackReset?.addEventListener("click", resetFeedbackView);

feedbackForm?.addEventListener("submit", async event => {
    event.preventDefault();
    if (!feedbackForm.reportValidity()) return;

    const honey = $("#feedback-honey")?.value || "";
    if (honey) {
        feedbackForm.reset();
        feedbackContainer.hidden = true;
        successMessage.hidden = false;
        return;
    }

    const name = $("#feedback-name").value.trim();
    const email = $("#feedback-email").value.trim();
    const type = $("#feedback-type").value;
    const message = $("#feedback-message").value.trim();
    const gmailUrl = buildGmailFallback(name, email, type, message);

    if (window.location.protocol === "file:") {
        showFeedbackError(
            "Pengiriman otomatis tidak berjalan saat file dibuka langsung (file://). Buka lewat hosting/Live Server, atau kirim lewat Gmail di bawah.",
            gmailUrl
        );
        return;
    }

    const originalText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = "Mengirim...";
    feedbackStatus.innerHTML = "";

    try {
        const response = await fetch(FEEDBACK_ENDPOINT, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({
                name,
                email,
                jenis_pesan: type,
                message,
                _subject: `Kritik dan Saran - ${type} (${name})`,
                _template: "table",
                _captcha: "false",
                _honey: ""
            })
        });

        const result = await response.json().catch(() => ({}));
        const isSuccess = response.ok && String(result.success).toLowerCase() === "true";

        if (!isSuccess) {
            const serverMsg = String(result.message || "");
            if (serverMsg.toLowerCase().includes("activation")) {
                throw new Error("Email FormSubmit belum diaktifkan. Cek inbox atau folder Spam ayunadyafelicia@gmail.com lalu klik 'Activate Form'.");
            }
            throw new Error(serverMsg || "Pesan belum berhasil dikirim. Silakan coba lagi atau kirim lewat Gmail.");
        }

        feedbackForm.reset();
        feedbackContainer.hidden = true;
        successMessage.hidden = false;

        if (successTimer) clearTimeout(successTimer);
        successTimer = setTimeout(resetFeedbackView, 6000);
    } catch (error) {
        console.error("Feedback error:", error);
        showFeedbackError(error.message || "Gagal terhubung ke layanan email.", gmailUrl);
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = originalText;
    }
});

/* INISIALISASI */
document.addEventListener("DOMContentLoaded", () => {
    updateDate();
    renderFolderControls();
    renderAllFiles();
    renderTodos();
    showPage("beranda");
});
