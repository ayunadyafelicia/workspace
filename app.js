
/* ==========================================
   FELICIA AYUNADYA - WORKSPACE
   ========================================== */

/*
  DAFTAR PEKERJAAN

  Masukkan dokumentasi pekerjaan yang sudah
  kamu tambahkan sendiri ke repository GitHub.

  Contoh format:

  {
      id: 1,
      name: "Peta Administrasi",
      category: "Data dan Analisis",
      description: "Pembuatan peta administrasi.",
      date: "30 Desember 2026",
      type: "pdf",
      path: "files/peta-administrasi.pdf"
  }

  Tidak ada fitur upload atau tambah file di website.
*/

const jobs = [
    // Masukkan daftar pekerjaan di sini.
];


/* ==========================================
   DATA TO-DO LIST
   ========================================== */

const todos = [
    // Contoh format:
    // {
    //     id: 1,
    //     title: "Menyusun laporan kegiatan magang",
    //     description: "Menyelesaikan dokumentasi laporan.",
    //     completed: false
    // }
];


/* ==========================================
   LOCAL STORAGE
   ========================================== */

function getStorage(key, fallback) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : fallback;
    } catch (error) {
        return fallback;
    }
}

function saveStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

let starredJobs = getStorage("felicia_starred", []);
let recentJobs = getStorage("felicia_recent", []);
let completedTodos = getStorage("felicia_completed", []);


/* ==========================================
   NAVIGATION
   ========================================== */

const pageTitles = {
    beranda: "Beranda",
    arsip: "Pekerjaan",
    todo: "To-do List",
    terakhir: "Terakhir Dibuka",
    berbintang: "Berbintang",
    kritik: "Kritik dan Saran"
};

function openPage(pageId) {

    const target = document.getElementById(pageId);

    if (!target) return;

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

    title.textContent = pageTitles[pageId] || "Workspace";

    window.location.hash = pageId;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    if (pageId === "arsip") renderJobs();
    if (pageId === "berbintang") renderStarred();
    if (pageId === "terakhir") renderRecent();
    if (pageId === "todo") renderTodos();

}

document.querySelectorAll("[data-page]").forEach(link => {

    link.addEventListener("click", event => {

        event.preventDefault();

        const page = link.dataset.page;

        openPage(page);

    });

});


/* ==========================================
   SIDEBAR FOLDER
   ========================================== */

document.querySelectorAll(".folder-link").forEach(link => {

    link.addEventListener("click", event => {

        event.preventDefault();

        const category = link.dataset.category;

        document.getElementById("categoryFilter").value = category;

        openPage("arsip");

        renderJobs();

    });

});


/* ==========================================
   CURRENT DATE
   ========================================== */

function updateDate() {

    const date = new Date();

    const formatted = date.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    document.getElementById("currentDate").textContent =
        formatted.toUpperCase();

}

updateDate();


/* ==========================================
   FILE ICON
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

    return icons[type?.toLowerCase()] || icons.default;

}


/* ==========================================
   FILE CARD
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
   BASIC HTML ESCAPE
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
   RENDER JOBS
   ========================================== */

function renderJobs() {

    const grid = document.getElementById("fileGrid");

    const empty = document.getElementById("archiveEmpty");

    const filter = document.getElementById("categoryFilter").value;

    const search = document.getElementById("globalSearch")
        .value.trim().toLowerCase();

    grid.innerHTML = "";

    const filtered = jobs.filter(job => {

        const matchCategory =
            filter === "Semua folder" || job.category === filter;

        const matchSearch =
            !search ||
            job.name.toLowerCase().includes(search) ||
            job.category.toLowerCase().includes(search) ||
            (job.description || "").toLowerCase().includes(search);

        return matchCategory && matchSearch;

    });

    filtered.forEach(job => {
        grid.appendChild(createFileCard(job));
    });

    empty.classList.toggle("show", filtered.length === 0);

    document.getElementById("archiveCount").textContent =
        `${filtered.length} pekerjaan`;

    updateIcons();

}

document.getElementById("categoryFilter")
    .addEventListener("change", renderJobs);


/* ==========================================
   OPEN FILE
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
   STARRED JOBS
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

    grid.innerHTML = "";

    const starred = jobs.filter(job =>
        starredJobs.includes(job.id)
    );

    starred.forEach(job => {
        grid.appendChild(createFileCard(job));
    });

    empty.classList.toggle("show", starred.length === 0);

    updateIcons();

}


/* ==========================================
   RECENT JOBS
   ========================================== */

function renderRecent() {

    const grid = document.getElementById("recentGrid");

    const empty = document.getElementById("recentEmpty");

    grid.innerHTML = "";

    const recent = recentJobs
        .map(id => jobs.find(job => job.id === id))
        .filter(Boolean);

    recent.forEach(job => {
        grid.appendChild(createFileCard(job));
    });

    empty.classList.toggle("show", recent.length === 0);

    updateIcons();

}


/* ==========================================
   TODO LIST
   ========================================== */

function renderTodos() {

    const list = document.getElementById("todoList");

    const empty = document.getElementById("todoEmpty");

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

    empty.classList.toggle("show", todos.length === 0);

    document.getElementById("todoTotal").textContent = todos.length;

    document.getElementById("todoDone").textContent = done;

    document.getElementById("todoRemaining").textContent =
        todos.length - done;

    document.getElementById("completedTasks").textContent = done;

    document.getElementById("todoCount").textContent =
        todos.length - done;

}


/* ==========================================
   DASHBOARD STATISTICS
   ========================================== */

function updateDashboard() {

    document.getElementById("totalJobs").textContent = jobs.length;

    document.getElementById("jobCount").textContent = jobs.length;

    const categories = {
        "Administrasi": "countAdministrasi",
        "Laporan Magang": "countLaporan",
        "Data dan Analisis": "countAnalisis"
    };

    Object.entries(categories).forEach(([category, elementId]) => {

        const count = jobs.filter(job =>
            job.category === category
        ).length;

        document.getElementById(elementId).textContent = count;

    });

    renderTodos();

}


/* ==========================================
   GLOBAL SEARCH
   ========================================== */

const searchInput = document.getElementById("globalSearch");

searchInput.addEventListener("input", () => {

    const currentPage = document.querySelector(".page.active");

    if (!currentPage) return;

    if (currentPage.id !== "arsip") {
        openPage("arsip");
    }

    renderJobs();

});

document.addEventListener("keydown", event => {

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {

        event.preventDefault();

        searchInput.focus();

    }

    if (event.key === "Escape") {

        searchInput.value = "";

        renderJobs();

        searchInput.blur();

    }

});


/* ==========================================
   CLICK EVENTS
   ========================================== */

document.addEventListener("click", event => {

    const starButton = event.target.closest("[data-star]");

    if (starButton) {

        const id = Number(starButton.dataset.star);

        toggleStar(id);

        return;

    }

    const openButton = event.target.closest("[data-open]");

    if (openButton) {

        const id = Number(openButton.dataset.open);

        openJob(id);

        return;

    }

});


/* ==========================================
   TODO CHECKBOX EVENTS
   ========================================== */

document.addEventListener("change", event => {

    const checkbox = event.target.closest("[data-todo]");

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


/* ==========================================
   FEEDBACK FORM
   ========================================== */

document.getElementById("feedbackForm")
    .addEventListener("submit", event => {

        event.preventDefault();

        const name = document.getElementById("feedbackName").value.trim();

        const type = document.getElementById("feedbackType").value;

        const message = document.getElementById("feedbackMessage").value.trim();

        if (!name || !type || !message) return;

        /*
          Formulir ini menyimpan masukan pada browser pengunjung.
          Untuk menerima masukan dari perangkat lain,
          diperlukan layanan backend atau database.
        */

        const feedback = {
            name,
            type,
            message,
            date: new Date().toISOString()
        };

        const previous = getStorage("felicia_feedback", []);

        previous.push(feedback);

        saveStorage("felicia_feedback", previous);

        document.getElementById("feedbackNotice").textContent =
            "Terima kasih! Masukan berhasil disimpan pada browser ini.";

        event.target.reset();

    });


/* ==========================================
   ICON RENDERING
   ========================================== */

function updateIcons() {

    if (window.lucide) {
        lucide.createIcons();
    }

}


/* ==========================================
   INITIALIZATION
   ========================================== */

function initializeWorkspace() {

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

}

initializeWorkspace();
