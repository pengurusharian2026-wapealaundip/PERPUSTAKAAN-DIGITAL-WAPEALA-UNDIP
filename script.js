
// ==========================================
// KONEKSI SUPABASE - PERPUSTAKAAN WAPEALA
// ==========================================

const SUPABASE_URL = "https://mhtmtzhcoyonmadqcduf.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_SspQeCUSL19FBnfBjxY_6w_k_DWDFBT";

// Elemen website
const loginDialog = document.getElementById("loginDialog");
const openLogin = document.getElementById("openLogin");
const visitorForm = document.getElementById("visitorForm");
const toast = document.getElementById("toast");
const searchInput = document.getElementById("searchInput");
const bookCards = [...document.querySelectorAll(".book-card")];
const emptyState = document.getElementById("emptyState");

let activeCategory = "Semua";

document.getElementById("year").textContent =
  new Date().getFullYear();

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 4000);
}

// Tampilkan halaman masuk setiap kali website dibuka
loginDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
});

loginDialog.showModal();

// Membuka formulir pengunjung
openLogin.addEventListener("click", () => {
  loginDialog.showModal();
});

// ==========================================
// MENYIMPAN DATA PENGUNJUNG KE SUPABASE
// ==========================================

visitorForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(visitorForm);

  const name = String(formData.get("visitorName") || "").trim();
  const institution = String(formData.get("institution") || "").trim();

  if (!name || !institution) {
    showToast("Mohon lengkapi nama dan asal institusi.");
    return;
  }

  if (
    SUPABASE_URL.includes("TEMPELKAN_") ||
    SUPABASE_PUBLISHABLE_KEY.includes("TEMPELKAN_")
  ) {
    showToast("Konfigurasi database belum diisi.");
    return;
  }

  const submitButton = visitorForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.textContent = "Menyimpan...";

  try {
    const response = await fetch(
      `${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/visitor_logs`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": SUPABASE_PUBLISHABLE_KEY,
          "Authorization": `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
          "Prefer": "return=minimal"
        },
        body: JSON.stringify({
          visitor_name: name,
          institution: institution
        })
      }
    );

    if (!response.ok) {
      const errorDetail = await response.text();
      console.error("Supabase error:", errorDetail);
      showToast("Data belum berhasil disimpan. Silakan coba lagi.");
      return;
    }

    // Buka akses perpustakaan setelah data berhasil disimpan
document.body.classList.add("access-granted");

loginDialog.close();

visitorForm.reset();

showToast(`Selamat datang, ${name}. Silakan menjelajahi perpustakaan.`);

  } catch (error) {
    console.error("Connection error:", error);
    showToast("Koneksi bermasalah. Periksa internet dan coba lagi.");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Lanjutkan";
  }
});

// ==========================================
// PENCARIAN DAN FILTER KOLEKSI
// ==========================================

function filterBooks() {
  const term = searchInput.value.trim().toLowerCase();
  let visible = 0;

  bookCards.forEach(card => {
    const matchesCategory =
      activeCategory === "Semua" ||
      card.dataset.category === activeCategory;

    const matchesSearch =
      !term ||
      (card.dataset.search + " " + card.textContent)
        .toLowerCase()
        .includes(term);

    const show = matchesCategory && matchesSearch;
    card.hidden = !show;

    if (show) visible++;
  });

  emptyState.hidden = visible !== 0;
}

document.querySelectorAll(".filter-chip").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter-chip")
      .forEach(item => item.classList.remove("active"));

    button.classList.add("active");
    activeCategory = button.dataset.filter;
    filterBooks();
  });
});

document.querySelectorAll(".category-card").forEach(button => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;

    document.querySelectorAll(".filter-chip").forEach(item => {
      item.classList.toggle(
        "active",
        item.dataset.filter === activeCategory
      );
    });

    document.getElementById("koleksi")
      .scrollIntoView({ behavior: "smooth" });

    filterBooks();
  });
});

document.getElementById("searchButton")
  .addEventListener("click", filterBooks);

searchInput.addEventListener("input", filterBooks);

searchInput.addEventListener("keydown", event => {
  if (event.key === "Enter") filterBooks();
});

// ==========================================
// NAVIGASI MOBILE
// ==========================================

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

mainNav.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
  });
});
