
/* ==========================================
   FELICIA AYUNADYA - WORKSPACE
========================================== */


/* ==========================================
   1. DATA PEKERJAAN
========================================== */

const jobs = [
    // Masukkan daftar pekerjaan di sini.
];


/* ==========================================
   2. DATA TO-DO LIST
========================================== */

const todos = [
    // Masukkan agenda di sini.
];


/* ==========================================
   3. LOCAL STORAGE
========================================== */

function getStorage(key, fallback) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : fallback;
    } catch (error) {
        console.error("Storage error:", error);
        return fallback;
    }
}

function saveStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error("Gagal menyimpan data:", error);
    }
}

let starredJobs = getStorage("felicia_starred", []);
let recentJobs = getStorage("felicia_recent", []);
let completedTodos = getStorage("felicia_completed", []);


/* ==========================================
   4. PAGE TITLES
========================================== */

const pageTitles = {
    beranda: "Beranda",
    arsip: "Pekerjaan",
    todo: "To-do List",
    terakhir: "Terakhir Dibuka",
    berbintang: "Berbintang",
    kritik: "Kritik dan Saran"
};


/* ==========================================
   5. BASIC HTML ESCAPE
========================================== */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}


/* ==========================================
   6. NAVIGATION
========================================== */

function openPage(pageId) {

    const target = document.getElementById(pageId);

    if (!target) {
        console.warn("Halaman tidak ditemukan:", pageId);
        return;
    }

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    target.classList.add("active");

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.remove("active");
    });

    const activeLink = document.querySelector(
        `.nav-link[data-page="${pageId}"]`
    );

    if (activeLink) {
        activeLink.classList.add("active");
    }

    const title = document.getElementById("pageTitle");

    if (title) {
        title.textContent = pageTitles[pageId] || "Workspace";
    }

    if (window.location.hash !== "#" + pageId) {
        history.replaceState(null, "", "#" + pageId);
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    if (pageId === "arsip") renderJobs();
    if (pageId === "berbintang") renderStarred();
    if (pageId === "terakhir") renderRecent();
    if (pageId === "todo") renderTodos();

}


/* ==========================================
   7. CURRENT DATE
========================================== */

function updateDate() {

    const dateElement = document.getElementById("currentDate");

    if (!dateElement) return;

    const date = new Date();

    dateElement.textContent = date.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    }).toUpperCase();

}


/* ==========================================
   8. FILE ICON
========================================== */

function getFileIcon(type) {

    const icons = {
        pdf: "file-text",
        doc: "file-text",
        docx: "file-text",
        xls: "file-spreadsheet",
        xlsx: "file-spreadsheet",
        csv: "file-spreadsheet",
        jpg: "image",
        jpeg: "image",
        png: "image",
        ppt: "presentation",
        pptx: "presentation",
        zip: "file-archive",
        default: "file"
    };

    return icons[String(type || "").toLowerCase()] || icons.default;

}


/* ==========================================
   9. FILE CARD
========================================== */

function createFileCard(job) {

    const isStarred = starredJobs.includes(job.id);

    const card = document.createElement("div");

    card.className = "file-card";

    card.innerHTML = `
        <div class="file-card-top">

            <div class="file-type-icon">
                <i data-lucide="${getFileIcon(job.type)}"></i>
            </div>

            <button
                type="button"
                class="star-button ${isStarred ? "selected" : ""}"
                data-star="${job.id}"
                title="Tandai pekerjaan"
                aria-label="Tandai pekerjaan"
            >
                <i data-lucide="star"></i>
            </button>

        </div>

        <h3>${escapeHTML(job.name)}</h3>

        <p>
            ${escapeHTML(job.description || "Dokumentasi pekerjaan magang")}
        </p>

        <div class="file-card-bottom">

            <span>${escapeHTML(job.date || "")}</span>

            <button
                type="button"
                class="open-file"
                data-open="${job.id}"
            >
                Buka pekerjaan →
            </button>

        </div>
    `;

    return card;

}


/* ==========================================
   10. RENDER JOBS
========================================== */

function renderJobs() {

    const grid = document.getElementById("fileGrid");
    const empty = document.getElementById("archiveEmpty");
    const filterElement = document.getElementById("categoryFilter");
    const searchElement = document.getElementById("globalSearch");

    if (!grid) return;

    const filter = filterElement?.value || "Semua folder";

    const search = (searchElement?.value || "").trim().toLowerCase();

    grid.innerHTML = "";

    const filtered = jobs.filter(job => {

        const matchCategory =
            filter === "Semua folder" || job.category === filter;

        const matchSearch =
            !search ||
            String(job.name || "").toLowerCase().includes(search) ||
            String(job.category || "").toLowerCase().includes(search) ||
            String(job.description || "").toLowerCase().includes(search);

        return matchCategory && matchSearch;

    });

    filtered.forEach(job => {
        grid.appendChild(createFileCard(job));
    });

    if (empty) {
        empty.classList.toggle("show", filtered.length === 0);
    }

    const count = document.getElementById("archiveCount");

    if (count) {
        count.textContent = `${filtered.length} pekerjaan`;
    }

    updateIcons();

}


/* ==========================================
   11. OPEN FILE
========================================== */

function openJob(id) {

    const job = jobs.find(item => item.id === id);

    if (!job) return;

    if (!job.path) {
        alert("Lokasi file belum diatur.");
        return;
    }

    recentJobs = [
        id,
        ...recentJobs.filter(item => item !== id)
    ].slice(0, 10);

    saveStorage("felicia_recent", recentJobs);

    window.open(job.path, "_blank", "noopener,noreferrer");

    updateDashboard();

}


/* ==========================================
   12. STARRED JOBS
========================================== */

function toggleStar(id) {

    if (starredJobs.includes(id)) {

        starredJobs = starredJobs.filter(item => item !== id);

    } else {

        starredJobs.push(id);

    }

    saveStorage("felicia_starred", starredJobs);

    renderJobs();
    renderStarred();
    updateDashboard();

}


function renderStarred() {

    const grid = document.getElementById("starGrid");
    const empty = document.getElementById("starEmpty");

    if (!grid) return;

    grid.innerHTML = "";

    const starred = jobs.filter(job =>
        starredJobs.includes(job.id)
    );

    starred.forEach(job => {
        grid.appendChild(createFileCard(job));
    });

    if (empty) {
        empty.classList.toggle("show", starred.length === 0);
    }

    updateIcons();

}


/* ==========================================
   13. RECENT JOBS
========================================== */

function renderRecent() {

    const grid = document.getElementById("recentGrid");
    const empty = document.getElementById("recentEmpty");

    if (!grid) return;

    grid.innerHTML = "";

    const recent = recentJobs
        .map(id => jobs.find(job => job.id === id))
        .filter(Boolean);

    recent.forEach(job => {
        grid.appendChild(createFileCard(job));
    });

    if (empty) {
        empty.classList.toggle("show", recent.length === 0);
    }

    updateIcons();

}


/* ==========================================
   14. TODO LIST
========================================== */

function renderTodos() {

    const list = document.getElementById("todoList");
    const empty = document.getElementById("todoEmpty");

    if (!list) return;

    list.innerHTML = "";

    let done = 0;

    todos.forEach(todo => {

        const completed = completedTodos.includes(todo.id);

        if (completed) done++;

        const item = document.createElement("div");

        item.className = `todo-item ${completed ? "completed" : ""}`;

        item.innerHTML = `
            <input
                type="checkbox"
                data-todo="${todo.id}"
                ${completed ? "checked" : ""}
                aria-label="Tandai agenda selesai"
            >

            <div class="todo-item-content">
                <strong>${escapeHTML(todo.title)}</strong>
                <small>${escapeHTML(todo.description || "")}</small>
            </div>

            <span class="todo-status">
                ${completed ? "Selesai" : "Belum selesai"}
            </span>
        `;

        list.appendChild(item);

    });

    if (empty) {
        empty.classList.toggle("show", todos.length === 0);
    }

    const values = {
        todoTotal: todos.length,
        todoDone: done,
        todoRemaining: todos.length - done,
        completedTasks: done,
        todoCount: todos.length - done
    };

    Object.entries(values).forEach(([id, value]) => {

        const element = document.getElementById(id);

        if (element) {
            element.textContent = value;
        }

    });

    updateIcons();

}


/* ==========================================
   15. DASHBOARD STATISTICS
========================================== */

function updateDashboard() {

    const totalJobs = document.getElementById("totalJobs");
    const jobCount = document.getElementById("jobCount");

    if (totalJobs) totalJobs.textContent = jobs.length;
    if (jobCount) jobCount.textContent = jobs.length;

    const categories = {
        "Administrasi": "countAdministrasi",
        "Laporan Magang": "countLaporan",
        "Data dan Analisis": "countAnalisis"
    };

    Object.entries(categories).forEach(([category, elementId]) => {

        const count = jobs.filter(job =>
            job.category === category
        ).length;

        const element = document.getElementById(elementId);

        if (element) {
            element.textContent = count;
        }

    });

    renderTodos();

}


/* ==========================================
   16. GLOBAL SEARCH
========================================== */

function initializeSearch() {

    const searchInput = document.getElementById("globalSearch");

    if (!searchInput) return;

    searchInput.addEventListener("input", () => {

        const currentPage = document.querySelector(".page.active");

        if (!currentPage || currentPage.id !== "arsip") {
            openPage("arsip");
        }

        renderJobs();

    });

}


/* ==========================================
   17. FOLDER NAVIGATION
========================================== */

function initializeFolders() {

    document.querySelectorAll(".folder-link").forEach(link => {

        link.addEventListener("click", event => {

            event.preventDefault();

            const category = link.dataset.category;

            const filter = document.getElementById("categoryFilter");

            if (filter) {
                filter.value = category;
            }

            openPage("arsip");

            renderJobs();

        });

    });

}


/* ==========================================
   18. NAVIGATION EVENTS
========================================== */

function initializeNavigation() {

    document.querySelectorAll("[data-page]").forEach(link => {

        link.addEventListener("click", event => {

            event.preventDefault();

            openPage(link.dataset.page);

        });

    });

}


/* ==========================================
   19. CATEGORY FILTER
========================================== */

function initializeCategoryFilter() {

    const filter = document.getElementById("categoryFilter");

    if (!filter) return;

    filter.addEventListener("change", renderJobs);

}


/* ==========================================
   20. CLICK EVENTS
========================================== */

function initializeClickEvents() {

    document.addEventListener("click", event => {

        const target = event.target;

        if (!(target instanceof Element)) return;

        const starButton = target.closest("[data-star]");

        if (starButton) {

            const id = Number(starButton.dataset.star);

            toggleStar(id);

            return;

        }

        const openButton = target.closest("[data-open]");

        if (openButton) {

            const id = Number(openButton.dataset.open);

            openJob(id);

            return;

        }

    });

}


/* ==========================================
   21. TODO CHECKBOX EVENTS
========================================== */

function initializeTodoEvents() {

    document.addEventListener("change", event => {

        const target = event.target;

        if (!(target instanceof Element)) return;

        const checkbox = target.closest("[data-todo]");

        if (!checkbox) return;

        const id = Number(checkbox.dataset.todo);

        if (checkbox.checked) {

            if (!completedTodos.includes(id)) {
                completedTodos.push(id);
            }

        } else {

            completedTodos = completedTodos.filter(item => item !== id);

        }

        saveStorage("felicia_completed", completedTodos);

        renderTodos();

        updateDashboard();

    });

}


/* ==========================================
   22. KEYBOARD SHORTCUT
========================================== */

function initializeKeyboard() {

    document.addEventListener("keydown", event => {

        const searchInput = document.getElementById("globalSearch");

        if (
            (event.ctrlKey || event.metaKey) &&
            event.key.toLowerCase() === "k"
        ) {

            event.preventDefault();

            if (searchInput) {
                searchInput.focus();
            }

        }

        if (event.key === "Escape") {

            if (searchInput) {
                searchInput.value = "";
                searchInput.blur();
            }

            renderJobs();

        }

    });

}


/* ==========================================
   23. FEEDBACK FORM
========================================== */

function initializeFeedback() {

    const feedbackForm = document.getElementById("feedbackForm");

    if (!feedbackForm) {
        console.warn("Form kritik dan saran tidak ditemukan.");
        return;
    }

    feedbackForm.addEventListener("submit", event => {

        event.preventDefault();

        const name = document.getElementById("feedbackName")?.value.trim() || "";

        const type = document.getElementById("feedbackType")?.value || "";

        const message = document.getElementById("feedbackMessage")?.value.trim() || "";

        if (!name || !type || !message) {
            alert("Mohon lengkapi seluruh formulir.");
            return;
        }

        const feedback = {
            name,
            type,
            message,
            date: new Date().toISOString()
        };

        const previous = getStorage("felicia_feedback", []);

        previous.push(feedback);

        saveStorage("felicia_feedback", previous);

        const notice = document.getElementById("feedbackNotice");

        if (notice) {
            notice.textContent =
                "Terima kasih! Masukan berhasil disimpan pada browser ini.";
        }

        feedbackForm.reset();

    });

}


/* ==========================================
   24. ICON RENDERING
========================================== */

function updateIcons() {

    if (window.lucide && typeof window.lucide.createIcons === "function") {
        window.lucide.createIcons();
    }

}


/* ==========================================
   25. INITIALIZATION
========================================== */

function initializeWorkspace() {

    console.log("Felicia Ayunadya Workspace dimulai.");

    updateDate();

    initializeNavigation();

    initializeFolders();

    initializeCategoryFilter();

    initializeSearch();

    initializeClickEvents();

    initializeTodoEvents();

    initializeKeyboard();

    initializeFeedback();

    updateDashboard();

    renderJobs();

    renderStarred();

    renderRecent();

    const initialPage = window.location.hash.replace("#", "");

    if (pageTitles[initialPage]) {
        openPage(initialPage);
    } else {
        openPage("beranda");
    }

    updateIcons();

    console.log("Workspace berhasil dimuat.");

}


/* ==========================================
   26. START APPLICATION
========================================== */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeWorkspace,
        { once: true }
    );

} else {

    initializeWorkspace();

}
