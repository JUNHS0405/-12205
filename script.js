// ===== 手機版導覽列 =====
const menuButton = document.querySelector(".menu-button");
const siteNav = document.querySelector(".site-nav");
const siteHeader = document.querySelector(".site-header");

// 統一控制手機選單狀態，並同步更新無障礙屬性。
function setMenuState(isOpen) {
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "關閉導覽選單" : "開啟導覽選單");
  siteNav.classList.toggle("open", isOpen);
  document.body.classList.toggle("menu-open", isOpen);
}

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  setMenuState(!isOpen);
});

// 按下 Esc 可以關閉選單。
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenuState(false);
});

// 切換成桌機版時，清除手機選單的開啟狀態。
window.addEventListener("resize", () => {
  if (window.innerWidth >= 900) setMenuState(false);
});

// ===== 頁面平滑捲動 =====
document.querySelectorAll(".js-scroll").forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href");
    const target = document.querySelector(targetId);

    if (!target) return;

    event.preventDefault();
    setMenuState(false);

    const headerHeight = siteHeader.offsetHeight;
    const targetTop = target.getBoundingClientRect().top + window.scrollY - headerHeight;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    window.scrollTo({
      top: targetId === "#top" ? 0 : targetTop,
      behavior: reduceMotion ? "auto" : "smooth"
    });
  });
});

// 頁面捲動後，替固定導覽列增加層次。
function updateHeaderStyle() {
  siteHeader.classList.toggle("scrolled", window.scrollY > 20);
}

window.addEventListener("scroll", updateHeaderStyle, { passive: true });
updateHeaderStyle();

// ===== FAQ 展開與收合 =====
const faqButtons = document.querySelectorAll(".faq-question");

faqButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const currentItem = button.closest(".faq-item");
    const wasOpen = button.getAttribute("aria-expanded") === "true";

    // 每次先關閉所有題目，讓手機畫面保持簡潔。
    faqButtons.forEach((otherButton) => {
      otherButton.setAttribute("aria-expanded", "false");
      otherButton.closest(".faq-item").classList.remove("open");
    });

    // 原本未開啟時，再展開目前題目。
    if (!wasOpen) {
      button.setAttribute("aria-expanded", "true");
      currentItem.classList.add("open");
    }
  });
});

// ===== 預約表單欄位 =====
const bookingForm = document.getElementById("booking-form");
const clearFormButton = document.getElementById("clear-form");
const formMessage = document.getElementById("form-message");
const summarySection = document.getElementById("summary-section");

const fields = {
  name: document.getElementById("customer-name"),
  phone: document.getElementById("phone"),
  lineId: document.getElementById("line-id"),
  date: document.getElementById("booking-date"),
  time: document.getElementById("booking-time"),
  service: document.getElementById("service-type"),
  budget: document.getElementById("budget"),
  notes: document.getElementById("notes")
};

const errorElements = {
  name: document.getElementById("name-error"),
  phone: document.getElementById("phone-error"),
  date: document.getElementById("date-error"),
  time: document.getElementById("time-error"),
  service: document.getElementById("service-error"),
  removal: document.getElementById("removal-error")
};

const summaryElements = {
  name: document.getElementById("summary-name"),
  phone: document.getElementById("summary-phone"),
  lineId: document.getElementById("summary-line"),
  date: document.getElementById("summary-date"),
  time: document.getElementById("summary-time"),
  service: document.getElementById("summary-service"),
  removal: document.getElementById("summary-removal"),
  budget: document.getElementById("summary-budget"),
  notes: document.getElementById("summary-notes")
};

// 以使用者所在時區建立 YYYY-MM-DD，避免 UTC 時差造成日期錯誤。
function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// 日期選擇器不允許選擇今天以前的日期。
fields.date.min = getLocalDateString();

// 在指定欄位下方顯示錯誤，並加上紅色外框。
function setFieldError(key, message) {
  errorElements[key].textContent = message;

  if (key === "removal") {
    document.querySelector(".radio-field").classList.add("invalid");
    return;
  }

  fields[key].classList.add("invalid");
  fields[key].setAttribute("aria-invalid", "true");
}

// 清除單一欄位的錯誤狀態。
function clearFieldError(key) {
  errorElements[key].textContent = "";

  if (key === "removal") {
    document.querySelector(".radio-field").classList.remove("invalid");
    return;
  }

  fields[key].classList.remove("invalid");
  fields[key].removeAttribute("aria-invalid");
}

// 清除全部錯誤與表單頂端訊息。
function clearAllErrors() {
  Object.keys(errorElements).forEach(clearFieldError);
  formMessage.textContent = "";
  formMessage.className = "form-message";
}

// 驗證必填欄位、電話長度與預約日期。
function validateForm() {
  clearAllErrors();
  let isValid = true;
  let firstInvalidElement = null;

  if (fields.name.value.trim() === "") {
    setFieldError("name", "請輸入姓名。");
    firstInvalidElement ||= fields.name;
    isValid = false;
  }

  const phoneValue = fields.phone.value.trim();
  const phoneDigits = phoneValue.replace(/\D/g, "");

  if (phoneValue === "") {
    setFieldError("phone", "請輸入電話號碼。");
    firstInvalidElement ||= fields.phone;
    isValid = false;
  } else if (phoneDigits.length < 8) {
    setFieldError("phone", "電話號碼至少需要 8 碼。");
    firstInvalidElement ||= fields.phone;
    isValid = false;
  }

  if (fields.date.value === "") {
    setFieldError("date", "請選擇預約日期。");
    firstInvalidElement ||= fields.date;
    isValid = false;
  } else if (fields.date.value < getLocalDateString()) {
    setFieldError("date", "預約日期不能早於今天。");
    firstInvalidElement ||= fields.date;
    isValid = false;
  }

  if (fields.time.value === "") {
    setFieldError("time", "請選擇預約時間。");
    firstInvalidElement ||= fields.time;
    isValid = false;
  }

  if (fields.service.value === "") {
    setFieldError("service", "請選擇服務項目。");
    firstInvalidElement ||= fields.service;
    isValid = false;
  }

  const removalOption = bookingForm.querySelector('input[name="removal"]:checked');
  if (!removalOption) {
    setFieldError("removal", "請選擇是否需要卸甲。");
    firstInvalidElement ||= bookingForm.querySelector('input[name="removal"]');
    isValid = false;
  }

  if (!isValid) {
    formMessage.textContent = "請確認標示的欄位後再送出預約。";
    formMessage.className = "form-message error";
    firstInvalidElement.focus();
  }

  return isValid;
}

// 將日期格式化成較容易閱讀的繁體中文格式。
function formatBookingDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  return new Intl.DateTimeFormat("zh-TW", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short"
  }).format(date);
}

// 驗證成功後，把表單內容安全地放進摘要卡片。
function updateSummary() {
  const removalOption = bookingForm.querySelector('input[name="removal"]:checked');

  // 使用 textContent 而不是 innerHTML，避免使用者輸入被當成 HTML 執行。
  summaryElements.name.textContent = fields.name.value.trim();
  summaryElements.phone.textContent = fields.phone.value.trim();
  summaryElements.lineId.textContent = fields.lineId.value.trim() || "未提供";
  summaryElements.date.textContent = formatBookingDate(fields.date.value);
  summaryElements.time.textContent = fields.time.value;
  summaryElements.service.textContent = fields.service.value;
  summaryElements.removal.textContent = removalOption.value;
  summaryElements.budget.textContent = fields.budget.value;
  summaryElements.notes.textContent = fields.notes.value.trim() || "無";

  summarySection.hidden = false;
  formMessage.textContent = "預約摘要已建立，請在下方確認資料。";
  formMessage.className = "form-message success";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  summarySection.scrollIntoView({
    behavior: reduceMotion ? "auto" : "smooth",
    block: "start"
  });
}

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (validateForm()) updateSummary();
});

// 使用者開始修改欄位時，立即移除該欄位的錯誤狀態。
fields.name.addEventListener("input", () => clearFieldError("name"));
fields.phone.addEventListener("input", () => clearFieldError("phone"));
fields.date.addEventListener("change", () => clearFieldError("date"));
fields.time.addEventListener("change", () => clearFieldError("time"));
fields.service.addEventListener("change", () => clearFieldError("service"));

bookingForm.querySelectorAll('input[name="removal"]').forEach((radio) => {
  radio.addEventListener("change", () => clearFieldError("removal"));
});

// 清除表單、錯誤訊息與已產生的預約摘要。
clearFormButton.addEventListener("click", () => {
  bookingForm.reset();
  clearAllErrors();
  summarySection.hidden = true;
  fields.date.min = getLocalDateString();

  Object.values(summaryElements).forEach((element) => {
    element.textContent = "—";
  });

  fields.name.focus();
});
