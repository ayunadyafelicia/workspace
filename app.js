document.addEventListener("DOMContentLoaded", () => {
    const OWNER_EMAIL = "ayunadyafelicia@gmail.com";

    // Semua file Excel yang tersedia di repository GitHub.
    const files = [
        {
            name: "H. Dira.xlsx",
            folder: "Laporan Magang"
        },
        {
            name: "H. Iwan Ziyad (1).xlsx",
            folder: "Laporan Magang"
        },
        {
            name: "ST. 01 (L 8165 UO) Februari 2026.xlsx",
            folder: "Laporan Magang"
        },
        {
            name: "TS 33 Maret s.d Agustus 2026.xlsx",
            folder: "Laporan Magang"
        },
        {
            name: "TS 43 Agustus 2026.xlsx",
            folder: "Laporan Magang"
        },
        {
            name: "TS. 23 (DT 9418 DB) Februari 2026.xlsx",
            folder: "Laporan Magang"
        }
    ];

    const pageTitles = {
        beranda: "Beranda",
        pekerjaan: "Pekerjaan",
        todo: "To-do List",
        terakhir: "Terakhir Dibuka",
        berbintang: "Berbintang",
        folder: "Folder Pekerjaan",
        kritik: "Kritik dan Saran"
    };

    let currentFolder = "Project";
    let recentFiles = [];
    let favoriteFiles = [];

    const pageTitle = document.getElementById("page-title");
    const folderFilter = document.getElementById("folder-filter");
    const searchInput = document.getElementById("global-search");

    // Membuat alamat file Excel dari repository GitHub.
    function getFileUrl(fileName) {
        return "https://raw.githubusercontent.com/ayunadyafelicia/workspace/main/" +
            encodeURIComponent(fileName);
    }

    // Menampilkan pesan ketika halaman atau folder belum memiliki data.
    function showEmpty(container, message = "Data belum tersedia.") {
        if (!container) return;

        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <i class="fa-regular fa-folder-open"></i>
                </div>
                <h3>Belum ada data</h3>
                <p>${message}</p>
            </div>
        `;
    }

    // Membuka halaman.
    function showPage(pageName) {
        document.querySelectorAll(".page-section").forEach(section => {
            section.classList.remove("active");
        });

        const target = document.getElementById(`page-${pageName}`);

        if (target) {
            target.classList.add("active");
        }

        document.querySelectorAll(".nav-item").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.page === pageName
            );
        });

        document.querySelectorAll(".folder-link").forEach(button => {
            button.classList.toggle(
                "active",
                pageName === "folder" &&
                button.dataset.folder === currentFolder
            );
        });

        if (pageTitle) {
            pageTitle.textContent = pageTitles[pageName] || pageName;
        }

        if (pageName === "pekerjaan") {
            renderArchive();
        }

        if (pageName === "terakhir") {
            renderRecent();
        }

        if (pageName === "berbintang") {
            renderFavorites();
        }

        if (pageName === "folder") {
            renderFolder();
        }

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    // Membuat kartu file.
    function createFileCard(file) {
        const isFavorite = favoriteFiles.includes(file.name);

        return `
            <article class="file-card">
                <div class="file-card-top">
                    <div class="file-icon">
                        <i class="fa-solid fa-file-excel"></i>
                    </div>

                    <button
                        class="favorite-button ${isFavorite ? "selected" : ""}"
                        data-favorite="${encodeURIComponent(file.name)}"
                        title="${isFavorite ? "Hapus dari berbintang" : "Tambahkan ke berbintang"}"
                        aria-label="Tandai file">
                        <i class="${isFavorite ? "fa-solid" : "fa-regular"} fa-star"></i>
                    </button>
                </div>

                <h3>${file.name}</h3>

                <span class="file-category">Dokumen pekerjaan</span>

                <div class="file-card-bottom">
                    <span>Microsoft Excel</span>

                    <a
                        class="open-file-button"
                        href="${getFileUrl(file.name)}"
                        target="_blank"
                        rel="noopener noreferrer"
                        data-open="${encodeURIComponent(file.name)}">
                        Buka <i class="fa-solid fa-arrow-up-right-from-square"></i>
                    </a>
                </div>
            </article>
        `;
    }

    // Menampilkan seluruh file di halaman Pekerjaan.
    function renderArchive() {
        const container = document.getElementById("archive-files");
        if (!container) return;

        const selectedFolder = folderFilter
            ? folderFilter.value
            : "Semua";

        const filteredFiles = files.filter(file => {
            return selectedFolder === "Semua" ||
                file.folder === selectedFolder;
        });

        if (filteredFiles.length === 0) {
            showEmpty(container);
            return;
        }

        container.innerHTML = filteredFiles
            .map(createFileCard)
            .join("");
    }

    // Menampilkan folder.
    function renderFolder() {
        const container = document.getElementById("folder-files");
        const title = document.getElementById("folder-page-title");

        if (title) {
            title.textContent = currentFolder;
        }

        if (!container) return;

        const folderFiles = files.filter(file => {
            return file.folder === currentFolder;
        });

        if (folderFiles.length === 0) {
            showEmpty(
                container,
                "Belum terdapat dokumen di folder ini."
            );
            return;
        }

        container.innerHTML = folderFiles
            .map(createFileCard)
            .join("");
    }

    // Menampilkan riwayat file yang dibuka.
    function renderRecent() {
        const container = document.getElementById("recent-files");
        if (!container) return;

        const recent = recentFiles
            .map(name => files.find(file => file.name === name))
            .filter(Boolean);

        if (recent.length === 0) {
            showEmpty(
                container,
                "Dokumen yang dibuka akan ditampilkan di bagian ini."
            );
            return;
        }

        container.innerHTML = recent.map(createFileCard).join("");
    }

    // Menampilkan file berbintang.
    function renderFavorites() {
        const container = document.getElementById("favorite-files");
        if (!container) return;

        const favorites = favoriteFiles
            .map(name => files.find(file => file.name === name))
            .filter(Boolean);

        if (favorites.length === 0) {
            showEmpty(
                container,
                "Belum ada dokumen yang ditandai sebagai berbintang."
            );
            return;
        }

        container.innerHTML = favorites.map(createFileCard).join("");
    }

    // Mencatat file yang dibuka.
    function recordRecent(fileName) {
        recentFiles = [
            fileName,
            ...recentFiles.filter(name => name !== fileName)
        ];

        renderRecent();
    }

    // Navigasi menu utama.
    document.querySelectorAll(".nav-item[data-page]").forEach(button => {
        button.addEventListener("click", () => {
            showPage(button.dataset.page);
        });
    });

    // Navigasi folder.
    document.querySelectorAll(".folder-link").forEach(button => {
        button.addEventListener("click", () => {
            currentFolder = button.dataset.folder;
            showPage("folder");
        });
    });

    // Filter folder pada halaman pekerjaan.
    if (folderFilter) {
        folderFilter.addEventListener("change", renderArchive);
    }

    // Aksi tombol berbintang dan pencatatan file.
    document.addEventListener("click", event => {
        const favoriteButton = event.target.closest("[data-favorite]");

        if (favoriteButton) {
            const fileName = decodeURIComponent(
                favoriteButton.dataset.favorite
            );

            if (favoriteFiles.includes(fileName)) {
                favoriteFiles = favoriteFiles.filter(
                    name => name !== fileName
                );
            } else {
                favoriteFiles.push(fileName);
            }

            renderArchive();
            renderFolder();
            renderFavorites();
            renderRecent();
        }

        const openLink = event.target.closest("[data-open]");

        if (openLink) {
            const fileName = decodeURIComponent(openLink.dataset.open);
            recordRecent(fileName);
        }
    });

    // Pencarian file dan folder.
    if (searchInput) {
        searchInput.addEventListener("input", () => {
            const keyword = searchInput.value.trim().toLowerCase();

            if (!keyword) {
                renderArchive();
                return;
            }

            const results = files.filter(file =>
                file.name.toLowerCase().includes(keyword)
            );

            const container = document.getElementById("archive-files");

            showPage("pekerjaan");

            if (container) {
                if (results.length === 0) {
                    showEmpty(container, "Tidak ditemukan dokumen yang sesuai.");
                } else {
                    container.innerHTML = results.map(createFileCard).join("");
                }
            }
        });

        document.addEventListener("keydown", event => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                searchInput.focus();
            }

            if (event.key === "Escape") {
                searchInput.blur();
            }
        });
    }

    // Form kritik dan saran.
    const feedbackForm = document.getElementById("feedback-form");
    const formContainer = document.getElementById("feedback-form-container");
    const successMessage = document.getElementById("success-message");
    const submitButton = document.getElementById("submit-feedback");

    let successTimer = null;

    if (feedbackForm) {
        feedbackForm.addEventListener("submit", async event => {
            event.preventDefault();

            if (!feedbackForm.reportValidity()) return;

            const originalButton = submitButton.innerHTML;

            submitButton.disabled = true;
            submitButton.innerHTML = `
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
                formData.append("_captcha", "false");

                const response = await fetch(
                    `https://formsubmit.co/ajax/${OWNER_EMAIL}`,
                    {
                        method: "POST",
                        headers: {
                            "Accept": "application/json"
                        },
                        body: formData
                    }
                );

                const result = await response.json();

                if (!response.ok || result.success === false) {
                    throw new Error(
                        result.message || "Pesan gagal dikirim."
                    );
                }

                feedbackForm.reset();
                formContainer.style.display = "none";
                successMessage.classList.add("show");

                clearTimeout(successTimer);

                successTimer = setTimeout(() => {
                    successMessage.classList.remove("show");
                    formContainer.style.display = "block";

                    submitButton.disabled = false;
                    submitButton.innerHTML = originalButton;
                }, 5000);

            } catch (error) {
                console.error("Gagal mengirim pesan:", error);

                alert(
                    "Pesan belum berhasil dikirim. Periksa koneksi internet dan coba kembali."
                );

                submitButton.disabled = false;
                submitButton.innerHTML = originalButton;
            }
        });
    }

    // Tanggal pada halaman beranda.
    const dateElement = document.getElementById("current-date");

    if (dateElement) {
        const today = new Date();

        dateElement.textContent = today.toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }).toUpperCase();
    }

    // Halaman awal.
    renderArchive();
    renderRecent();
    renderFavorites();
    showPage("beranda");
});
