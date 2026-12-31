"use strict";

/* DAFTAR FOLDER — ubah di sini jika mau menambah/mengganti nama folder */
const FOLDERS = [
    "Pekerjaan",
    "Project",
    "Laporan Magang",
    "Data dan Analisis"
];

/* DATA PEKERJAAN (file satu folder dengan index.html)
   Untuk memindahkan file ke folder lain, cukup ubah nilai `folder`-nya. */
const rawFiles = [
    { name: "H. Dira.xlsx", folder: "Pekerjaan", description: "Dokumen pekerjaan magang" },
    { name: "H. Iwan Ziyad (1).xlsx", folder: "Pekerjaan", description: "Dokumen pekerjaan magang" },
    { name: "ST. 01 (L 8165 UO) Februari 2026.xlsx", folder: "Pekerjaan", description: "Dokumen pekerjaan magang" },
    { name: "TS 33 Maret s.d Agustus 2026.xlsx", folder: "Pekerjaan", description: "Dokumen pekerjaan magang" },
    { name: "TS 43 Agustus 2026.xlsx", folder: "Pekerjaan", description: "Dokumen pekerjaan magang" },
    { name: "TS. 23 (DT 9418 DB) Februari 2026.xlsx", folder: "Pekerjaan", description: "Dokumen pekerjaan magang" }
];

const files = rawFiles.map(item => ({
    ...item,
    type: detectFileType(item.name)
}));

const EMAIL_PENERIMA = "ayunadyafelicia@gmail.com";
const FEEDBACK_ENDPOINT = `https://formsubmit.co/ajax/${EMAIL_PENERIMA}`;

const STORAGE_KEYS = {
    recent: "felicia_recent_files",
    favorites: "felicia_favorite_files",
    todos: "felicia_todo_items"
};

const DEFAULT_TODOS = [
    { id: "todo-1", text: "Input Data di Database SJS", done: false },
    { id: "todo-2", text: "Planner Management", done: false }
];

const ICONS = {
    folder: `<svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>`,
    star: `<svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.5 2.6 5.3 5.9.9-4.2 4.1 1 5.8L12 16.8 6.7 19.6l1-5.8-4.2-4.1 5.9-.9Z"/></svg>`
};

let recentFiles = readArrayStorage(STORAGE_KEYS.recent);
let favoriteFiles = readArrayStorage(STORAGE_KEYS.favorites);
let todoItems = readTodoStorage();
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

function readTodoStorage() {
    try {
        const raw = localStorage.getItem(STORAGE_KEYS.todos);
        if (raw === null) return DEFAULT_TODOS.map(item => ({ ...item }));
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return DEFAULT_TODOS.map(item => ({ ...item }));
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
    const element = $("#current-date");
    if (element) {
        element.textContent = new Intl.DateTimeFormat("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }).format(new Date());
    }

    const yearEl = $("#footer-year");
    if (yearEl) {
        yearEl.textContent = `© ${new Date().getFullYear()}`;
    }
}

function updateCounters() {
    const fileCount = $("#count-files");
    if (fileCount) fileCount.textContent = files.length ? String(files.length) : "";

    const favCount = $("#count-favorite");
    const activeFavs = favoriteFiles.filter(name => files.some(f => f.name === name)).length;
    if (favCount) favCount.textContent = activeFavs ? String(activeFavs) : "";

    const todoCount = $("#count-todo");
    const pendingTodos = todoItems.filter(item => !item.done).length;
    if (todoCount) todoCount.textContent = pendingTodos ? String(pendingTodos) : "";
}

/* FOLDER SIDEBAR & DROPDOWN FILTER */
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
    if (title) {
        title.textContent = options.customTitle || titles[pageName] || "Arsip";
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
}

/* RENDER LIST FILE */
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
                    title="${isStarred ? "Hapus bintang" : "Tandai berbintang"}"
                    aria-label="${isStarred ? "Hapus bintang dari" : "Tandai berbintang"} ${escapeHTML(file.name)}"
                    aria-pressed="${isStarred}"
                >
                    ${ICONS.star}
                </button>
                <button type="button" class="file-open" data-open="${escapeHTML(file.name)}">Buka</button>
            </div>
        </article>
    `;
}

function renderFiles(containerId, data, emptyTitle = "Belum ada berkas", emptyText = "Belum ada file yang bisa ditampilkan di bagian ini.") {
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
    renderFiles("archive-files", list, "Folder kosong", `Belum ada file di folder "${selected}".`);

    const meta = $("#archive-description");
    if (meta) {
        meta.textContent = `${list.length} berkas`;
    }
}

function renderAllFiles() {
    const findByName = name => files.find(file => file.name === name);

    updateArchiveView();
    renderFiles(
        "recent-files",
        recentFiles.map(findByName).filter(Boolean),
        "Belum ada riwayat",
        "Berkas yang pernah kamu buka akan muncul di sini."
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
                `Belum ada berkas di dalam folder "${currentFolder}".`
            );
        }
    }

    updateCounters();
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

    renderFiles("folder-files", list, "Folder kosong", `Belum ada berkas di dalam folder "${folderName}".`);

    $$(".folder-link").forEach(button => {
        button.classList.toggle("selected", button.dataset.folder === folderName);
    });

    showPage("folder", { customTitle: folderName });
}

/* TO-DO LIST */
function renderTodos() {
    const container = $("#todo-list");
    const summary = $("#todo-summary");
    if (!container) return;

    const doneCount = todoItems.filter(item => item.done).length;
    if (summary) {
        summary.textContent = todoItems.length
            ? `${doneCount} dari ${todoItems.length} selesai`
            : "Belum ada tugas";
    }

    if (todoItems.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <strong>Daftar tugas kosong</strong>
                <p>Tambahkan tugas baru lewat kolom di atas.</p>
            </div>
        `;
        updateCounters();
        return;
    }

    container.innerHTML = todoItems.map(item => `
        <div class="todo-item ${item.done ? "done" : ""}">
            <input
                type="checkbox"
                id="${escapeHTML(item.id)}"
                data-todo-toggle="${escapeHTML(item.id)}"
                ${item.done ? "checked" : ""}
            >
            <label class="todo-text" for="${escapeHTML(item.id)}">${escapeHTML(item.text)}</label>
            <button type="button" class="todo-delete" data-todo-delete="${escapeHTML(item.id)}" aria-label="Hapus ${escapeHTML(item.text)}">Hapus</button>
        </div>
    `).join("");

    updateCounters();
}

$("#todo-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const input = $("#todo-input");
    if (!input) return;

    const text = input.value.trim();
    if (!text) return;

    todoItems.unshift({
        id: `todo-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        text,
        done: false
    });

    saveStorage(STORAGE_KEYS.todos, todoItems);
    input.value = "";
    renderTodos();
});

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
        return;
    }

    const deleteTodo = event.target.closest("[data-todo-delete]");
    if (deleteTodo) {
        const id = deleteTodo.dataset.todoDelete;
        todoItems = todoItems.filter(item => item.id !== id);
        saveStorage(STORAGE_KEYS.todos, todoItems);
        renderTodos();
    }
});

document.addEventListener("change", event => {
    const todoCheckbox = event.target.closest("[data-todo-toggle]");
    if (todoCheckbox) {
        const id = todoCheckbox.dataset.todoToggle;
        todoItems = todoItems.map(item =>
            item.id === id ? { ...item, done: todoCheckbox.checked } : item
        );
        saveStorage(STORAGE_KEYS.todos, todoItems);
        renderTodos();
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
    if (meta) meta.textContent = `${results.length} hasil untuk "${keyword}"`;

    renderFiles("archive-files", results, "Tidak ditemukan", "Coba gunakan kata kunci lain.");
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

function resetFeedbackView() {
    if (successTimer) {
        clearTimeout(successTimer);
        successTimer = null;
    }
    if (successMessage) successMessage.hidden = true;
    if (feedbackContainer) feedbackContainer.hidden = false;
    if (feedbackStatus) {
        feedbackStatus.textContent = "";
        feedbackStatus.classList.remove("success");
    }
}

feedbackReset?.addEventListener("click", resetFeedbackView);

feedbackForm?.addEventListener("submit", async event => {
    event.preventDefault();
    if (!feedbackForm.reportValidity()) return;

    const originalText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = "Mengirim...";
    feedbackStatus.textContent = "";
    feedbackStatus.classList.remove("success");

    try {
        const formData = new FormData(feedbackForm);
        formData.append("_subject", "Kritik dan Saran - Website Felicia Ayunadya");
        formData.append("_template", "table");
        formData.append("_captcha", "false");

        const response = await fetch(FEEDBACK_ENDPOINT, {
            method: "POST",
            headers: { Accept: "application/json" },
            body: formData
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok || String(result.success).toLowerCase() !== "true") {
            throw new Error(result.message || "Gagal mengirim. Pastikan alamat FormSubmit sudah diaktifkan.");
        }

        feedbackForm.reset();
        feedbackContainer.hidden = true;
        successMessage.hidden = false;

        if (successTimer) clearTimeout(successTimer);
        successTimer = setTimeout(resetFeedbackView, 6000);
    } catch (error) {
        console.error("Feedback error:", error);
        feedbackStatus.textContent = `Pesan belum terkirim: ${error.message}`;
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
