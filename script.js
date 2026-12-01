const SUPABASE_URL = "https://jvrebhxcbbqfvmkktuqt.supabase.co";
const SUPABASE_KEY = "sb_publishable_2DZkjUjq81zUaOFikRpGOA_-Pxzynqo";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const form = document.getElementById("noteForm");
const note = document.getElementById("note");
const count = document.getElementById("count");
const button = document.getElementById("sendBtn");
const status = document.getElementById("status");

function showStatus(message, type) {
  status.textContent = message;
  status.className = "status " + type;
}

const persianNumbers = new Intl.NumberFormat("fa-IR");

note.addEventListener("input", () => {
  count.textContent = persianNumbers.format(note.value.length);
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const message = note.value.trim();

  if (document.getElementById("website").value) {
    return;
  }

  if (!message) {
    showStatus("اول یه یادداشت کوچولو بنویس ♡", "error");
    return;
  }

  button.disabled = true;
  button.textContent = "در حال ثبت یادداشت...";

  try {
    const { error } = await db
      .from("notes")
      .insert([{ message }]);

    if (error) {
      throw error;
    }

    showStatus(
      "یادداشتت با موفقیت ثبت شد. ممنون ازت ♡",
      "success"
    );

    note.value = "";
    count.textContent = "۰";

    button.textContent = "ثبت شد 𐙚";

  } catch (error) {
    console.error(error);

    showStatus(
      "ثبت یادداشت انجام نشد. لطفاً دوباره تلاش کن.",
      "error"
    );

    button.textContent = "ثبت یادداشت من ♡";

  } finally {
    button.disabled = false;
  }
});

