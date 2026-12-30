
/* ==========================================
   FELICIA AYUNADYA — WORKSPACE
   COMPLETE JAVASCRIPT
========================================== */


/* ==========================================
   1. DATA PEKERJAAN
========================================== */

const jobs = [
    // Contoh:
    // {
    //     id: 1,
    //     name: "Peta Administrasi",
    //     category: "Data dan Analisis",
    //     description: "Pembuatan peta administrasi.",
    //     date: "30 Desember 2026",
    //     type: "pdf",
    //     path: "files/peta-administrasi.pdf"
    // }
];


/* ==========================================
   2. DATA TO-DO LIST
========================================== */

const todos = [
    // {
    //     id: 1,
    //     title: "Menyusun laporan magang",
    //     description: "Menyelesaikan laporan kegiatan.",
    //     completed: false
    // }
];


/* ==========================================
   3. LOCAL STORAGE
========================================== */

function getStorage(key, fallback) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : fallback;
    } catch (error) {
        console.error(error);
        return fallback;
    }
}

function saveStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error("Gagal menyimpan:", error);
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
   5. HELPER
========================================== */

function getElement(id) {
    return document.getElementById(id);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function updateIcons() {
    // Website menggunakan Font Awesome.
    // Tidak membutuhkan Lucide.
}


/* ==========================================
   6. DATE
========================================== */

function updateDate() {

    const element = getElement("currentDate");

    if (!element) return;

    element.textContent = new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    }).toUpperCase();

}


/* ==========================================
   7. NAVIGATION
========================================== */

function openPage(pageId) {

    const target = getElement(pageId);

    if (!target) {
        console.warn("Halaman tidak ditemukan:", pageId);
        return;
    }

    document.querySelectorAll(".page-section").forEach(page => {
        page.classList.remove("active");
    });

    target.classList.add("active");

    document.querySelectorAll(".nav-item").forEach(link => {
        link.classList.remove("active");
    });

    const activeLink = document.querySelector(
        `.nav-item[data-page="${pageId}"]`
    );

    if (activeLink) {
        activeLink.classList.add("active");
    }

    const title = getElement("pageTitle");

    if (title) {
        title.textContent = pageTitles[pageId] || "Workspace";
    }

    if (location.hash !== "#" + pageId) {
        history.replaceState(null, "", "#" + pageId);
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    switch (pageId) {
        case "beranda":
            renderJobs();
            break;

        case "arsip":
            renderJobs();
            break;

        case "berbintang":
            renderStarred();
            break;

        case "terakhir":
            renderRecent();
            break;

        case "todo":
            renderTodos();
            break;
    }

}


/* ==========================================
   8. FILE ICON
========================================== */

function getFileIcon(type) {

    const icons = {
        pdf: "fa-file-pdf",
        doc: "fa-file-word",
        docx: "fa-file-word",
        xls: "fa-file-excel",
        xlsx: "fa-file-excel",
        csv: "fa-file-csv",
        jpg: "fa-file-image",
        jpeg: "fa-file-image",
        png: "fa-file-image",
        ppt: "fa-file-powerpoint",
        pptx: "fa-file-powerpoint",
        zip: "fa-file-zipper"
    };

    return icons[String(type || "").toLowerCase()] || "fa-file";

}


/* ==========================================
   9. FILE CARD
========================================== */

function createFileCard(job) {

    const isStarred = starredJobs.includes(job.id);

    const card = document.createElement("article");

    card.className = "file-card";

    card.innerHTML = `
        <div class="file-card-top">

            <div class="file-icon ${escapeHTML(job.type || "")}">
                <i class="fa-solid ${getFileIcon(job.type)}"></i>
            </div>

            <div class="file-actions">

                <button
                    type="button"
                    class="star-button ${isStarred ? "selected" : ""}"
                    data-star="${job.id}"
                    aria-label="Tandai berbintang"
                    title="Tandai berbintang"
                >
                    <i class="${isStarred ? "fa-solid" : "fa-regular"} fa-star"></i>
                </button>

            </div>

        </div>

        <h3>${escapeHTML(job.name)}</h3>

        <p>${escapeHTML(job.description || "Dokumentasi pekerjaan")}</p>

        <div class="file-card-bottom">

            <span>${escapeHTML(job.date || "")}</span>

            <button
                type="button"
                class="file-open"
                data-open="${job.id}"
            >
                Buka pekerjaan <i class="fa-solid fa-arrow-right"></i>
            </button>

        </div>
    `;

    return card;

}


/* ==========================================
   10. RENDER JOBS
========================================== */

function renderJobs() {

    const filter = getElement("categoryFilter");
    const searchInput = getElement("globalSearch");

    const category = filter?.value || "Semua folder";

    const search = (searchInput?.value || "")
        .trim()
        .toLowerCase();

    const filtered = jobs.filter(job => {

        const matchCategory =
            category === "Semua folder" ||
            job.category === category;

        const matchSearch =
            !search ||
            String(job.name).toLowerCase().includes(search) ||
            String(job.category).toLowerCase().includes(search) ||
            String(job.description || "").toLowerCase().includes(search);

        return matchCategory && matchSearch;

    });

    const archiveGrid = getElement("fileGrid");
    const homeGrid = getElement("homeFileGrid");

    [archiveGrid, homeGrid].forEach(grid => {

        if (!grid) return;

        grid.innerHTML = "";

        filtered.forEach(job => {
            grid.appendChild(createFileCard(job));
        });

    });

    const empty = getElement("archiveEmpty");

    if (empty) {
        empty.classList.toggle("show", filtered.length === 0);
    }

    const count = getElement("archiveCount");

    if (count) {
        count.textContent = `${filtered.length} pekerjaan`;
    }

    updateIcons();

}


/* ==========================================
   11. OPEN JOB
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
   12. STARRED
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

    const grid = getElement("starGrid");
    const empty = getElement("starEmpty");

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

}


/* ==========================================
   13. RECENT
========================================== */

function renderRecent() {

    const grid = getElement("recentGrid");
    const empty = getElement("recentEmpty");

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

}


/* ==========================================
   14. TODO LIST
========================================== */

function renderTodos() {

    const list = getElement("todoList");
    const empty = getElement("todoEmpty");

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
        const element = getElement(id);
        if (element) element.textContent = value;
    });

}


/* ==========================================
   15. DASHBOARD
========================================== */

function updateDashboard() {

    const total = jobs.length;

    ["totalJobs", "jobCount"].forEach(id => {
        const element = getElement(id);
        if (element) element.textContent = total;
    });

    const categories = {
        "Administrasi": "countAdministrasi",
        "Laporan Magang": "countLaporan",
        "Data dan Analisis": "countAnalisis"
    };

    Object.entries(categories).forEach(([category, id]) => {

        const element = getElement(id);

        if (element) {
            element.textContent = jobs.filter(
                job => job.category === category
            ).length;
        }

    });

    renderTodos();

}


/* ==========================================
   16. SEARCH
========================================== */

function initializeSearch() {

    const input = getElement("globalSearch");

    if (!input) return;

    input.addEventListener("input", () => {

        if (!getElement("arsip")?.classList.contains("active")) {
            openPage("arsip");
        }

        renderJobs();

    });

}


/* ==========================================
   17. NAVIGATION EVENTS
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
   18. FOLDER NAVIGATION
========================================== */

function initializeFolders() {

    document.querySelectorAll(".folder-link").forEach(link => {

        link.addEventListener("click", event => {

            event.preventDefault();

            const filter = getElement("categoryFilter");

            if (filter) {
                filter.value = link.dataset.category;
            }

            openPage("arsip");

        });

    });

}


/* ==========================================
   19. CATEGORY FILTER
========================================== */

function initializeCategoryFilter() {

    const filter = getElement("categoryFilter");

    if (!filter) return;

    filter.addEventListener("change", renderJobs);

}


/* ==========================================
   20. CLICK EVENTS
========================================== */

function initializeClickEvents() {

    document.addEventListener("click", event => {

        if (!(event.target instanceof Element)) return;

        const star = event.target.closest("[data-star]");

        if (star) {
            toggleStar(Number(star.dataset.star));
            return;
        }

        const open = event.target.closest("[data-open]");

        if (open) {
            openJob(Number(open.dataset.open));
        }

    });

}


/* ==========================================
   21. TODO EVENTS
========================================== */

function initializeTodoEvents() {

    document.addEventListener("change", event => {

        if (!(event.target instanceof Element)) return;

        const checkbox = event.target.closest("[data-todo]");

        if (!checkbox) return;

        const id = Number(checkbox.dataset.todo);

        if (checkbox.checked) {

            if (!completedTodos.includes(id)) {
                completedTodos.push(id);
            }

        } else {

            completedTodos = completedTodos.filter(
                item => item !== id
            );

        }

        saveStorage("felicia_completed", completedTodos);

        renderTodos();
        updateDashboard();

    });

}


/* ==========================================
   22. KEYBOARD
========================================== */

function initializeKeyboard() {

    document.addEventListener("keydown", event => {

        const search = getElement("globalSearch");

        if (
            (event.ctrlKey || event.metaKey) &&
            event.key.toLowerCase() === "k"
        ) {

            event.preventDefault();

            search?.focus();

        }

        if (event.key === "Escape" && search) {

            search.value = "";
            search.blur();

            renderJobs();

        }

    });

}


/* ==========================================
   23. FEEDBACK
========================================== */

function initializeFeedback() {

    const form = getElement("feedbackForm");

    if (!form) return;

    form.addEventListener("submit", event => {

        event.preventDefault();

        const name = getElement("feedbackName")?.value.trim() || "";
        const type = getElement("feedbackType")?.value || "";
        const message = getElement("feedbackMessage")?.value.trim() || "";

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

        const notice = getElement("feedbackNotice");

        if (notice) {
            notice.textContent =
                "Terima kasih! Masukan berhasil disimpan pada browser ini.";
        }

        form.reset();

    });

}


/* ==========================================
   24. INITIALIZATION
========================================== */

function initializeWorkspace() {

    console.log("Workspace dimulai.");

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

    const initialPage = location.hash.replace("#", "");

    openPage(pageTitles[initialPage] ? initialPage : "beranda");

    console.log("Workspace berhasil dimuat.");

}


if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeWorkspace,
        { once: true }
    );

} else {

    initializeWorkspace();

}

/* ==========================================
   FELICIA AYUNADYA — WORKSPACE
   COMPLETE JAVASCRIPT
========================================== */


/* ==========================================
   1. DATA PEKERJAAN
========================================== */

const jobs = [
    // Contoh:
    // {
    //     id: 1,
    //     name: "Peta Administrasi",
    //     category: "Data dan Analisis",
    //     description: "Pembuatan peta administrasi.",
    //     date: "30 Desember 2026",
    //     type: "pdf",
    //     path: "files/peta-administrasi.pdf"
    // }
];


/* ==========================================
   2. DATA TO-DO LIST
========================================== */

const todos = [
    // {
    //     id: 1,
    //     title: "Menyusun laporan magang",
    //     description: "Menyelesaikan laporan kegiatan.",
    //     completed: false
    // }
];


/* ==========================================
   3. LOCAL STORAGE
========================================== */

function getStorage(key, fallback) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : fallback;
    } catch (error) {
        console.error(error);
        return fallback;
    }
}

function saveStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error("Gagal menyimpan:", error);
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
   5. HELPER
========================================== */

function getElement(id) {
    return document.getElementById(id);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function updateIcons() {
    // Website menggunakan Font Awesome.
    // Tidak membutuhkan Lucide.
}


/* ==========================================
   6. DATE
========================================== */

function updateDate() {

    const element = getElement("currentDate");

    if (!element) return;

    element.textContent = new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    }).toUpperCase();

}


/* ==========================================
   7. NAVIGATION
========================================== */

function openPage(pageId) {

    const target = getElement(pageId);

    if (!target) {
        console.warn("Halaman tidak ditemukan:", pageId);
        return;
    }

    document.querySelectorAll(".page-section").forEach(page => {
        page.classList.remove("active");
    });

    target.classList.add("active");

    document.querySelectorAll(".nav-item").forEach(link => {
        link.classList.remove("active");
    });

    const activeLink = document.querySelector(
        `.nav-item[data-page="${pageId}"]`
    );

    if (activeLink) {
        activeLink.classList.add("active");
    }

    const title = getElement("pageTitle");

    if (title) {
        title.textContent = pageTitles[pageId] || "Workspace";
    }

    if (location.hash !== "#" + pageId) {
        history.replaceState(null, "", "#" + pageId);
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    switch (pageId) {
        case "beranda":
            renderJobs();
            break;

        case "arsip":
            renderJobs();
            break;

        case "berbintang":
            renderStarred();
            break;

        case "terakhir":
            renderRecent();
            break;

        case "todo":
            renderTodos();
            break;
    }

}


/* ==========================================
   8. FILE ICON
========================================== */

function getFileIcon(type) {

    const icons = {
        pdf: "fa-file-pdf",
        doc: "fa-file-word",
        docx: "fa-file-word",
        xls: "fa-file-excel",
        xlsx: "fa-file-excel",
        csv: "fa-file-csv",
        jpg: "fa-file-image",
        jpeg: "fa-file-image",
        png: "fa-file-image",
        ppt: "fa-file-powerpoint",
        pptx: "fa-file-powerpoint",
        zip: "fa-file-zipper"
    };

    return icons[String(type || "").toLowerCase()] || "fa-file";

}


/* ==========================================
   9. FILE CARD
========================================== */

function createFileCard(job) {

    const isStarred = starredJobs.includes(job.id);

    const card = document.createElement("article");

    card.className = "file-card";

    card.innerHTML = `
        <div class="file-card-top">

            <div class="file-icon ${escapeHTML(job.type || "")}">
                <i class="fa-solid ${getFileIcon(job.type)}"></i>
            </div>

            <div class="file-actions">

                <button
                    type="button"
                    class="star-button ${isStarred ? "selected" : ""}"
                    data-star="${job.id}"
                    aria-label="Tandai berbintang"
                    title="Tandai berbintang"
                >
                    <i class="${isStarred ? "fa-solid" : "fa-regular"} fa-star"></i>
                </button>

            </div>

        </div>

        <h3>${escapeHTML(job.name)}</h3>

        <p>${escapeHTML(job.description || "Dokumentasi pekerjaan")}</p>

        <div class="file-card-bottom">

            <span>${escapeHTML(job.date || "")}</span>

            <button
                type="button"
                class="file-open"
                data-open="${job.id}"
            >
                Buka pekerjaan <i class="fa-solid fa-arrow-right"></i>
            </button>

        </div>
    `;

    return card;

}


/* ==========================================
   10. RENDER JOBS
========================================== */

function renderJobs() {

    const filter = getElement("categoryFilter");
    const searchInput = getElement("globalSearch");

    const category = filter?.value || "Semua folder";

    const search = (searchInput?.value || "")
        .trim()
        .toLowerCase();

    const filtered = jobs.filter(job => {

        const matchCategory =
            category === "Semua folder" ||
            job.category === category;

        const matchSearch =
            !search ||
            String(job.name).toLowerCase().includes(search) ||
            String(job.category).toLowerCase().includes(search) ||
            String(job.description || "").toLowerCase().includes(search);

        return matchCategory && matchSearch;

    });

    const archiveGrid = getElement("fileGrid");
    const homeGrid = getElement("homeFileGrid");

    [archiveGrid, homeGrid].forEach(grid => {

        if (!grid) return;

        grid.innerHTML = "";

        filtered.forEach(job => {
            grid.appendChild(createFileCard(job));
        });

    });

    const empty = getElement("archiveEmpty");

    if (empty) {
        empty.classList.toggle("show", filtered.length === 0);
    }

    const count = getElement("archiveCount");

    if (count) {
        count.textContent = `${filtered.length} pekerjaan`;
    }

    updateIcons();

}


/* ==========================================
   11. OPEN JOB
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
   12. STARRED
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

    const grid = getElement("starGrid");
    const empty = getElement("starEmpty");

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

}


/* ==========================================
   13. RECENT
========================================== */

function renderRecent() {

    const grid = getElement("recentGrid");
    const empty = getElement("recentEmpty");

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

}


/* ==========================================
   14. TODO LIST
========================================== */

function renderTodos() {

    const list = getElement("todoList");
    const empty = getElement("todoEmpty");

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
        const element = getElement(id);
        if (element) element.textContent = value;
    });

}


/* ==========================================
   15. DASHBOARD
========================================== */

function updateDashboard() {

    const total = jobs.length;

    ["totalJobs", "jobCount"].forEach(id => {
        const element = getElement(id);
        if (element) element.textContent = total;
    });

    const categories = {
        "Administrasi": "countAdministrasi",
        "Laporan Magang": "countLaporan",
        "Data dan Analisis": "countAnalisis"
    };

    Object.entries(categories).forEach(([category, id]) => {

        const element = getElement(id);

        if (element) {
            element.textContent = jobs.filter(
                job => job.category === category
            ).length;
        }

    });

    renderTodos();

}


/* ==========================================
   16. SEARCH
========================================== */

function initializeSearch() {

    const input = getElement("globalSearch");

    if (!input) return;

    input.addEventListener("input", () => {

        if (!getElement("arsip")?.classList.contains("active")) {
            openPage("arsip");
        }

        renderJobs();

    });

}


/* ==========================================
   17. NAVIGATION EVENTS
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
   18. FOLDER NAVIGATION
========================================== */

function initializeFolders() {

    document.querySelectorAll(".folder-link").forEach(link => {

        link.addEventListener("click", event => {

            event.preventDefault();

            const filter = getElement("categoryFilter");

            if (filter) {
                filter.value = link.dataset.category;
            }

            openPage("arsip");

        });

    });

}


/* ==========================================
   19. CATEGORY FILTER
========================================== */

function initializeCategoryFilter() {

    const filter = getElement("categoryFilter");

    if (!filter) return;

    filter.addEventListener("change", renderJobs);

}


/* ==========================================
   20. CLICK EVENTS
========================================== */

function initializeClickEvents() {

    document.addEventListener("click", event => {

        if (!(event.target instanceof Element)) return;

        const star = event.target.closest("[data-star]");

        if (star) {
            toggleStar(Number(star.dataset.star));
            return;
        }

        const open = event.target.closest("[data-open]");

        if (open) {
            openJob(Number(open.dataset.open));
        }

    });

}


/* ==========================================
   21. TODO EVENTS
========================================== */

function initializeTodoEvents() {

    document.addEventListener("change", event => {

        if (!(event.target instanceof Element)) return;

        const checkbox = event.target.closest("[data-todo]");

        if (!checkbox) return;

        const id = Number(checkbox.dataset.todo);

        if (checkbox.checked) {

            if (!completedTodos.includes(id)) {
                completedTodos.push(id);
            }

        } else {

            completedTodos = completedTodos.filter(
                item => item !== id
            );

        }

        saveStorage("felicia_completed", completedTodos);

        renderTodos();
        updateDashboard();

    });

}


/* ==========================================
   22. KEYBOARD
========================================== */

function initializeKeyboard() {

    document.addEventListener("keydown", event => {

        const search = getElement("globalSearch");

        if (
            (event.ctrlKey || event.metaKey) &&
            event.key.toLowerCase() === "k"
        ) {

            event.preventDefault();

            search?.focus();

        }

        if (event.key === "Escape" && search) {

            search.value = "";
            search.blur();

            renderJobs();

        }

    });

}


/* ==========================================
   23. FEEDBACK
========================================== */

function initializeFeedback() {

    const form = getElement("feedbackForm");

    if (!form) return;

    form.addEventListener("submit", event => {

        event.preventDefault();

        const name = getElement("feedbackName")?.value.trim() || "";
        const type = getElement("feedbackType")?.value || "";
        const message = getElement("feedbackMessage")?.value.trim() || "";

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

        const notice = getElement("feedbackNotice");

        if (notice) {
            notice.textContent =
                "Terima kasih! Masukan berhasil disimpan pada browser ini.";
        }

        form.reset();

    });

}


/* ==========================================
   24. INITIALIZATION
========================================== */

function initializeWorkspace() {

    console.log("Workspace dimulai.");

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

    const initialPage = location.hash.replace("#", "");

    openPage(pageTitles[initialPage] ? initialPage : "beranda");

    console.log("Workspace berhasil dimuat.");

}


if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeWorkspace,
        { once: true }
    );

} else {

    initializeWorkspace();

}
