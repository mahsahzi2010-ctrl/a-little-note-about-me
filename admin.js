const SUPABASE_URL = "https://jvrebhxcbbqfvmkktuqt.supabase.co";
const SUPABASE_KEY = "sb_publishable_2DZkjUjq81zUaOFikRpGOA_-Pxzynqo";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const loginSection = document.getElementById("loginSection");
const notesSection = document.getElementById("notesSection");
const loginForm = document.getElementById("loginForm");
const adminStatus = document.getElementById("adminStatus");
const notesList = document.getElementById("notesList");
const notesCount = document.getElementById("notesCount");

function showMessage(message, type = "") {
  adminStatus.textContent = message;
  adminStatus.className = "status " + type;
}

function setAdminView(isLoggedIn) {
  loginSection.hidden = isLoggedIn;
  notesSection.hidden = !isLoggedIn;
}

async function loadNotes() {
  notesList.replaceChildren();
  notesCount.textContent = "در حال دریافت یادداشت‌ها...";

  const { data, error } = await db
    .from("notes")
    .select("id, message, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    notesCount.textContent = "";
    showMessage("دریافت یادداشت‌ها با مشکل مواجه شد.", "error");
    return;
  }

  notesCount.textContent =
    "تعداد یادداشت‌های ثبت‌شده: " +
    new Intl.NumberFormat("fa-IR").format(data.length);

  if (data.length === 0) {
    const empty = document.createElement("p");
    empty.className = "hint";
    empty.textContent = "هنوز هیچ یادداشتی دریافت نکردی ♡";
    notesList.appendChild(empty);
    return;
  }

  data.forEach((item) => {
    const card = document.createElement("article");
    card.className = "note-item";

    const message = document.createElement("p");
    message.className = "note-message";
    message.textContent = item.message;

    const date = document.createElement("small");
    date.className = "note-date";
    date.textContent = new Date(item.created_at).toLocaleString("fa-IR");

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.type = "button";
    deleteButton.textContent = "حذف یادداشت";

    deleteButton.addEventListener("click", async () => {
      const confirmed = confirm("از حذف این یادداشت مطمئنی؟");
      if (!confirmed) return;

      deleteButton.disabled = true;

      const { error: deleteError } = await db
        .from("notes")
        .delete()
        .eq("id", item.id);

      if (deleteError) {
        showMessage("حذف یادداشت انجام نشد.", "error");
        deleteButton.disabled = false;
        return;
      }

      card.remove();

      const remaining = notesList.querySelectorAll(".note-item").length;
      notesCount.textContent =
        "تعداد یادداشت‌های ثبت‌شده: " +
        new Intl.NumberFormat("fa-IR").format(remaining);

      if (remaining === 0) {
        const empty = document.createElement("p");
        empty.className = "hint";
        empty.textContent = "هنوز هیچ یادداشتی دریافت نکردی ♡";
        notesList.appendChild(empty);
      }

      showMessage("یادداشت حذف شد.", "success");
    });

    card.append(message, date, deleteButton);
    notesList.appendChild(card);
  });
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const loginBtn = document.getElementById("loginBtn");
  loginBtn.disabled = true;
  showMessage("در حال بررسی اطلاعات...");

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  const { error } = await db.auth.signInWithPassword({
    email,
    password
  });

  loginBtn.disabled = false;

  if (error) {
    showMessage("ایمیل یا رمز عبور صحیح نیست.", "error");
    return;
  }

  showMessage("خوش اومدی ♡", "success");
  setAdminView(true);
  await loadNotes();
});

document.getElementById("logoutBtn").addEventListener("click", async () => {
  const { error } = await db.auth.signOut();

  if (error) {
    showMessage("خروج انجام نشد. دوباره تلاش کن.", "error");
    return;
  }

  setAdminView(false);
  loginForm.reset();
  showMessage("از حساب خارج شدی.", "success");
});

async function startAdmin() {
  const { data, error } = await db.auth.getSession();

  if (error) {
    showMessage("بررسی حساب با مشکل مواجه شد.", "error");
    return;
  }

  const isLoggedIn = Boolean(data.session);

  setAdminView(isLoggedIn);

  if (isLoggedIn) {
    await loadNotes();
  }
}

startAdmin();
