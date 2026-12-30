"use strict";

/* =========================================
   DATA PEKERJAAN
========================================= */

const files = [
  {
    name: "H. Dira.xlsx",
    folder: "Project",
    type: "excel",
    description: "Dokumen pekerjaan magang"
  },
  {
    name: "H. Iwan Ziyad (1).xlsx",
    folder: "Project",
    type: "excel",
    description: "Dokumen pekerjaan magang"
  },
  {
    name: "ST. 01 (L 8165 UO) Februari 2026.xlsx",
    folder: "Project",
    type: "excel",
    description: "Dokumen pekerjaan magang"
  },
  {
    name: "TS 33 Maret s.d Agustus 2026.xlsx",
    folder: "Project",
    type: "excel",
    description: "Dokumen pekerjaan magang"
  },
  {
    name: "TS 43 Agustus 2026.xlsx",
    folder: "Project",
    type: "excel",
    description: "Dokumen pekerjaan magang"
  },
  {
    name: "TS. 23 (DT 9418 DB) Februari 2026.xlsx",
    folder: "Project",
    type: "excel",
    description: "Dokumen pekerjaan magang"
  }
];


/* =========================================
   KONFIGURASI
========================================= */

const EMAIL_PENERIMA = "ayunadyafelicia@gmail.com";

const FEEDBACK_ENDPOINT =
  `https://formsubmit.co/ajax/${EMAIL_PENERIMA}`;

const STORAGE_KEYS = {
  recent: "felicia_recent_files",
  favorites: "felicia_favorite_files"
};

let recentFiles = readStorage(STORAGE_KEYS.recent, []);
let favoriteFiles = readStorage(STORAGE_KEYS.favorites, []);

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];


/* =========================================
   PENYIMPANAN BROWSER
========================================= */

function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));

    return Array.isArray(value) ? value : fallback;

  } catch {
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


function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}


/* =========================================
   TANGGAL
========================================= */

function updateDate() {
  const element = $("#current-date");

  if (!element) return;

  const formatted = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date());

  element.textContent = formatted.toUpperCase();
}


/* =========================================
   NAVIGASI HALAMAN
========================================= */

function showPage(pageName) {
  $$(".page-section").forEach(section => {
    section.classList.toggle(
      "active",
      section.id === `page-${pageName}`
    );
  });

  $$(".nav-item[data-page]").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === pageName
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

  const title = $("#page-title");

  if (title) {
    title.textContent = titles[pageName] || "Workspace";
  }

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}


/* =========================================
   KARTU FILE
========================================= */

function getFileIcon(file) {
  const icon = file.type === "excel"
    ? "fa-file-excel"
    : file.type === "pdf"
      ? "fa-file-pdf"
      : "fa-file";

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
          title="Tandai berbintang"
          aria-label="Tandai ${escapeHTML(file.name)}">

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

        <button
          class="file-open"
          data-open="${escapeHTML(file.name)}">

          Buka
          <i class="fa-solid fa-arrow-up-right-from-square"></i>

        </button>

      </div>

    </article>
  `;
}


/* =========================================
   DATA KOSONG
========================================= */

function showEmptyState(
  container,
  message = "Data belum tersedia"
) {
  if (!container) return;

  container.innerHTML = `
    <div class="empty-inline">

      <i class="fa-regular fa-folder-open"></i>

      <strong>${escapeHTML(message)}</strong>

      <p>Belum ada data yang dapat ditampilkan saat ini.</p>

    </div>
  `;
}


/* =========================================
   MENAMPILKAN FILE
========================================= */

function renderFiles(containerId, data) {
  const container = document.getElementById(containerId);

  if (!container) return;

  if (!data.length) {
    return showEmptyState(
      container,
      "Data belum tersedia"
    );
  }

  container.innerHTML = data.map(createFileCard).join("");
}


function renderAll() {
  const filter = $("#folder-filter")?.value || "Semua";

  const filteredFiles = filter === "Semua"
    ? files
    : files.filter(file => file.folder === filter);

  renderFiles("archive-files", filteredFiles);

  renderFiles(
    "recent-files",
    recentFiles
      .map(name => files.find(file => file.name === name))
      .filter(Boolean)
  );

  renderFiles(
    "favorite-files",
    favoriteFiles
      .map(name => files.find(file => file.name === name))
      .filter(Boolean)
  );
}


/* =========================================
   MEMBUKA FILE EXCEL
========================================= */

function openFile(fileName) {
  const file = files.find(item => item.name === fileName);

  if (!file) return;

  recentFiles = [
    fileName,
    ...recentFiles.filter(name => name !== fileName)
  ].slice(0, 10);

  saveStorage(STORAGE_KEYS.recent, recentFiles);

  renderAll();

  const filePath = `./${encodeURIComponent(file.name)}`;

  window.open(
    filePath,
    "_blank",
    "noopener,noreferrer"
  );
}


/* =========================================
   FAVORIT
========================================= */

function toggleFavorite(fileName) {
  if (favoriteFiles.includes(fileName)) {
    favoriteFiles = favoriteFiles.filter(
      name => name !== fileName
    );

  } else {
    favoriteFiles.push(fileName);
  }

  saveStorage(STORAGE_KEYS.favorites, favoriteFiles);

  renderAll();
}


/* =========================================
   FOLDER PEKERJAAN
========================================= */

function openFolder(folderName) {
  const title = $("#folder-page-title");

  if (title) {
    title.textContent = folderName;
  }

  const folderFiles = files.filter(
    file => file.folder === folderName
  );

  renderFiles("folder-files", folderFiles);

  $$(".folder-link").forEach(button => {
    button.classList.toggle(
      "selected",
      button.dataset.folder === folderName
    );
  });

  showPage("folder");
}


/* =========================================
   EVENT NAVIGASI DAN FILE
========================================= */

document.addEventListener("click", event => {

  const pageButton = event.target.closest("[data-page]");

  if (pageButton) {
    showPage(pageButton.dataset.page);
  }


  const folderButton = event.target.closest("[data-folder]");

  if (folderButton) {
    openFolder(folderButton.dataset.folder);
  }


  const openButton = event.target.closest("[data-open]");

  if (openButton) {
    openFile(openButton.dataset.open);
  }


  const favoriteButton = event.target.closest("[data-favorite]");

  if (favoriteButton) {
    toggleFavorite(favoriteButton.dataset.favorite);
  }

});


/* =========================================
   FILTER PEKERJAAN
========================================= */

$("#folder-filter")?.addEventListener("change", event => {
  const selected = event.target.value;

  const filteredFiles = selected === "Semua"
    ? files
    : files.filter(file => file.folder === selected);

  renderFiles("archive-files", filteredFiles);

  const description = $("#archive-description");

  if (description) {
    description.textContent = selected === "Semua"
      ? "Dokumentasi pekerjaan"
      : `Folder: ${selected}`;
  }
});


/* =========================================
   PENCARIAN
========================================= */

$("#global-search")?.addEventListener("input", event => {
  const keyword = event.target.value.toLowerCase().trim();

  if (!keyword) {
    renderAll();
    showPage("beranda");
    return;
  }

  const results = files.filter(file => {
    const searchableText = `
      ${file.name}
      ${file.folder}
      ${file.description}
    `.toLowerCase();

    return searchableText.includes(keyword);
  });

  showPage("pekerjaan");

  if ($("#page-title")) {
    $("#page-title").textContent = "Hasil pencarian";
  }

  if ($("#archive-description")) {
    $("#archive-description").textContent =
      `${results.length} hasil ditemukan`;
  }

  renderFiles("archive-files", results);
});


/* =========================================
   SHORTCUT KEYBOARD
========================================= */

document.addEventListener("keydown", event => {

  if (
    (event.ctrlKey || event.metaKey) &&
    event.key.toLowerCase() === "k"
  ) {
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


/* =========================================
   KRITIK DAN SARAN
   PENGIRIMAN MELALUI FORMSUBMIT
========================================= */

$("#feedback-form")?.addEventListener(
  "submit",
  async event => {

    event.preventDefault();

    const form = event.currentTarget;

    if (!form.reportValidity()) return;

    const button = $("#submit-feedback");
    const status = $("#feedback-status");

    const originalButton = button.innerHTML;

    button.disabled = true;

    button.innerHTML = `
      <i class="fa-solid fa-spinner fa-spin"></i>
      Mengirim...
    `;

    if (status) {
      status.textContent = "";
    }

    try {

      const data = new FormData(form);

      data.append(
        "_subject",
        "Kritik dan Saran - Felicia Ayunadya Workspace"
      );

      data.append("_template", "table");
      data.append("_captcha", "false");

      const response = await fetch(
        FEEDBACK_ENDPOINT,
        {
          method: "POST",
          headers: {
            "Accept": "application/json"
          },
          body: data
        }
      );

      const result = await response.json().catch(() => ({}));

      const success =
        response.ok &&
        String(result.success).toLowerCase() === "true";

      if (!success) {
        throw new Error(
          result.message ||
          "Pengiriman gagal. Pastikan email penerima sudah diaktivasi FormSubmit."
        );
      }

      $("#feedback-form-container").hidden = true;

      $("#success-message").classList.add("show");

      form.reset();

      window.setTimeout(() => {

        $("#success-message").classList.remove("show");

        $("#feedback-form-container").hidden = false;

      }, 5000);

    } catch (error) {

      console.error("Feedback error:", error);

      if (status) {
        status.textContent =
          `Pesan belum terkirim: ${error.message}. Coba lagi setelah memeriksa koneksi dan aktivasi FormSubmit.`;
      } else {
        alert(`Pesan belum terkirim: ${error.message}`);
      }

    } finally {

      button.disabled = false;

      button.innerHTML = originalButton;

    }

  }
);


/* =========================================
   INISIALISASI
========================================= */

document.addEventListener("DOMContentLoaded", () => {

  updateDate();

  renderAll();

  showPage("beranda");

});
