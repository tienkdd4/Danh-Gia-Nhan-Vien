/* === [BẮT ĐẦU KHỐI 1/40: CẤU HÌNH PHIÊN BẢN, LINK WEB APP & DANH SÁCH LEADER] === */
const APP_UI_VERSION = "v4.5-Win11";
const GAS_PROTO = "https:" + "//";
const GAS_DOMAIN = "script." + "google." + "com";
const GAS_PATH = "/macros/s/AKfycbymVrXEd3fUU8To-70niLERDg3Djgyy9BJbvTaPJvtxuXEnPAgE1yz5Jhhj1E_CCqkl/exec";
const HARDCODED_GAS_URL = GAS_PROTO + GAS_DOMAIN + GAS_PATH;

const LINE_LEADERS_MAP = {
  "Stitching": ["Mr.Duyen", "Mrs.Dieu"],
  "Taping": ["Mr.Duyen", "Mrs.Dieu"],
  "W/H + ITCU": ["Mr.Duy", "Mrs.Phuong"],
  "Taping HOD": ["Mr.Dong", "Mrs.Sang", "Mrs.Hanh"],
  "Soldering+ Punching": ["Mrs.Chau", "Mrs.Hieu"],
  "EOL": ["Mrs.Xuan", "Mrs.Hang"],
  "SBR +Lumbar": ["Mr.Dinh", "Mrs.Quy"]
};

const ALL_LINE_LEADERS = [
  "Mr.Duyen", "Mrs.Dieu", "Mr.Duy", "Mrs.Phuong", "Mr.Dong", "Mrs.Sang",
  "Mrs.Hanh", "Mrs.Chau", "Mrs.Hieu", "Mrs.Xuan", "Mrs.Hang", "Mr.Dinh",
  "Mrs.Quy", "Mr.Tien", "Mr.Chuong", "Mr.Dy", "Mrs.Hien"
];

const DEFAULT_AREAS = ["EOL", "SBR +Lumbar", "Soldering+ Punching", "Stitching", "Taping", "Taping HOD", "W/H + ITCU"];
/* === [KẾT THÚC KHỐI 1/40] === */
/* === [BẮT ĐẦU KHỐI 2/40: 12 HẠNG MỤC ĐÁNH GIÁ & PHÂN HẠNG BELL CURVE A-E] === */
const DEFAULT_CRITERIA = [
  { id: "C1", en: "Work Quality / Output", vi: "Chất lượng công việc / sản phẩm", max: 20 },
  { id: "C2", en: "Productivity / Work Efficiency", vi: "Năng suất / hiệu quả thực hiện công việc", max: 20 },
  { id: "C3", en: "Multitasking / Adaptability", vi: "Đa công đoạn / Thích nghi với thay đổi", max: 20 },
  { id: "C4", en: "Improvement Suggestions", vi: "Đề xuất cải tiến", max: 5 },
  { id: "C5", en: "Compliance with Regulations", vi: "Tuân thủ quy định", max: 10 },
  { id: "C6", en: "5S / Workplace Safety", vi: "5S / An toàn lao động", max: 5 },
  { id: "C7", en: "Attendance", vi: "Chuyên cần", max: 10 },
  { id: "C8", en: "Integrity", vi: "Chính trực", max: 2 },
  { id: "C9", en: "Respect for Colleagues & Supervisors", vi: "Tôn trọng đồng nghiệp, cấp trên", max: 2 },
  { id: "C10", en: "Proactiveness", vi: "Chủ động", max: 2 },
  { id: "C11", en: "Work Spirit / Responsibility", vi: "Tinh thần làm việc / trách nhiệm", max: 2 },
  { id: "C12", en: "Teamwork / Collaboration", vi: "Hợp tác với đồng nghiệp", max: 2 }
];

const BELL_CURVE_CONFIG = [
  { grade: "A", def: "Excellent", scoreLabel: "≥ 80", targetPct: 5, color: "#10b981" },
  { grade: "B", def: "Commendable", scoreLabel: "70–79.5", targetPct: 15, color: "#3b82f6" },
  { grade: "C", def: "Meet Standard/ Competent", scoreLabel: "60–69.5", targetPct: 60, color: "#8b5cf6" },
  { grade: "D", def: "Fair/ Nearly Competent", scoreLabel: "50–59.5", targetPct: 15, color: "#f59e0b" },
  { grade: "E", def: "Need Improvement/ Marginal", scoreLabel: "< 50", targetPct: 5, color: "#f43f5e" }
];
/* === [KẾT THÚC KHỐI 2/40] === */
/* === [BẮT ĐẦU KHỐI 3/40: BIẾN LƯU TRỮ DỮ LIỆU & BIẾN BIỂU ĐỒ TOÀN CỤC] === */
var employees = JSON.parse(localStorage.getItem('EMP_LIST')) || new Array(0);
var criteriaList = JSON.parse(localStorage.getItem('CRIT_LIST')) || DEFAULT_CRITERIA;
if (!criteriaList || criteriaList.length === 0) criteriaList = DEFAULT_CRITERIA;
var evaluations = JSON.parse(localStorage.getItem('EVAL_LIST')) || new Array(0);
var meritLogs = JSON.parse(localStorage.getItem('MERIT_LOGS')) || new Array(0);
var feedbackLogs = JSON.parse(localStorage.getItem('FEEDBACK_LOGS')) || new Array(0);
var transferLogs = JSON.parse(localStorage.getItem('TRANSFER_LOGS')) || new Array(0);
var pipPlans = JSON.parse(localStorage.getItem('PIP_PLANS')) || new Array(0);
var auditLogs = JSON.parse(localStorage.getItem('AUDIT_LOGS')) || new Array(0);
var gasUrl = HARDCODED_GAS_URL;
localStorage.setItem('GAS_WEBAPP_URL', HARDCODED_GAS_URL);

var levelPctRules = JSON.parse(localStorage.getItem('LEVEL_PCT_RULES')) || {
  lightMin: 5, lightMax: 25, medMin: 30, medMax: 60, heavyMin: 65, heavyMax: 100,
  goodMin: 10, goodMax: 40, greatMin: 45, greatMax: 100
};

var adminPass = localStorage.getItem('ADMIN_PASS') || "admin123";
var leaderPass = localStorage.getItem('LEADER_PASS') || "leader123";
var currentRole = localStorage.getItem('ROLE_MODE') || "ADMIN";
var isAdminUnlocked = false, isLeaderUnlocked = false, editingLogId = null;
var selectedDetailEmpIds = new Array(0), parsedExcelEmployees = new Array(0), pendingRemoteVersion = "";
var currentModalEmpIdx = -1, roadmapChartInst = null;
var barChartInst = null, donutChartInst = null, weakChartInst = null, bellChartInst = null;
var detailRadarInst = null, detailGradeBarInst = null, meritTrendInst = null, meritDonutInst = null;
/* === [KẾT THÚC KHỐI 3/40] === */
/* === [BẮT ĐẦU KHỐI 4/40: NẠP THƯ VIỆN BIỂU ĐỒ & EXCEL TỪ CDN] === */
function ensureExternalLibsLoaded(callback) {
  const proto = "https:" + "//";
  const host = "cdnjs." + "cloudflare." + "com";
  if (typeof XLSX === 'undefined') {
    const sx = document.createElement('script');
    sx.src = proto + host + "/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
    document.head.appendChild(sx);
  }
  if (typeof Chart !== 'undefined') {
    if (callback) callback();
    return;
  }
  const s = document.createElement('script');
  s.src = proto + host + "/ajax/libs/Chart.js/4.4.1/chart.umd.min.js";
  s.onload = function() { if (callback) callback(); };
  document.head.appendChild(s);
}
/* === [KẾT THÚC KHỐI 4/40] === */
/* === [BẮT ĐẦU KHỐI 5/40: NHẬN DIỆN THIẾT BỊ & GỬI DỮ LIỆU LÊN SHEET] === */
function getClientDeviceMeta() {
  let devId = localStorage.getItem('CLIENT_DEVICE_ID');
  if (!devId) {
    devId = 'DEV-' + Math.random().toString(36).substring(2, 7).toUpperCase();
    localStorage.setItem('CLIENT_DEVICE_ID', devId);
  }
  const ua = navigator.userAgent || '';
  let os = 'Khác', browser = 'Browser';
  if (/iPhone|iPad/i.test(ua)) os = 'iOS';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Mac OS/i.test(ua)) os = 'macOS';

  if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/Chrome/i.test(ua)) browser = 'Chrome';
  else if (/Safari/i.test(ua)) browser = 'Safari';
  else if (/Firefox/i.test(ua)) browser = 'Firefox';

  const roleTxt = isAdminUnlocked ? 'Admin' : (isLeaderUnlocked ? 'Leader' : currentRole);
  return {
    deviceId: devId,
    deviceInfo: os + ' / ' + browser + ' (' + window.screen.width + 'x' + window.screen.height + ')',
    actorRole: roleTxt
  };
}

async function sendActionToSheet(payloadObj) {
  const targetUrl = HARDCODED_GAS_URL || gasUrl;
  if (!targetUrl) return { status: "local_only" };
  const enriched = Object.assign({}, payloadObj, { auditMeta: getClientDeviceMeta() });
  try {
    const encoded = encodeURIComponent(JSON.stringify(enriched));
    if (encoded.length < 1800) {
      const resGet = await fetch(targetUrl + "?payload=" + encoded, { method: "GET", redirect: "follow" });
      return JSON.parse(await resGet.text());
    } else {
      const resPost = await fetch(targetUrl, { method: "POST", redirect: "follow", body: JSON.stringify(enriched) });
      return JSON.parse(await resPost.text());
    }
  } catch (err) {
    return { status: "error", message: err.message };
  }
}
/* === [KẾT THÚC KHỐI 5/40] === */
/* === [BẮT ĐẦU KHỐI 6/40: HÀM CHUẨN HÓA CHỮ, SỐ, NGÀY THÁNG & THEME] === */
function escHtml(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formatNum(n) {
  const num = Number(n) || 0;
  return Number.isInteger(num) ? String(num) : String(Number(num.toFixed(1)));
}

function setSyncText(t) {
  const el = document.getElementById('sync-label');
  if (el) el.textContent = t;
}

function formatShortDate(rawVal) {
  const s = String(rawVal || '').trim();
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const d = new Date(s);
  if (!isNaN(d.getTime())) return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  return s.substring(0, 10);
}

function normalizePeriod(periodRaw, dateRaw) {
  const shortD = formatShortDate(dateRaw);
  if (shortD && /^\d{4}-\d{2}/.test(shortD)) return shortD.substring(0, 7);
  const p = String(periodRaw || '').trim();
  if (/^\d{4}-\d{2}$/.test(p)) return p;
  if (p) {
    const dp = new Date(p);
    if (!isNaN(dp.getTime())) return dp.getFullYear() + '-' + String(dp.getMonth() + 1).padStart(2, '0');
    if (p.length >= 7 && /^\d{4}-\d{2}/.test(p)) return p.substring(0, 7);
  }
  return '';
}

function toggleTheme() {
  const isDark = document.body.classList.toggle('dark-mode');
  localStorage.setItem('UI_THEME', isDark ? 'dark' : 'light');
  if (document.getElementById('theme-icon')) document.getElementById('theme-icon').textContent = isDark ? '☀️' : '🌙';
  if (document.getElementById('theme-text')) document.getElementById('theme-text').textContent = isDark ? 'Light Mode' : 'Dark Mode';
  updateDashboard();
}

function applySavedTheme() {
  if (localStorage.getItem('UI_THEME') === 'dark') {
    document.body.classList.add('dark-mode');
    if (document.getElementById('theme-icon')) document.getElementById('theme-icon').textContent = '☀️';
    if (document.getElementById('theme-text')) document.getElementById('theme-text').textContent = 'Light Mode';
  }
}
/* === [KẾT THÚC KHỐI 6/40] === */
/* === [BẮT ĐẦU KHỐI 7/40: KIỂM TRA CẬP NHẬT & PHÂN QUYỀN ADMIN / LEADER] === */
function checkWebDesignUpdate(cfg) {
  if (!cfg || !cfg.version) return;
  const targetVer = String(cfg.version).trim();
  if (targetVer <= APP_UI_VERSION || sessionStorage.getItem('DISMISSED_VER') === targetVer) return;
  pendingRemoteVersion = targetVer;
  if (document.getElementById('new-version-tag')) document.getElementById('new-version-tag').textContent = targetVer;
  if (document.getElementById('new-version-notes')) document.getElementById('new-version-notes').textContent = cfg.changelog ? ("Nội dung mới: " + cfg.changelog) : "";
  if (document.getElementById('update-notify-bar')) document.getElementById('update-notify-bar').style.display = 'flex';
}
function approveWebUpdate() { localStorage.setItem('SAVED_UI_VERSION', pendingRemoteVersion || APP_UI_VERSION); if (document.getElementById('update-notify-bar')) document.getElementById('update-notify-bar').style.display = 'none'; initApp(); }
function dismissWebUpdate() { if (pendingRemoteVersion) sessionStorage.setItem('DISMISSED_VER', pendingRemoteVersion); if (document.getElementById('update-notify-bar')) document.getElementById('update-notify-bar').style.display = 'none'; }

function checkPermission(requiredLevel) {
  if (currentRole === "VIEWER") { alert("⚠️ Hệ thống đang ở chế độ CHỈ XEM (Viewer)!"); return false; }
  if (requiredLevel === "ADMIN") {
    if (currentRole !== "ADMIN") { alert("⚠️ Chức năng này yêu cầu quyền Admin!"); return false; }
    if (!isAdminUnlocked) {
      const pass = prompt("🔒 Nhập mật khẩu Admin (Mặc định: admin123):");
      if (pass === null) return false;
      if (pass !== adminPass) { alert("❌ Sai mật khẩu Admin!"); return false; }
      isAdminUnlocked = true;
      const navLbl = document.getElementById('admin-nav-label');
      if (navLbl) navLbl.textContent = "Admin (Đã mở)";
    }
  }
  return true;
}

function unlockLeaderSession() {
  if (isLeaderUnlocked) {
    if (confirm("Phiên Leader đang mở khóa. Bạn có muốn khóa lại không?")) { isLeaderUnlocked = false; updateLeaderLockBadge(); }
    return true;
  }
  const pass = prompt("🔐 Nhập mật khẩu Leader (Mặc định: leader123):");
  if (pass === null) return false;
  if (pass !== leaderPass && pass !== adminPass) { alert("❌ Sai mật khẩu!"); return false; }
  isLeaderUnlocked = true; updateLeaderLockBadge(); return true;
}

function updateLeaderLockBadge() {
  const badge = document.getElementById('leader-lock-badge');
  if (!badge) return;
  badge.className = isLeaderUnlocked ? "tag-good" : "tag-bad";
  badge.textContent = isLeaderUnlocked ? "🔓 Đã xác thực Leader (Bấm để khóa)" : "🔒 Yêu cầu Mật khẩu Leader khi Lưu";
}
/* === [KẾT THÚC KHỐI 7/40] === */
/* === [BẮT ĐẦU KHỐI 8/40: KHÓA MẬT KHẨU TAB ĐÁNH GIÁ & ĐỔI MẬT KHẨU] === */
function openEvaluateTab(btn) {
  if (!isLeaderUnlocked && !isAdminUnlocked) {
    const pass = prompt("🔐 Nhập mật khẩu Leader hoặc Admin để mở Phiếu Đánh Giá (Leader: leader123):");
    if (pass === null) return;
    if (pass === adminPass) { isAdminUnlocked = true; const nl = document.getElementById('admin-nav-label'); if (nl) nl.textContent = "Admin (Đã mở)"; }
    else if (pass === leaderPass) { isLeaderUnlocked = true; updateLeaderLockBadge(); }
    else return alert("❌ Sai mật khẩu!");
  }
  switchTab('evaluate', btn);
}

function openAdminTab(btn) {
  if (!isAdminUnlocked) {
    const pass = prompt("🔒 Nhập mật khẩu Admin (Mặc định: admin123):");
    if (pass === null) return;
    if (pass !== adminPass) return alert("❌ Sai mật khẩu Admin!");
    isAdminUnlocked = true;
    const nl = document.getElementById('admin-nav-label');
    if (nl) nl.textContent = "Admin (Đã mở)";
  }
  switchTab('admin', btn);
}

function lockAdminSession() { isAdminUnlocked = false; if (document.getElementById('admin-nav-label')) document.getElementById('admin-nav-label').textContent = "Admin"; switchTab('dashboard', document.querySelectorAll('.pill-btn')[0]); }
function updateAdminPermissions() { if (!checkPermission("ADMIN")) return; currentRole = document.getElementById('adm-role-mode').value; localStorage.setItem('ROLE_MODE', currentRole); }
function saveLeaderPassword() { if (!checkPermission("ADMIN")) return; const lp = document.getElementById('adm-leader-pass').value.trim(); if (lp.length < 4) return alert("Tối thiểu 4 ký tự!"); leaderPass = lp; localStorage.setItem('LEADER_PASS', leaderPass); document.getElementById('adm-leader-pass').value = ""; alert("✅ Đã đổi mật khẩu Leader!"); }
function saveAdminPassword() { if (!checkPermission("ADMIN")) return; const np = document.getElementById('adm-new-pass').value.trim(); if (np.length < 4) return alert("Tối thiểu 4 ký tự!"); adminPass = np; localStorage.setItem('ADMIN_PASS', adminPass); document.getElementById('adm-new-pass').value = ""; alert("✅ Đã đổi mật khẩu Admin!"); }
/* === [KẾT THÚC KHỐI 8/40] === */
/* === [BẮT ĐẦU KHỐI 9/40: CẤU HÌNH TỶ LỆ % ĐIỂM THEO MỨC ĐỘ] === */
function loadScoreRulesToForm() {
  if (!document.getElementById('pct-light-min')) return;
  document.getElementById('pct-light-min').value = levelPctRules.lightMin; document.getElementById('pct-light-max').value = levelPctRules.lightMax;
  document.getElementById('pct-med-min').value = levelPctRules.medMin; document.getElementById('pct-med-max').value = levelPctRules.medMax;
  document.getElementById('pct-heavy-min').value = levelPctRules.heavyMin; document.getElementById('pct-heavy-max').value = levelPctRules.heavyMax;
  document.getElementById('pct-good-min').value = levelPctRules.goodMin; document.getElementById('pct-good-max').value = levelPctRules.goodMax;
  document.getElementById('pct-great-min').value = levelPctRules.greatMin; document.getElementById('pct-great-max').value = levelPctRules.greatMax;
}

function saveScoreRules() {
  if (!checkPermission("ADMIN")) return;
  levelPctRules = {
    lightMin: parseFloat(document.getElementById('pct-light-min').value) || 5, lightMax: parseFloat(document.getElementById('pct-light-max').value) || 25,
    medMin: parseFloat(document.getElementById('pct-med-min').value) || 30, medMax: parseFloat(document.getElementById('pct-med-max').value) || 60,
    heavyMin: parseFloat(document.getElementById('pct-heavy-min').value) || 65, heavyMax: parseFloat(document.getElementById('pct-heavy-max').value) || 100,
    goodMin: parseFloat(document.getElementById('pct-good-min').value) || 10, goodMax: parseFloat(document.getElementById('pct-good-max').value) || 40,
    greatMin: parseFloat(document.getElementById('pct-great-min').value) || 45, greatMax: parseFloat(document.getElementById('pct-great-max').value) || 100
  };
  localStorage.setItem('LEVEL_PCT_RULES', JSON.stringify(levelPctRules));
  updateScoreDropdownByCritAndLevel();
  alert("✅ Đã lưu quy tắc tỷ lệ %!");
}

function updateLevelOptions(preserveLevel) {
  const typeEl = document.getElementById('log-type'), lvlEl = document.getElementById('log-level');
  if (!typeEl || !lvlEl) return;
  const oldVal = preserveLevel || lvlEl.value;
  lvlEl.innerHTML = typeEl.value === 'MINUS'
    ? '<option value="Nhắc nhở">⚪ Nhắc nhở</option><option value="Nhẹ">🟡 Nhẹ</option><option value="Nặng">🟠 Nặng</option><option value="Rất nặng">🔴 Rất nặng</option>'
    : '<option value="Khích lệ">✨ Khích lệ</option><option value="Tốt">🟢 Tốt</option><option value="Rất tốt">🌟 Rất tốt</option>';
  if (oldVal && Array.from(lvlEl.options).some(function(o) { return o.value === oldVal; })) lvlEl.value = oldVal;
  updateScoreDropdownByCritAndLevel();
}
/* === [KẾT THÚC KHỐI 9/40] === */
/* === [BẮT ĐẦU KHỐI 9/40: CẤU HÌNH TỶ LỆ % ĐIỂM THEO MỨC ĐỘ] === */
function loadScoreRulesToForm() {
  if (!document.getElementById('pct-light-min')) return;
  document.getElementById('pct-light-min').value = levelPctRules.lightMin; document.getElementById('pct-light-max').value = levelPctRules.lightMax;
  document.getElementById('pct-med-min').value = levelPctRules.medMin; document.getElementById('pct-med-max').value = levelPctRules.medMax;
  document.getElementById('pct-heavy-min').value = levelPctRules.heavyMin; document.getElementById('pct-heavy-max').value = levelPctRules.heavyMax;
  document.getElementById('pct-good-min').value = levelPctRules.goodMin; document.getElementById('pct-good-max').value = levelPctRules.goodMax;
  document.getElementById('pct-great-min').value = levelPctRules.greatMin; document.getElementById('pct-great-max').value = levelPctRules.greatMax;
}

function saveScoreRules() {
  if (!checkPermission("ADMIN")) return;
  levelPctRules = {
    lightMin: parseFloat(document.getElementById('pct-light-min').value) || 5, lightMax: parseFloat(document.getElementById('pct-light-max').value) || 25,
    medMin: parseFloat(document.getElementById('pct-med-min').value) || 30, medMax: parseFloat(document.getElementById('pct-med-max').value) || 60,
    heavyMin: parseFloat(document.getElementById('pct-heavy-min').value) || 65, heavyMax: parseFloat(document.getElementById('pct-heavy-max').value) || 100,
    goodMin: parseFloat(document.getElementById('pct-good-min').value) || 10, goodMax: parseFloat(document.getElementById('pct-good-max').value) || 40,
    greatMin: parseFloat(document.getElementById('pct-great-min').value) || 45, greatMax: parseFloat(document.getElementById('pct-great-max').value) || 100
  };
  localStorage.setItem('LEVEL_PCT_RULES', JSON.stringify(levelPctRules));
  updateScoreDropdownByCritAndLevel();
  alert("✅ Đã lưu quy tắc tỷ lệ %!");
}

function updateLevelOptions(preserveLevel) {
  const typeEl = document.getElementById('log-type'), lvlEl = document.getElementById('log-level');
  if (!typeEl || !lvlEl) return;
  const oldVal = preserveLevel || lvlEl.value;
  lvlEl.innerHTML = typeEl.value === 'MINUS'
    ? '<option value="Nhắc nhở">⚪ Nhắc nhở</option><option value="Nhẹ">🟡 Nhẹ</option><option value="Nặng">🟠 Nặng</option><option value="Rất nặng">🔴 Rất nặng</option>'
    : '<option value="Khích lệ">✨ Khích lệ</option><option value="Tốt">🟢 Tốt</option><option value="Rất tốt">🌟 Rất tốt</option>';
  if (oldVal && Array.from(lvlEl.options).some(function(o) { return o.value === oldVal; })) lvlEl.value = oldVal;
  updateScoreDropdownByCritAndLevel();
}
/* === [KẾT THÚC KHỐI 9/40] === */
/* === [BẮT ĐẦU KHỐI 10/40: TỰ ĐỘNG TÍNH DẢI ĐIỂM LẺ THEO HẠNG MỤC] === */
function updateScoreDropdownByCritAndLevel(preserveAbsVal) {
  const critId = document.getElementById('log-crit') ? document.getElementById('log-crit').value : "C1";
  const type = document.getElementById('log-type') ? document.getElementById('log-type').value : "MINUS";
  const level = document.getElementById('log-level') ? document.getElementById('log-level').value : "Nhẹ";
  const scoreSel = document.getElementById('log-score-delta');
  if (!scoreSel) return;

  const critObj = criteriaList.find(function(c) { return c.id === critId; }) || DEFAULT_CRITERIA[0];
  const maxScore = Number(critObj.max) || 20, sign = type === 'MINUS' ? -1 : 1, prefix = type === 'MINUS' ? '-' : '+';
  let candidates = new Array(0);
  if (level === 'Nhắc nhở') { candidates.push(0); candidates.push(0.5); }
  else if (level === 'Khích lệ') { candidates.push(0.5); }
  else {
    let minPct = 5, maxPct = 25;
    if (level === 'Nhẹ') { minPct = levelPctRules.lightMin; maxPct = levelPctRules.lightMax; }
    else if (level === 'Nặng') { minPct = levelPctRules.medMin; maxPct = levelPctRules.medMax; }
    else if (level === 'Rất nặng') { minPct = levelPctRules.heavyMin; maxPct = levelPctRules.heavyMax; }
    else if (level === 'Tốt') { minPct = levelPctRules.goodMin; maxPct = levelPctRules.goodMax; }
    else if (level === 'Rất tốt') { minPct = levelPctRules.greatMin; maxPct = levelPctRules.greatMax; }
    let rawMin = Math.max(0.5, Math.round(((maxScore * minPct) / 100) * 2) / 2);
    let rawMax = Math.max(rawMin, Math.min(maxScore, Math.round(((maxScore * maxPct) / 100) * 2) / 2));
    const step = maxScore <= 5 ? 0.5 : 1;
    for (let v = rawMin; v <= rawMax + 0.001; v += step) {
      const cleanV = Number(v.toFixed(1));
      if (cleanV <= maxScore) candidates.push(cleanV);
    }
    if (candidates.length === 0) candidates.push(Math.min(maxScore, 0.5));
  }
  scoreSel.innerHTML = candidates.map(function(val) {
    const signedVal = val === 0 ? 0 : (sign * val);
    return '<option value="' + signedVal + '">' + (val === 0 ? '0 điểm (Chỉ nhắc nhở)' : (prefix + formatNum(val) + ' điểm (Tối đa: ' + maxScore + 'đ)')) + '</option>';
  }).join('');
  if (preserveAbsVal !== undefined && preserveAbsVal !== null) {
    const targetSigned = Number(preserveAbsVal) === 0 ? 0 : (sign * Math.abs(Number(preserveAbsVal)));
    if (Array.from(scoreSel.options).some(function(o) { return Number(o.value) === targetSigned; })) scoreSel.value = String(targetSigned);
    else { const opt = document.createElement('option'); opt.value = String(targetSigned); opt.textContent = (targetSigned > 0 ? '+' : '') + formatNum(targetSigned) + ' điểm'; scoreSel.appendChild(opt); scoreSel.value = String(targetSigned); }
  }
}
/* === [KẾT THÚC KHỐI 10/40] === */


/* === [BẮT ĐẦU KHỐI 11/40: ĐIỀU HƯỚNG TAB & LỌC LEADER PHỤ TRÁCH] === */
function switchTab(id, btn) {
  document.querySelectorAll('.tab-section').forEach(function(s) { s.classList.remove('active'); });
  document.querySelectorAll('.pill-btn').forEach(function(b) { b.classList.remove('active'); });
  const targetSec = document.getElementById(id);
  if (targetSec) targetSec.classList.add('active');
  if (btn) btn.classList.add('active');
  if (id === 'dashboard' || id === 'detailreport') updateDashboard();
  if (id === 'meritlog') renderMeritLogs();
  if (id === 'feedbacktab') renderFeedbacks();
  if (id === 'piptab') renderPipManagementTab();
  if (id === 'admin') { renderTransferHistory(); renderAuditLogs(); }
}

function buildLeaderOptionsForLine(lineName) {
  const assigned = LINE_LEADERS_MAP[lineName] || new Array(0);
  let html = '<option value="">-- Chọn Line Leader / Sup --</option>';
  if (assigned.length > 0) {
    html += '<optgroup label="⭐ Leader phụ trách ' + escHtml(lineName) + '">' + assigned.map(function(ld) { return '<option value="' + escHtml(ld) + '">' + escHtml(ld) + ' (Phụ trách)</option>'; }).join('') + '</optgroup>';
    const others = ALL_LINE_LEADERS.filter(function(ld) { return !assigned.includes(ld); });
    html += '<optgroup label="📋 Leader công đoạn khác">' + others.map(function(ld) { return '<option value="' + escHtml(ld) + '">' + escHtml(ld) + '</option>'; }).join('') + '</optgroup>';
  } else {
    html += ALL_LINE_LEADERS.map(function(ld) { return '<option value="' + escHtml(ld) + '">' + escHtml(ld) + '</option>'; }).join('');
  }
  return html;
}

function onLineChangeForLeader(prefix) {
  const lineEl = document.getElementById(prefix + '-line');
  const lineVal = lineEl ? lineEl.value : "";
  const selEl = document.getElementById(prefix === 'log' ? 'log-evaluator' : 'eval-leader');
  if (selEl) {
    selEl.innerHTML = buildLeaderOptionsForLine(lineVal);
    const assigned = LINE_LEADERS_MAP[lineVal] || new Array(0);
    if (assigned.length === 1) selEl.value = assigned[0];
  }
  showEmpSuggest(prefix);
}
/* === [KẾT THÚC KHỐI 11/40] === */

/* === [BẮT ĐẦU KHỐI 12/40: DROPDOWN CÔNG ĐOẠN & GỢI Ý NHÂN VIÊN] === */
function populateLineDropdowns() {
  const empAreas = employees.map(function(e) { return String(e.area || '').trim(); }).filter(Boolean);
  const lines = [...new Set(DEFAULT_AREAS.concat(empAreas))].sort();
  ['f-line', 'eval-line', 'log-line', 'fb-line', 'tr-to-line', 'log-f-area'].forEach(function(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const cur = el.value;
    const first = (id === 'f-line' || id === 'log-f-area') ? '<option value="">Tất cả công đoạn</option>' : (id === 'tr-to-line' ? '<option value="">-- Chọn công đoạn mới --</option>' : '<option value="">-- Tất cả công đoạn --</option>');
    el.innerHTML = first + lines.map(function(l) { return '<option value="' + escHtml(l) + '" ' + (l === cur ? 'selected' : '') + '>' + escHtml(l) + '</option>'; }).join('');
  });
  ['log', 'eval'].forEach(function(p) {
    const el = document.getElementById(p === 'log' ? 'log-evaluator' : 'eval-leader');
    const lEl = document.getElementById(p + '-line');
    if (el) { const cur = el.value; el.innerHTML = buildLeaderOptionsForLine(lEl ? lEl.value : ""); if (cur) el.value = cur; }
  });
  const dList = document.getElementById('line-datalist');
  if (dList) dList.innerHTML = lines.map(function(l) { return '<option value="' + escHtml(l) + '">'; }).join('');
  const logCrit = document.getElementById('log-crit');
  if (logCrit) {
    const curCrit = logCrit.value;
    logCrit.innerHTML = criteriaList.map(function(c, i) { return '<option value="' + escHtml(c.id) + '">' + (i + 1) + '. ' + escHtml(c.vi) + ' (' + c.max + 'đ)</option>'; }).join('');
    if (curCrit) logCrit.value = curCrit;
    updateScoreDropdownByCritAndLevel();
  }
}

function showEmpSuggest(prefix) {
  const inp = document.getElementById(prefix + '-emp-input'), box = document.getElementById(prefix + '-emp-suggest');
  const lineEl = document.getElementById(prefix + '-line'), line = lineEl ? lineEl.value : "";
  if (!inp || !box) return;
  const kw = inp.value.trim().toLowerCase();
  const baseList = line ? employees.filter(function(e) { return String(e.area).trim() === line; }) : employees;
  const matched = baseList.filter(function(e) { return !kw || String(e.id).toLowerCase().includes(kw) || String(e.name).toLowerCase().includes(kw); }).slice(0, 30);
  box.innerHTML = matched.length === 0
    ? '<div class="suggest-item" style="color:var(--muted);">Không tìm thấy nhân viên</div>'
    : matched.map(function(e) { return '<div class="suggest-item" onmousedown="pickEmpSuggest(\'' + prefix + '\', \'' + escHtml(e.id) + '\')"><strong style="color:var(--accent);">[' + escHtml(e.id) + ']</strong> ' + escHtml(e.name) + ' <small style="color:var(--muted);">(' + escHtml(e.area) + ')</small></div>'; }).join('');
  box.style.display = 'block';
}

function pickEmpSuggest(prefix, empId) {
  const emp = employees.find(function(e) { return String(e.id) === String(empId); });
  const inp = document.getElementById(prefix + '-emp-input'), box = document.getElementById(prefix + '-emp-suggest');
  if (emp && inp) {
    inp.value = '[' + emp.id + '] ' + emp.name + ' (' + emp.area + ')';
    const lineEl = document.getElementById(prefix + '-line');
    if (lineEl) { lineEl.value = String(emp.area).trim(); if (prefix === 'log' || prefix === 'eval') onLineChangeForLeader(prefix); }
  }
  if (box) box.style.display = 'none';
  if (prefix === 'eval') loadExistingEvalIfAny();
}

document.addEventListener('click', function(e) { if (!e.target.closest('.autocomplete-wrap')) document.querySelectorAll('.suggest-box').forEach(function(b) { b.style.display = 'none'; }); });

function resolveEmployeeFromInput(val) {
  const txt = String(val || '').trim();
  if (!txt) return null;
  const m = txt.match(/^\[([^\]]+)\]/);
  if (m && m[1]) return employees.find(function(e) { return String(e.id).trim().toLowerCase() === String(m[1]).trim().toLowerCase(); }) || null;
  return employees.find(function(e) { return String(e.id).trim().toLowerCase() === txt.toLowerCase() || String(e.name).trim().toLowerCase() === txt.toLowerCase(); }) || null;
}
/* === [KẾT THÚC KHỐI 12/40] === */

/* === [BẮT ĐẦU KHỐI 13/40: ẨN/HIỆN WO-PART, SỬA & LÀM SẠCH FORM GHI NHẬN] === */
function toggleWoPartFields() {
  const prodSel = document.getElementById('log-deduct-prod');
  const isDeduct = prodSel && prodSel.value === "Có";
  const wrapWo = document.getElementById('wrap-log-wo');
  const wrapPart = document.getElementById('wrap-log-part');
  if (wrapWo) wrapWo.style.display = isDeduct ? "flex" : "none";
  if (wrapPart) wrapPart.style.display = isDeduct ? "flex" : "none";
  if (!isDeduct) {
    if (document.getElementById('log-wo')) document.getElementById('log-wo').value = "";
    if (document.getElementById('log-part')) document.getElementById('log-part').value = "";
  }
}

function startEditMeritLog(logId) {
  if (!checkPermission("ADMIN")) return;
  const item = meritLogs.find(function(l) { return String(l.LogID) === String(logId); });
  if (!item) return alert("Không tìm thấy bản ghi cần sửa!");
  editingLogId = String(item.LogID);
  if (document.getElementById('log-date')) document.getElementById('log-date').value = formatShortDate(item.Date);
  if (document.getElementById('log-line')) document.getElementById('log-line').value = String(item.Area || "").trim();
  onLineChangeForLeader('log');
  if (document.getElementById('log-emp-input')) document.getElementById('log-emp-input').value = '[' + item.EmpID + '] ' + item.EmpName + ' (' + item.Area + ')';
  if (document.getElementById('log-crit')) document.getElementById('log-crit').value = item.CritID || "C1";
  if (document.getElementById('log-type')) document.getElementById('log-type').value = item.Type || "MINUS";
  updateLevelOptions(item.Level);
  updateScoreDropdownByCritAndLevel(getLogDelta(item));
  if (document.getElementById('log-deduct-prod')) document.getElementById('log-deduct-prod').value = item.DeductProd || "Không";
  toggleWoPartFields();
  if (document.getElementById('log-wo')) document.getElementById('log-wo').value = item.WO || "";
  if (document.getElementById('log-part')) document.getElementById('log-part').value = item.PartNumber || "";
  if (document.getElementById('log-note')) document.getElementById('log-note').value = item.Note || "";
  if (item.Evaluator && document.getElementById('log-evaluator')) document.getElementById('log-evaluator').value = item.Evaluator;
  if (document.getElementById('merit-form-heading')) document.getElementById('merit-form-heading').innerHTML = '✏️ Đang Sửa Bản Ghi: <span style="color:var(--accent-blue);">[' + escHtml(item.EmpID) + '] ' + escHtml(item.EmpName) + '</span>';
  if (document.getElementById('btn-cancel-edit-log')) document.getElementById('btn-cancel-edit-log').style.display = 'inline-block';
  if (document.getElementById('btn-save-merit')) document.getElementById('btn-save-merit').textContent = '💾 Cập Nhật Bản Ghi Đã Sửa';
  if (document.getElementById('merit-form-panel')) document.getElementById('merit-form-panel').scrollIntoView({ behavior: 'smooth' });
}

function cancelEditMeritLog() {
  editingLogId = null;
  resetMeritFormAfterSave();
  if (document.getElementById('merit-form-heading')) document.getElementById('merit-form-heading').textContent = '⚡ Ghi Nhận Ưu Điểm (Cộng Điểm) & Nhược Điểm (Trừ Điểm)';
  if (document.getElementById('btn-cancel-edit-log')) document.getElementById('btn-cancel-edit-log').style.display = 'none';
  if (document.getElementById('btn-save-merit')) document.getElementById('btn-save-merit').textContent = '🔐 Xác Thực & Lưu Điểm';
}

function resetMeritFormAfterSave() {
  if (document.getElementById('log-emp-input')) document.getElementById('log-emp-input').value = "";
  if (document.getElementById('log-note')) document.getElementById('log-note').value = "";
  if (document.getElementById('log-deduct-prod')) document.getElementById('log-deduct-prod').value = "Không";
  if (document.getElementById('log-wo')) document.getElementById('log-wo').value = "";
  if (document.getElementById('log-part')) document.getElementById('log-part').value = "";
  toggleWoPartFields();
  if (document.getElementById('log-emp-suggest')) document.getElementById('log-emp-suggest').style.display = "none";
}
/* === [KẾT THÚC KHỐI 13/40] === */

/* === [BẮT ĐẦU KHỐI 14/40: LƯU BẢN GHI ƯU/NHƯỢC ĐIỂM LÊN GOOGLE SHEET] === */
async function saveMeritLog() {
  const saveBtn = document.getElementById('btn-save-merit');
  if (saveBtn && saveBtn.disabled) return;
  if (editingLogId) { if (!checkPermission("ADMIN")) return; }
  else { if (!checkPermission("LEADER")) return; if (!isLeaderUnlocked && !unlockLeaderSession()) return; }

  const dateVal = document.getElementById('log-date') ? document.getElementById('log-date').value : "";
  const emp = resolveEmployeeFromInput(document.getElementById('log-emp-input') ? document.getElementById('log-emp-input').value : "");
  const critId = document.getElementById('log-crit') ? document.getElementById('log-crit').value : "C1";
  const type = document.getElementById('log-type') ? document.getElementById('log-type').value : "MINUS";
  const levelName = document.getElementById('log-level') ? document.getElementById('log-level').value : "";
  const deltaVal = parseFloat(document.getElementById('log-score-delta') ? document.getElementById('log-score-delta').value : 0) || 0;
  const deductProd = document.getElementById('log-deduct-prod') ? document.getElementById('log-deduct-prod').value : "Không";
  const woVal = document.getElementById('log-wo') ? document.getElementById('log-wo').value.trim() : "";
  const partVal = document.getElementById('log-part') ? document.getElementById('log-part').value.trim() : "";
  const note = document.getElementById('log-note') ? document.getElementById('log-note').value.trim() : "";
  const evaluator = document.getElementById('log-evaluator') ? document.getElementById('log-evaluator').value.trim() : "";

  if (!dateVal || !emp || !note || !evaluator) return alert("Vui lòng nhập đầy đủ Ngày, Nhân viên, Nội dung và Leader!");
  if (deductProd === "Có" && (!woVal || !partVal)) {
    return alert("⚠️ Khi chọn 'Có trừ năng suất', bạn bắt buộc phải nhập đầy đủ Số WO và Part Number cần trừ!");
  }

  if (!editingLogId) {
    const isExactDup = meritLogs.some(function(l) {
      return formatShortDate(l.Date) === dateVal &&
        String(l.EmpID).trim().toLowerCase() === String(emp.id).trim().toLowerCase() &&
        String(l.CritID).trim() === String(critId).trim() && String(l.Type).trim() === String(type).trim() &&
        String(l.Level || "").trim() === String(levelName).trim() && Number(getLogDelta(l)) === Number(deltaVal) &&
        String(l.DeductProd || "Không").trim() === String(deductProd).trim() &&
        String(l.Note || "").trim().toLowerCase() === note.toLowerCase();
    });
    if (isExactDup && !confirm("⚠️ CẢNH BÁO TRÙNG LẶP!\nNhân viên [" + emp.id + "] " + emp.name + " đã có bản ghi GIỐNG HỆT 100% nội dung này trong ngày " + dateVal + ".\nBạn có chắc muốn lưu tiếp?")) return;
  }

  const crit = criteriaList.find(function(c) { return c.id === critId; }) || DEFAULT_CRITERIA[0];
  const targetLogId = editingLogId ? editingLogId : ("LOG_" + Date.now());
  const actionType = editingLogId ? "update_log" : "add_log";
  const logItem = {
    LogID: targetLogId, Timestamp: new Date().toISOString(), Date: dateVal, Period: dateVal.substring(0, 7),
    EmpID: emp.id, EmpName: emp.name, Area: emp.area, CritID: crit.id, CritName: crit.vi,
    Type: type, Level: levelName, Delta: deltaVal, DeductProd: deductProd,
    WO: deductProd === "Có" ? woVal : "", PartNumber: deductProd === "Có" ? partVal : "",
    Note: note, Evaluator: evaluator
  };

  if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = "⏳ Đang lưu..."; }
  setSyncText("Đang lưu lên Sheet...");
  try {
    const resJson = await sendActionToSheet({
      action: actionType,
      log: { logId: logItem.LogID, timestamp: logItem.Timestamp, date: logItem.Date, period: logItem.Period, empId: logItem.EmpID, empName: logItem.EmpName, area: logItem.Area, critId: logItem.CritID, critName: logItem.CritName, type: logItem.Type, level: logItem.Level, delta: logItem.Delta, deductProd: logItem.DeductProd, wo: logItem.WO, partNumber: logItem.PartNumber, note: logItem.Note, evaluator: logItem.Evaluator }
    });
    if (resJson.status === "success" || resJson.status === "local_only") {
      if (editingLogId) {
        const idx = meritLogs.findIndex(function(l) { return String(l.LogID) === String(editingLogId); });
        if (idx >= 0) meritLogs[idx] = logItem;
        cancelEditMeritLog();
      } else {
        meritLogs.unshift(logItem);
        resetMeritFormAfterSave();
      }
      localStorage.setItem('MERIT_LOGS', JSON.stringify(meritLogs));
      renderMeritLogs(); renderEvalCards(); updateDashboard();
      if (resJson.status === "success") await syncFromGoogleSheet(false);
      alert("✅ Đã lưu thành công cho [" + emp.id + "] " + emp.name + "!");
    } else alert("❌ Google Sheet báo lỗi: " + (resJson.message || ""));
  } catch (e) { alert("❌ Lỗi kết nối: " + e.message); }
  finally { if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = editingLogId ? '💾 Cập Nhật Bản Ghi Đã Sửa' : '🔐 Xác Thực & Lưu Điểm'; } }
}
/* === [KẾT THÚC KHỐI 14/40] === */

/* === [BẮT ĐẦU KHỐI 15/40: LỌC & HIỂN THỊ BẢNG NHẬT KÝ ƯU/NHƯỢC ĐIỂM] === */
function clearMeritLogFilters() {
  ['log-f-year', 'log-f-month', 'log-f-area', 'log-search', 'lf-date', 'lf-id', 'lf-name', 'lf-area', 'lf-crit', 'lf-type', 'lf-level', 'lf-prod', 'lf-note', 'lf-eval'].forEach(function(id) {
    const el = document.getElementById(id); if (el) el.value = "";
  });
  renderMeritLogs();
}

function renderMeritLogs() {
  const fYear = document.getElementById('log-f-year') ? document.getElementById('log-f-year').value : "";
  const fMonth = document.getElementById('log-f-month') ? document.getElementById('log-f-month').value : "";
  const fArea = document.getElementById('log-f-area') ? document.getElementById('log-f-area').value : "";
  const kw = document.getElementById('log-search') ? document.getElementById('log-search').value.trim().toLowerCase() : "";
  const cDate = (document.getElementById('lf-date') ? document.getElementById('lf-date').value : "").trim().toLowerCase();
  const cId = (document.getElementById('lf-id') ? document.getElementById('lf-id').value : "").trim().toLowerCase();
  const cName = (document.getElementById('lf-name') ? document.getElementById('lf-name').value : "").trim().toLowerCase();
  const cArea = (document.getElementById('lf-area') ? document.getElementById('lf-area').value : "").trim().toLowerCase();
  const cCrit = (document.getElementById('lf-crit') ? document.getElementById('lf-crit').value : "").trim().toLowerCase();
  const cType = document.getElementById('lf-type') ? document.getElementById('lf-type').value : "";
  const cLevel = (document.getElementById('lf-level') ? document.getElementById('lf-level').value : "").trim().toLowerCase();
  const cProd = document.getElementById('lf-prod') ? document.getElementById('lf-prod').value : "";
  const cNote = (document.getElementById('lf-note') ? document.getElementById('lf-note').value : "").trim().toLowerCase();
  const cEval = (document.getElementById('lf-eval') ? document.getElementById('lf-eval').value : "").trim().toLowerCase();

  const list = meritLogs.filter(function(l) {
    const p = normalizePeriod(l.Period, l.Date);
    if (fYear && fMonth && p !== (fYear + '-' + fMonth)) return false;
    if (fYear && !fMonth && !p.startsWith(fYear + '-')) return false;
    if (!fYear && fMonth && !p.endsWith('-' + fMonth)) return false;
    if (fArea && String(l.Area || '').trim() !== fArea) return false;
    if (kw && !(String(l.EmpID).toLowerCase().includes(kw) || String(l.EmpName).toLowerCase().includes(kw) || String(l.CritName).toLowerCase().includes(kw) || String(l.Note).toLowerCase().includes(kw))) return false;
    if (cDate && !formatShortDate(l.Date).toLowerCase().includes(cDate)) return false;
    if (cId && !String(l.EmpID).toLowerCase().includes(cId)) return false;
    if (cName && !String(l.EmpName).toLowerCase().includes(cName)) return false;
    if (cArea && !String(l.Area).toLowerCase().includes(cArea)) return false;
    if (cCrit && !String(l.CritName).toLowerCase().includes(cCrit)) return false;
    if (cType && String(l.Type) !== cType) return false;
    if (cLevel && !String(l.Level || '').toLowerCase().includes(cLevel)) return false;
    if (cProd && String(l.DeductProd || 'Không').trim() !== cProd) return false;
    if (cNote && !String(l.Note).toLowerCase().includes(cNote)) return false;
    if (cEval && !String(l.Evaluator).toLowerCase().includes(cEval)) return false;
    return true;
  });

  window._filteredMeritLogs = list;
  if (document.getElementById('log-total-count')) document.getElementById('log-total-count').textContent = list.length;
  const tbody = document.getElementById('merit-log-tbody');
  if (!tbody) return;
  tbody.innerHTML = list.length === 0
    ? '<tr><td colspan="12" class="tc" style="color:var(--muted);padding:20px;">Không có bản ghi nào khớp điều kiện lọc.</td></tr>'
    : list.map(function(l) {
        const dVal = getLogDelta(l);
        const badge = l.Type === 'PLUS' ? '<span class="tag-good">🟢 Ưu điểm</span>' : '<span class="tag-bad">🔴 Nhược điểm</span>';
        const deltaBadge = dVal > 0 ? '<strong style="color:#10b981;">+' + formatNum(dVal) + 'đ</strong>' : (dVal < 0 ? '<strong style="color:#f43f5e;">' + formatNum(dVal) + 'đ</strong>' : '0đ');
        const prodBadge = String(l.DeductProd || "Không").trim() === "Có" ? '<span class="tag-bad">⚠️ Có</span>' : 'Không';
        return '<tr class="row-hover" onclick="jumpToDetailForEmp(\'' + escHtml(l.EmpID) + '\')"><td>' + escHtml(formatShortDate(l.Date)) + '</td><td><strong>' + escHtml(l.EmpID) + '</strong></td><td><strong>' + escHtml(l.EmpName) + '</strong></td><td>' + escHtml(l.Area) + '</td><td>' + escHtml(l.CritName) + '</td><td class="tc">' + badge + '</td><td class="tc"><strong>' + escHtml(l.Level || '-') + '</strong></td><td class="tc">' + deltaBadge + '</td><td class="tc">' + prodBadge + '</td><td>' + escHtml(l.Note) + '</td><td>' + escHtml(l.Evaluator) + '</td><td class="tc" style="white-space:nowrap;" onclick="event.stopPropagation()"><button onclick="startEditMeritLog(\'' + escHtml(l.LogID) + '\')" style="background:#3b82f6;color:#fff;border:none;padding:3px 8px;border-radius:6px;cursor:pointer;margin-right:4px;">✏️ Sửa</button><button onclick="deleteMeritLog(\'' + escHtml(l.LogID) + '\')" style="background:#f43f5e;color:#fff;border:none;padding:3px 8px;border-radius:6px;cursor:pointer;">Xóa</button></td></tr>';
      }).join('');
  ensureExternalLibsLoaded(function() { renderMeritTabCharts(list); });
}
/* === [KẾT THÚC KHỐI 15/40] === */

/* === [BẮT ĐẦU KHỐI 16/40: XUẤT EXCEL & XÓA NHẬT KÝ ƯU/NHƯỢC ĐIỂM] === */
function exportMeritLogsExcel() {
  const list = window._filteredMeritLogs || new Array(0);
  if (list.length === 0) return alert("Không có dữ liệu để xuất Excel!");
  if (typeof XLSX === 'undefined') return alert("Thư viện Excel đang tải, thử lại sau 2 giây!");
  const rows = list.map(function(l, idx) {
    return {
      "STT": idx + 1, "Ngày": formatShortDate(l.Date), "Mã NV": l.EmpID, "Họ Tên": l.EmpName,
      "Công đoạn": l.Area, "Hạng mục": l.CritName, "Loại": l.Type === 'PLUS' ? "Ưu điểm" : "Nhược điểm",
      "Mức độ": l.Level || "-", "Điểm +/-": getLogDelta(l), "Trừ NS": l.DeductProd || "Không",
      "WO": l.WO || "-", "Part Number": l.PartNumber || "-",
      "Nội dung": l.Note, "Người ghi": l.Evaluator
    };
  });
  const ws = XLSX.utils.json_to_sheet(rows), wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "NhatKyUuNhuocDiem");
  XLSX.writeFile(wb, "Nhat_Ky_Uu_Nhuoc_Diem.xlsx");
}

async function deleteMeritLog(logId) {
  if (!checkPermission("ADMIN") || !confirm("Xóa bản ghi này?")) return;
  meritLogs = meritLogs.filter(function(l) { return String(l.LogID) !== String(logId); });
  localStorage.setItem('MERIT_LOGS', JSON.stringify(meritLogs));
  renderMeritLogs(); renderEvalCards(); updateDashboard();
  await sendActionToSheet({ action: "delete_log", logId: logId });
}
/* === [KẾT THÚC KHỐI 16/40] === */

/* === [BẮT ĐẦU KHỐI 17/40: QUẢN LÝ PHẢN HỒI & KIẾN NGHỊ CỦA NHÂN VIÊN] === */
async function saveFeedback() {
  const dateVal = document.getElementById('fb-date') ? document.getElementById('fb-date').value : "";
  const emp = resolveEmployeeFromInput(document.getElementById('fb-emp-input') ? document.getElementById('fb-emp-input').value : "");
  const content = document.getElementById('fb-content') ? document.getElementById('fb-content').value.trim() : "";
  if (!dateVal || !emp || !content) return alert("Vui lòng nhập đủ Ngày, Nhân viên và Nội dung phản hồi!");
  const fbItem = { FeedbackID: "FB_" + Date.now(), Timestamp: new Date().toISOString(), Date: dateVal, Period: dateVal.substring(0, 7), EmpID: emp.id, EmpName: emp.name, Area: emp.area, Content: content, Status: "Chờ phản hồi" };
  const res = await sendActionToSheet({ action: "add_feedback", feedback: { fbId: fbItem.FeedbackID, timestamp: fbItem.Timestamp, date: fbItem.Date, period: fbItem.Period, empId: fbItem.EmpID, empName: fbItem.EmpName, area: fbItem.Area, content: fbItem.Content, status: fbItem.Status } });
  if (res.status === "success" || res.status === "local_only") {
    feedbackLogs.unshift(fbItem); localStorage.setItem('FEEDBACK_LOGS', JSON.stringify(feedbackLogs));
    if (document.getElementById('fb-content')) document.getElementById('fb-content').value = "";
    renderFeedbacks(); alert("✅ Đã lưu phản hồi!");
  }
}

function renderFeedbacks() {
  const kw = document.getElementById('fb-search') ? document.getElementById('fb-search').value.toLowerCase() : "";
  const list = feedbackLogs.filter(function(f) { return String(f.EmpID).toLowerCase().includes(kw) || String(f.EmpName).toLowerCase().includes(kw) || String(f.Content).toLowerCase().includes(kw); });
  if (document.getElementById('fb-total-count')) document.getElementById('fb-total-count').textContent = list.length;
  const tbody = document.getElementById('fb-tbody');
  if (!tbody) return;
  tbody.innerHTML = list.length === 0
    ? '<tr><td colspan="7" class="tc" style="color:var(--muted);padding:20px;">Chưa có phản hồi nào.</td></tr>'
    : list.map(function(f) {
        const stBadge = String(f.Status).trim() === "Đã giải đáp" ? '<span class="tag-good">✅ Đã giải đáp</span>' : '<span class="tag-bad">⏳ Chờ phản hồi</span>';
        return '<tr class="row-hover" onclick="jumpToDetailForEmp(\'' + escHtml(f.EmpID) + '\')"><td>' + escHtml(formatShortDate(f.Date)) + '</td><td><strong>' + escHtml(f.EmpID) + '</strong></td><td><strong>' + escHtml(f.EmpName) + '</strong></td><td>' + escHtml(f.Area) + '</td><td>' + escHtml(f.Content) + '</td><td class="tc">' + stBadge + '</td><td class="tc" onclick="event.stopPropagation()"><button onclick="toggleFeedbackStatus(\'' + escHtml(f.FeedbackID) + '\')" class="btn-action" style="padding:3px 8px;font-size:11.5px;margin-right:4px;">Đổi trạng thái</button><button onclick="deleteFeedback(\'' + escHtml(f.FeedbackID) + '\')" style="background:#f43f5e;color:#fff;border:none;padding:3px 8px;border-radius:6px;cursor:pointer;">Xóa</button></td></tr>';
      }).join('');
}

async function toggleFeedbackStatus(fbId) {
  if (!checkPermission("ADMIN")) return;
  const item = feedbackLogs.find(function(f) { return String(f.FeedbackID) === String(fbId); });
  if (item) item.Status = (item.Status === "Đã giải đáp") ? "Chờ phản hồi" : "Đã giải đáp";
  localStorage.setItem('FEEDBACK_LOGS', JSON.stringify(feedbackLogs)); renderFeedbacks();
  await sendActionToSheet({ action: "toggle_feedback_status", fbId: fbId });
}

async function deleteFeedback(fbId) {
  if (!checkPermission("ADMIN") || !confirm("Xóa phản hồi này?")) return;
  feedbackLogs = feedbackLogs.filter(function(f) { return String(f.FeedbackID) !== String(fbId); });
  localStorage.setItem('FEEDBACK_LOGS', JSON.stringify(feedbackLogs)); renderFeedbacks();
  await sendActionToSheet({ action: "delete_feedback", fbId: fbId });
}
/* === [KẾT THÚC KHỐI 17/40] === */

/* === [BẮT ĐẦU KHỐI 18/40: ĐIỀU CHUYỂN CÔNG ĐOẠN & XÓA DỮ LIỆU TEST] === */
async function executeAreaTransfer() {
  if (!checkPermission("ADMIN")) return;
  const emp = resolveEmployeeFromInput(document.getElementById('tr-emp-input') ? document.getElementById('tr-emp-input').value : "");
  const toArea = document.getElementById('tr-to-line') ? document.getElementById('tr-to-line').value.trim() : "";
  const effDate = document.getElementById('tr-date') ? document.getElementById('tr-date').value : "";
  const reason = (document.getElementById('tr-reason') ? document.getElementById('tr-reason').value.trim() : "") || "Điều chuyển công đoạn";
  if (!emp || !toArea || !effDate) return alert("Vui lòng nhập đủ thông tin điều chuyển!");
  if (String(emp.area).trim() === toArea) return alert("Nhân viên đã thuộc công đoạn này!");
  const fromArea = emp.area, trItem = { TransferID: "TR_" + Date.now(), Timestamp: new Date().toISOString(), EffectiveDate: effDate, EmpID: emp.id, EmpName: emp.name, FromArea: fromArea, ToArea: toArea, Reason: reason, ApprovedBy: "Admin" };
  const res = await sendActionToSheet({ action: "transfer_employee_area", transfer: { transferId: trItem.TransferID, timestamp: trItem.Timestamp, effectiveDate: trItem.EffectiveDate, empId: trItem.EmpID, empName: trItem.EmpName, fromArea: trItem.FromArea, toArea: trItem.ToArea, reason: trItem.Reason, approvedBy: "Admin" } });
  if (res.status === "success" || res.status === "local_only") {
    emp.area = toArea; localStorage.setItem('EMP_LIST', JSON.stringify(employees));
    transferLogs.unshift(trItem); localStorage.setItem('TRANSFER_LOGS', JSON.stringify(transferLogs));
    if (document.getElementById('tr-emp-input')) document.getElementById('tr-emp-input').value = "";
    if (document.getElementById('tr-reason')) document.getElementById('tr-reason').value = "";
    renderTransferHistory(); renderFullEmpList(); populateLineDropdowns(); updateDashboard();
    alert("✅ Đã điều chuyển [" + emp.id + "] " + emp.name + " sang " + toArea + "!");
  }
}

function renderTransferHistory() {
  const tbody = document.getElementById('transfer-history-tbody');
  if (!tbody) return;
  tbody.innerHTML = (!transferLogs || transferLogs.length === 0)
    ? '<tr><td colspan="6" class="tc" style="color:var(--muted);padding:14px;">Chưa có lịch sử điều chuyển.</td></tr>'
    : transferLogs.map(function(t) { return '<tr><td>' + escHtml(formatShortDate(t.EffectiveDate)) + '</td><td><strong>' + escHtml(t.EmpID) + '</strong></td><td><strong>' + escHtml(t.EmpName) + '</strong></td><td>' + escHtml(t.FromArea) + '</td><td><strong style="color:#10b981;">' + escHtml(t.ToArea) + '</strong></td><td>' + escHtml(t.Reason) + '</td></tr>'; }).join('');
}

async function resetAllTestData() {
  if (!checkPermission("ADMIN") || prompt("⚠️ Gõ chữ RESET để xóa toàn bộ dữ liệu test:") !== "RESET") return;
  const delEmpAlso = confirm("Bấm OK để xóa cả Danh sách NV, Cancel để giữ lại Danh sách NV:");
  await sendActionToSheet({ action: "reset_all_test_data", includeEmployees: delEmpAlso });
  evaluations = new Array(0); meritLogs = new Array(0); feedbackLogs = new Array(0); transferLogs = new Array(0);
  localStorage.setItem('EVAL_LIST', '[]'); localStorage.setItem('MERIT_LOGS', '[]'); localStorage.setItem('FEEDBACK_LOGS', '[]'); localStorage.setItem('TRANSFER_LOGS', '[]');
  if (delEmpAlso) { employees = new Array(0); localStorage.setItem('EMP_LIST', '[]'); }
  renderMeritLogs(); renderFeedbacks(); renderTransferHistory(); renderFullEmpList(); renderEvalCards(); updateDashboard();
  alert("✅ Đã xóa sạch dữ liệu test!");
}
/* === [KẾT THÚC KHỐI 18/40] === */

/* === [BẮT ĐẦU KHỐI 19/40: XÓA NHÂN VIÊN, DỌN TRÙNG & NHẬP FILE EXCEL] === */
async function deleteSingleEmployee(empId, empName) {
  if (!checkPermission("ADMIN") || !confirm("Xóa nhân viên [" + empId + "] " + empName + "?")) return;
  employees = employees.filter(function(e) { return String(e.id).trim().toLowerCase() !== String(empId).trim().toLowerCase(); });
  localStorage.setItem('EMP_LIST', JSON.stringify(employees)); populateLineDropdowns(); renderFullEmpList(); updateDashboard();
  await sendActionToSheet({ action: "delete_employee", id: empId });
}

async function deleteAllEmployees() {
  if (!checkPermission("ADMIN") || prompt("⚠️ Gõ chữ XOA để xóa toàn bộ nhân viên:") !== "XOA") return;
  employees = new Array(0); localStorage.setItem('EMP_LIST', '[]'); populateLineDropdowns(); renderFullEmpList(); updateDashboard();
  await sendActionToSheet({ action: "clear_all_employees" });
}

async function cleanDuplicatesNow() {
  if (!checkPermission("ADMIN")) return;
  const data = await sendActionToSheet({ action: "clean_duplicates" });
  await syncFromGoogleSheet(false);
  alert("✅ Đã xóa trùng: " + (data.cleaned ? data.cleaned.empRemoved : 0) + " dòng!");
}

function handleExcelUpload(e) {
  if (!checkPermission("ADMIN")) { e.target.value = ""; return; }
  const file = e.target.files[0]; if (!file) return;
  if (typeof XLSX === 'undefined') return alert("Thư viện Excel đang tải, thử lại sau 2 giây!");
  const reader = new FileReader();
  reader.onload = function(evt) {
    const wb = XLSX.read(new Uint8Array(evt.target.result), { type: 'array' });
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: "" });
    const uniqueMap = new Map();
    rows.forEach(function(row) {
      let id = "", name = "", area = "";
      Object.keys(row).forEach(function(k) {
        const ck = k.trim().toLowerCase();
        if (ck === "mã số" || ck === "ma so" || ck === "id" || ck === "mã nv") id = String(row[k]).trim();
        else if (ck === "tên nhân viên" || ck === "ten nhan vien" || ck === "họ tên" || ck === "name") name = String(row[k]).trim();
        else if (ck === "công đoạn" || ck === "cong doan" || ck === "line" || ck === "area") area = String(row[k]).trim();
      });
      if (id && name) uniqueMap.set(id.toLowerCase(), { id: id, name: name, area: area || "Chưa phân loại" });
    });
    parsedExcelEmployees = Array.from(uniqueMap.values());
    if (parsedExcelEmployees.length === 0) return alert("Không tìm thấy cột Mã số, Tên nhân viên, Công đoạn!");
    if (document.getElementById('preview-valid-count')) document.getElementById('preview-valid-count').textContent = parsedExcelEmployees.length;
    if (document.getElementById('import-preview-tbody')) document.getElementById('import-preview-tbody').innerHTML = parsedExcelEmployees.map(function(emp, i) { return '<tr><td>' + (i + 1) + '</td><td><strong>' + escHtml(emp.id) + '</strong></td><td>' + escHtml(emp.name) + '</td><td>' + escHtml(emp.area) + '</td><td>Sẵn sàng</td></tr>'; }).join('');
    if (document.getElementById('import-preview-card')) document.getElementById('import-preview-card').style.display = 'block';
    if (document.getElementById('btn-confirm-import')) document.getElementById('btn-confirm-import').style.display = 'inline-block';
  };
  reader.readAsArrayBuffer(file);
}

async function uploadExcelToSheet() {
  if (!checkPermission("ADMIN") || parsedExcelEmployees.length === 0) return;
  const res = await sendActionToSheet({ action: "batch_import_employees", data: parsedExcelEmployees });
  await syncFromGoogleSheet(false);
  alert("✅ Import xong! Thêm: " + (res.added || 0) + ", Cập nhật: " + (res.updated || 0));
  parsedExcelEmployees = new Array(0);
  if (document.getElementById('excel-file-input')) document.getElementById('excel-file-input').value = "";
  if (document.getElementById('import-preview-card')) document.getElementById('import-preview-card').style.display = 'none';
  if (document.getElementById('btn-confirm-import')) document.getElementById('btn-confirm-import').style.display = 'none';
}
/* === [KẾT THÚC KHỐI 19/40] === */

/* === [BẮT ĐẦU KHỐI 20/40: TÍNH ĐIỂM NỀN 60Đ, TỔNG ĐIỂM & XẾP LOẠI A-E] === */
function getBaseCriteriaScores() {
  const base = {};
  criteriaList.forEach(function(c, idx) {
    const cid = String(c.id).trim().toUpperCase();
    if (cid === "C1" || cid === "C2" || cid === "C3" || idx < 3) base[c.id] = Math.min(Number(c.max), 13);
    else if (cid === "C4" || idx === 3 || String(c.vi).toLowerCase().includes("cải tiến")) base[c.id] = Math.min(Number(c.max), 1);
    else if (cid === "C6" || idx === 5 || String(c.vi).toLowerCase().includes("5s")) base[c.id] = Math.min(Number(c.max), 3);
    else if (cid === "C5" || cid === "C7" || idx === 4 || idx === 6) base[c.id] = Math.min(Number(c.max), 6);
    else base[c.id] = Number((Number(c.max) * 0.5).toFixed(1));
  });
  return base;
}

function getLogDelta(l) {
  if (l.Delta !== undefined && l.Delta !== "" && !isNaN(Number(l.Delta))) return Number(l.Delta);
  const lvl = String(l.Level || "").toLowerCase();
  if (lvl.includes('nhắc')) return -0.5;
  if (lvl.includes('khích')) return 0.5;
  if (l.Type === 'PLUS') return lvl.includes('rất') ? 6 : 3;
  if (lvl.includes('rất')) return -10;
  if (lvl.includes('nặng')) return -5;
  return -2;
}

function computeEmployeeScores(empId, evalData, empLogs) {
  const baseDefaults = getBaseCriteriaScores();
  let scores = {};
  if (evalData && evalData.DetailsJSON) {
    try {
      const parsed = typeof evalData.DetailsJSON === 'string' ? JSON.parse(evalData.DetailsJSON) : evalData.DetailsJSON;
      criteriaList.forEach(function(c) { scores[c.id] = parsed[c.id] !== undefined ? Number(parsed[c.id]) : baseDefaults[c.id]; });
    } catch (e) { scores = Object.assign({}, baseDefaults); }
  } else {
    scores = Object.assign({}, baseDefaults);
    empLogs.forEach(function(l) {
      if (scores[l.CritID] !== undefined) {
        const cObj = criteriaList.find(function(x) { return x.id === l.CritID; });
        const maxVal = cObj ? Number(cObj.max) : 20;
        scores[l.CritID] = Math.max(0, Math.min(maxVal, Number((scores[l.CritID] + getLogDelta(l)).toFixed(1))));
      }
    });
  }
  let total = 0;
  criteriaList.forEach(function(c) { total += (Number(scores[c.id]) || 0); });
  return { scores: scores, total: Number(total.toFixed(1)) };
}

function getGradeInfo(score) {
  const s = Number(score) || 0;
  if (s >= 80) return BELL_CURVE_CONFIG[0];
  if (s >= 70) return BELL_CURVE_CONFIG[1];
  if (s >= 60) return BELL_CURVE_CONFIG[2];
  if (s >= 50) return BELL_CURVE_CONFIG[3];
  return BELL_CURVE_CONFIG[4];
}
/* === [KẾT THÚC KHỐI 20/40] === */

/* === [BẮT ĐẦU KHỐI 21/40: PHIẾU CHẤM ĐIỂM 12 TIÊU CHÍ & TÍNH ĐIỂM LIVE] === */
function loadExistingEvalIfAny() {
  const inp = document.getElementById('eval-emp-input');
  const emp = resolveEmployeeFromInput(inp ? inp.value : "");
  const empId = emp ? emp.id : "";
  const yEl = document.getElementById('eval-year'), mEl = document.getElementById('eval-month');
  const period = (yEl ? yEl.value : "2026") + '-' + (mEl ? mEl.value : "12");
  renderEvalCards();
  const found = evaluations.find(function(ev) { return String(ev.EmpID).trim() === String(empId).trim() && normalizePeriod(ev.Period, ev.Timestamp) === period; });
  const empLogs = meritLogs.filter(function(l) { return String(l.EmpID).trim() === String(empId).trim() && normalizePeriod(l.Period, l.Date) === period; });
  const computed = computeEmployeeScores(empId, found, empLogs);
  document.querySelectorAll('.crit-score-sel').forEach(function(s) {
    const cid = s.getAttribute('data-cid');
    if (computed.scores[cid] !== undefined) s.value = String(Number(computed.scores[cid]));
  });
  if (found && found.Evaluator && document.getElementById('eval-leader')) document.getElementById('eval-leader').value = found.Evaluator;
  calcLiveScore();
}

function renderEvalCards() {
  const wrap = document.getElementById('criteria-cards-wrap');
  if (!wrap) return;
  const emp = document.getElementById('eval-emp-input') ? resolveEmployeeFromInput(document.getElementById('eval-emp-input').value) : null;
  const empId = emp ? emp.id : "";
  const period = (document.getElementById('eval-year') ? document.getElementById('eval-year').value : "2026") + '-' + (document.getElementById('eval-month') ? document.getElementById('eval-month').value : "12");
  const empLogs = meritLogs.filter(function(l) { return String(l.EmpID).trim() === String(empId).trim() && normalizePeriod(l.Period, l.Date) === period; });
  const baseScores = getBaseCriteriaScores();

  wrap.innerHTML = criteriaList.map(function(c, idx) {
    const cLogs = empLogs.filter(function(l) { return l.CritID === c.id; });
    let deltaSum = 0; cLogs.forEach(function(l) { deltaSum = Number((deltaSum + getLogDelta(l)).toFixed(1)); });
    const defaultVal = Math.max(0, Math.min(c.max, Number(((baseScores[c.id] || 0) + deltaSum).toFixed(1))));
    let opts = '';
    for (let i = c.max; i >= 0; i = Number((i - 0.5).toFixed(1))) opts += '<option value="' + i + '" ' + (i === defaultVal ? 'selected' : '') + '>' + formatNum(i) + ' điểm</option>';
    let historyHtml = '';
    if (cLogs.length > 0) {
      const notes = cLogs.map(function(l) { const d = getLogDelta(l); return (d >= 0 ? '🟢 ' : '🔴 ') + '[' + escHtml(formatShortDate(l.Date)) + ' - ' + escHtml(l.Level || '') + ' (' + (d > 0 ? '+' + formatNum(d) : formatNum(d)) + 'đ)] ' + escHtml(l.Note); }).join(' | ');
      historyHtml = '<div style="margin-top:6px;font-size:12px;"><span class="tag-good">Nền: ' + baseScores[c.id] + 'đ</span> <span class="' + (deltaSum >= 0 ? 'tag-good' : 'tag-bad') + '">Biến động: ' + (deltaSum > 0 ? '+' + formatNum(deltaSum) : formatNum(deltaSum)) + 'đ</span><div style="color:var(--muted);margin-top:4px;">' + notes + '</div></div>';
    }
    return '<div class="crit-box glass-panel" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;"><div style="flex:1;min-width:240px;"><div class="crit-name">' + (idx + 1) + '. ' + escHtml(c.vi) + '</div><div style="font-size:12px;color:var(--muted);margin-top:2px;">' + escHtml(c.en) + ' • Chuẩn: ' + baseScores[c.id] + 'đ / Tối đa: <strong style="color:var(--accent-blue);">' + c.max + 'đ</strong></div>' + historyHtml + '</div><select class="crit-score-sel" data-cid="' + escHtml(c.id) + '" onchange="calcLiveScore()" style="width:130px;font-weight:700;border-color:var(--accent);text-align:center;">' + opts + '</select></div>';
  }).join('');
  calcLiveScore();
}

function calcLiveScore() {
  let total = 0; document.querySelectorAll('.crit-score-sel').forEach(function(s) { total += parseFloat(s.value) || 0; });
  total = Number(total.toFixed(1));
  if (document.getElementById('live-score')) document.getElementById('live-score').textContent = formatNum(total);
  const g = getGradeInfo(total), el = document.getElementById('live-group');
  if (el) { el.textContent = g.grade + ' - ' + g.def; el.style.color = g.color; }
}
/* === [KẾT THÚC KHỐI 21/40] === */


/* === [BẮT ĐẦU KHỐI 22/40: LƯU PHIẾU ĐÁNH GIÁ 12 TIÊU CHÍ LÊN SHEET] === */
async function saveEvaluationToSheet() {
  if (!checkPermission("ADMIN")) return;
  const emp = resolveEmployeeFromInput(document.getElementById('eval-emp-input') ? document.getElementById('eval-emp-input').value : "");
  const leader = document.getElementById('eval-leader') ? document.getElementById('eval-leader').value.trim() : "";
  const period = (document.getElementById('eval-year') ? document.getElementById('eval-year').value : "2026") + '-' + (document.getElementById('eval-month') ? document.getElementById('eval-month').value : "12");
  if (!emp || !leader) return alert("Vui lòng chọn Nhân viên và Leader đánh giá!");
  let scores = {}, totalScore = 0;
  document.querySelectorAll('.crit-score-sel').forEach(function(s) { const v = parseFloat(s.value) || 0; scores[s.getAttribute('data-cid')] = v; totalScore = Number((totalScore + v).toFixed(1)); });
  const g = getGradeInfo(totalScore);
  const record = { Timestamp: new Date().toISOString(), Period: period, Evaluator: leader, EmpID: emp.id, EmpName: emp.name, Area: emp.area, TotalScore: totalScore, Grade: g.grade, Definition: g.def, DetailsJSON: JSON.stringify(scores) };
  const res = await sendActionToSheet({ action: "save_evaluation", data: { period: period, evaluator: leader, empId: emp.id, empName: emp.name, area: emp.area, totalScore: totalScore, grade: g.grade, definition: g.def, scores: scores } });
  if (res.status === "success" || res.status === "local_only") {
    const idx = evaluations.findIndex(function(e) { return normalizePeriod(e.Period, e.Timestamp) === period && String(e.EmpID).trim() === String(emp.id).trim(); });
    if (idx >= 0) evaluations[idx] = record; else evaluations.unshift(record);
    localStorage.setItem('EVAL_LIST', JSON.stringify(evaluations));
    updateDashboard(); alert("✅ Đã lưu phiếu đánh giá [" + emp.id + "] " + emp.name + ": " + formatNum(totalScore) + "đ (" + g.grade + ")!");
  }
}
/* === [KẾT THÚC KHỐI 22/40] === */


/* === [BẮT ĐẦU KHỐI 23/40: ĐỒNG BỘ BỘ LỌC & ĐIỀU HƯỚNG GIỮA CÁC TAB] === */
function syncDetailPeriodFilter() {
  const dy = document.getElementById('detail-year'), dm = document.getElementById('detail-month');
  if (dy && document.getElementById('f-year')) document.getElementById('f-year').value = dy.value;
  if (dm && document.getElementById('f-month')) document.getElementById('f-month').value = dm.value;
  updateDashboard();
}

function syncDetailAreaFilter() {
  const ca = document.getElementById('col-f-area');
  if (ca && document.getElementById('f-line')) document.getElementById('f-line').value = ca.value;
  updateDashboard();
}

function clearSmartColumnFilters() {
  ['col-f-id', 'col-f-name', 'col-f-area', 'col-f-grade', 'col-f-sort', 'col-f-good', 'col-f-bad', 'dash-search', 'dash-group-select'].forEach(function(id) {
    const el = document.getElementById(id); if (el) el.value = "";
  });
  if (document.getElementById('f-line')) document.getElementById('f-line').value = "";
  selectedDetailEmpIds = new Array(0);
  updateDashboard();
}

function jumpToDetailByLine(lineName) {
  if (document.getElementById('f-line')) document.getElementById('f-line').value = lineName;
  selectedDetailEmpIds = new Array(0);
  if (document.getElementById('dash-group-select')) document.getElementById('dash-group-select').value = "";
  switchTab('detailreport', document.querySelectorAll('.pill-btn')[1]);
  updateDashboard();
}

function jumpToDetailForEmp(empId) {
  const cleanId = String(empId).trim();
  if (cleanId) selectedDetailEmpIds = [cleanId];
  if (document.getElementById('dash-group-select')) document.getElementById('dash-group-select').value = "";
  switchTab('detailreport', document.querySelectorAll('.pill-btn')[1]);
  updateDashboard();
}

function resetDashboardFilter() {
  if (document.getElementById('f-year')) document.getElementById('f-year').value = "";
  if (document.getElementById('f-month')) document.getElementById('f-month').value = "";
  if (document.getElementById('f-line')) document.getElementById('f-line').value = "";
  if (document.getElementById('dash-group-select')) document.getElementById('dash-group-select').value = "";
  if (document.getElementById('dash-search')) document.getElementById('dash-search').value = "";
  selectedDetailEmpIds = new Array(0); updateDashboard();
}

function filterDetailGrade(gradeCode) {
  selectedDetailEmpIds = new Array(0);
  if (document.getElementById('dash-group-select')) document.getElementById('dash-group-select').value = gradeCode;
  switchTab('detailreport', document.querySelectorAll('.pill-btn')[1]);
  updateDashboard();
}

function analyzeDetails(scoresObj) {
  const goods = new Array(0), bads = new Array(0);
  criteriaList.forEach(function(c) {
    const v = Number(scoresObj[c.id] !== undefined ? scoresObj[c.id] : -1);
    if (v < 0) return;
    if (v / c.max >= 0.8) goods.push({ id: c.id, vi: c.vi, v: v, max: c.max });
    else if (v / c.max <= 0.5) bads.push({ id: c.id, vi: c.vi, v: v, max: c.max });
  });
  return { scores: scoresObj, goods: goods, bads: bads };
}
/* === [KẾT THÚC KHỐI 23/40] === */


/* === [BẮT ĐẦU KHỐI 24/40: TÍNH TOÁN DASHBOARD, BẢNG CÔNG ĐOẠN & 6 THẺ KPI] === */
function updateDashboard() {
  const y = document.getElementById('f-year') ? document.getElementById('f-year').value : "";
  const m = document.getElementById('f-month') ? document.getElementById('f-month').value : "";
  const line = document.getElementById('f-line') ? document.getElementById('f-line').value : "";
  const groupSel = document.getElementById('dash-group-select') ? document.getElementById('dash-group-select').value : "";
  const keyword = document.getElementById('dash-search') ? document.getElementById('dash-search').value.toLowerCase() : "";

  const matchPeriod = function(periodRaw, dateRaw) {
    const p = normalizePeriod(periodRaw, dateRaw);
    if (!p) return !(y || m);
    if (y && m) return p === (y + '-' + m);
    if (y) return p.startsWith(y + '-');
    if (m) return p.endsWith('-' + m);
    return true;
  };

  const evalMap = {};
  evaluations.filter(function(ev) { return matchPeriod(ev.Period, ev.Timestamp); }).forEach(function(ev) {
    const id = String(ev.EmpID).trim().toLowerCase();
    if (!evalMap[id] || new Date(ev.Timestamp) > new Date(evalMap[id].Timestamp)) evalMap[id] = ev;
  });

  const logsFiltered = meritLogs.filter(function(l) { return matchPeriod(l.Period, l.Date); });
  const mergedEmpMap = new Map();
  employees.forEach(function(emp) {
    const k = String(emp.id).trim().toLowerCase();
    if (k) mergedEmpMap.set(k, { id: String(emp.id).trim(), name: emp.name, area: String(emp.area || '').trim() });
  });
  logsFiltered.forEach(function(l) {
    const k = String(l.EmpID).trim().toLowerCase();
    if (k && !mergedEmpMap.has(k)) mergedEmpMap.set(k, { id: String(l.EmpID).trim(), name: l.EmpName || l.EmpID, area: String(l.Area || '').trim() });
  });

  const allMerged = Array.from(mergedEmpMap.values()).map(function(emp) {
    const id = String(emp.id).trim(), idLow = id.toLowerCase(), ev = evalMap[idLow];
    const eLogs = logsFiltered.filter(function(l) { return String(l.EmpID).trim().toLowerCase() === idLow; });
    const comp = computeEmployeeScores(id, ev, eLogs);
    return Object.assign({}, emp, { isSpecial: Boolean(ev) || eLogs.length > 0, score: comp.total, scoresObj: comp.scores, gradeInfo: getGradeInfo(comp.total), evalData: ev || null, logs: eLogs });
  });

  const empAreas = Array.from(mergedEmpMap.values()).map(function(e) { return String(e.area || '').trim(); }).filter(Boolean);
  const lines = [...new Set(DEFAULT_AREAS.concat(empAreas))].sort();

  const lineStats = lines.map(function(l) {
    const sub = allMerged.filter(function(x) { return String(x.area).trim() === l; });
    const cA = sub.filter(function(x) { return x.gradeInfo.grade === 'A'; }).length;
    const cB = sub.filter(function(x) { return x.gradeInfo.grade === 'B'; }).length;
    const cC = sub.filter(function(x) { return x.gradeInfo.grade === 'C'; }).length;
    const cD = sub.filter(function(x) { return x.gradeInfo.grade === 'D'; }).length;
    const cE = sub.filter(function(x) { return x.gradeInfo.grade === 'E'; }).length;
    const sumS = sub.reduce(function(a, b) { return a + b.score; }, 0);
    return { line: l, total: sub.length, cA: cA, cB: cB, cC: cC, cD: cD, cE: cE, sumS: sumS, avgScore: sub.length ? (sumS / sub.length).toFixed(1) : "0.0" };
  });

  if (document.getElementById('line-table-body')) {
    document.getElementById('line-table-body').innerHTML = lineStats.map(function(st) {
      return '<tr class="row-hover" onclick="jumpToDetailByLine(\'' + escHtml(st.line) + '\')"><td><strong>' + escHtml(st.line) + '</strong></td><td class="tc">' + st.total + '</td><td class="tc" style="color:#10b981;font-weight:bold;">' + st.cA + '</td><td class="tc" style="color:#3b82f6;font-weight:bold;">' + st.cB + '</td><td class="tc" style="color:#8b5cf6;font-weight:bold;">' + st.cC + '</td><td class="tc" style="color:#f59e0b;font-weight:bold;">' + st.cD + '</td><td class="tc" style="color:#f43f5e;font-weight:bold;">' + st.cE + '</td><td class="tc" style="color:var(--accent-blue);font-weight:bold;">' + st.avgScore + '</td></tr>';
    }).join('');
  }

  const gTotal = lineStats.reduce(function(a, b) { return a + b.total; }, 0);
  const gA = lineStats.reduce(function(a, b) { return a + b.cA; }, 0), gB = lineStats.reduce(function(a, b) { return a + b.cB; }, 0);
  const gC = lineStats.reduce(function(a, b) { return a + b.cC; }, 0), gD = lineStats.reduce(function(a, b) { return a + b.cD; }, 0);
  const gE = lineStats.reduce(function(a, b) { return a + b.cE; }, 0), gSum = lineStats.reduce(function(a, b) { return a + b.sumS; }, 0);
  if (document.getElementById('line-table-foot')) {
    document.getElementById('line-table-foot').innerHTML = '<tr><td><strong>TỔNG CỘNG TOÀN BỘ</strong></td><td class="tc" style="color:var(--accent);">' + gTotal + '</td><td class="tc" style="color:#10b981;">' + gA + '</td><td class="tc" style="color:#3b82f6;">' + gB + '</td><td class="tc" style="color:#8b5cf6;">' + gC + '</td><td class="tc" style="color:#f59e0b;">' + gD + '</td><td class="tc" style="color:#f43f5e;">' + gE + '</td><td class="tc" style="color:var(--accent-blue);">' + (gTotal ? (gSum / gTotal).toFixed(1) : "0.0") + '</td></tr>';
  }

  const scopedList = line ? allMerged.filter(function(x) { return String(x.area).trim() === line; }) : allMerged;
  const totalEmp = scopedList.length || 1;
  const spCnt = scopedList.filter(function(x) { return x.isSpecial; }).length;
  const cntA = scopedList.filter(function(x) { return x.gradeInfo.grade === 'A'; }).length, cntB = scopedList.filter(function(x) { return x.gradeInfo.grade === 'B'; }).length;
  const cntC = scopedList.filter(function(x) { return x.gradeInfo.grade === 'C'; }).length, cntD = scopedList.filter(function(x) { return x.gradeInfo.grade === 'D'; }).length;
  const cntE = scopedList.filter(function(x) { return x.gradeInfo.grade === 'E'; }).length;

  if (document.getElementById('kpi-eval-special')) document.getElementById('kpi-eval-special').textContent = spCnt;
  if (document.getElementById('kpi-total-emp')) document.getElementById('kpi-total-emp').textContent = scopedList.length;
  if (document.getElementById('kpi-grade-a')) document.getElementById('kpi-grade-a').textContent = cntA;
  if (document.getElementById('kpi-grade-b')) document.getElementById('kpi-grade-b').textContent = cntB;
  if (document.getElementById('kpi-grade-c')) document.getElementById('kpi-grade-c').textContent = cntC;
  if (document.getElementById('kpi-grade-d')) document.getElementById('kpi-grade-d').textContent = cntD;
  if (document.getElementById('kpi-grade-e')) document.getElementById('kpi-grade-e').textContent = cntE;

  setRing('ring-special', scopedList.length ? Math.round((spCnt / totalEmp) * 100) : 0);
  setRing('ring-a', scopedList.length ? Math.round((cntA / totalEmp) * 100) : 0); setRing('ring-b', scopedList.length ? Math.round((cntB / totalEmp) * 100) : 0);
  setRing('ring-c', scopedList.length ? Math.round((cntC / totalEmp) * 100) : 0); setRing('ring-d', scopedList.length ? Math.round((cntD / totalEmp) * 100) : 0);
  setRing('ring-e', scopedList.length ? Math.round((cntE / totalEmp) * 100) : 0);

  renderTop10Tables(scopedList);
  renderDashboardDetailTable(scopedList, groupSel, keyword);
  ensureExternalLibsLoaded(function() { renderBellCurveChart(scopedList); renderDashboardCharts(lineStats, scopedList); renderDetailTabCharts(window._dashItems || new Array(0)); });
}
/* === [KẾT THÚC KHỐI 24/40] === */


/* === [BẮT ĐẦU KHỐI 25/40: TOP 10 NHÂN VIÊN ƯU ĐIỂM & KHUYẾT ĐIỂM] === */
function renderTop10Tables(scopedList) {
  const baseDefaults = getBaseCriteriaScores();
  let baseTotal = 0; criteriaList.forEach(function(c) { baseTotal += (Number(baseDefaults[c.id]) || 0); });
  baseTotal = Number(baseTotal.toFixed(1));

  const goodCandidates = scopedList.filter(function(x) { return x.score > baseTotal || x.logs.some(function(l) { return getLogDelta(l) > 0; }); })
    .sort(function(a, b) { return b.score !== a.score ? (b.score - a.score) : (b.logs.length - a.logs.length); }).slice(0, 10);
  const badCandidates = scopedList.filter(function(x) { return x.score < baseTotal || x.logs.some(function(l) { return getLogDelta(l) < 0; }); })
    .sort(function(a, b) { return a.score !== b.score ? (a.score - b.score) : (b.logs.length - a.logs.length); }).slice(0, 10);

  const goodBody = document.getElementById('top10-good-tbody');
  if (goodBody) {
    goodBody.innerHTML = goodCandidates.length === 0
      ? '<tr><td colspan="6" class="tc" style="color:var(--muted);padding:16px;">Chưa có nhân viên ưu điểm / điểm cao trong kỳ lọc này.</td></tr>'
      : goodCandidates.map(function(item, i) {
          let tags = item.logs.filter(function(l) { return getLogDelta(l) > 0; }).map(function(l) { return '<span class="tag-good">+' + formatNum(getLogDelta(l)) + 'đ ' + escHtml(l.CritName) + '</span>'; }).join('');
          if (!tags && item.evalData) tags = analyzeDetails(item.scoresObj).goods.slice(0, 2).map(function(g) { return '<span class="tag-good">' + escHtml(g.vi) + '</span>'; }).join('');
          return '<tr class="row-hover" onclick="jumpToDetailForEmp(\'' + escHtml(item.id) + '\')"><td class="tc"><strong>' + (i + 1) + '</strong></td><td><strong>' + escHtml(item.id) + '</strong></td><td><strong>' + escHtml(item.name) + '</strong></td><td>' + escHtml(item.area) + '</td><td class="tc"><strong style="color:#10b981;">' + formatNum(item.score) + 'đ</strong></td><td>' + (tags || '-') + '</td></tr>';
        }).join('');
  }

  const badBody = document.getElementById('top10-bad-tbody');
  if (badBody) {
    badBody.innerHTML = badCandidates.length === 0
      ? '<tr><td colspan="6" class="tc" style="color:var(--muted);padding:16px;">Không có nhân viên vi phạm / điểm thấp trong kỳ lọc này.</td></tr>'
      : badCandidates.map(function(item, i) {
          let tags = item.logs.filter(function(l) { return getLogDelta(l) < 0; }).map(function(l) { return '<span class="tag-bad">' + formatNum(getLogDelta(l)) + 'đ ' + escHtml(l.CritName) + '</span>'; }).join('');
          if (!tags && item.evalData) tags = analyzeDetails(item.scoresObj).bads.slice(0, 2).map(function(b) { return '<span class="tag-bad">' + escHtml(b.vi) + '</span>'; }).join('');
          return '<tr class="row-hover" onclick="jumpToDetailForEmp(\'' + escHtml(item.id) + '\')"><td class="tc"><strong>' + (i + 1) + '</strong></td><td><strong>' + escHtml(item.id) + '</strong></td><td><strong>' + escHtml(item.name) + '</strong></td><td>' + escHtml(item.area) + '</td><td class="tc"><strong style="color:#f43f5e;">' + formatNum(item.score) + 'đ</strong></td><td>' + (tags || '-') + '</td></tr>';
        }).join('');
  }
}
/* === [KẾT THÚC KHỐI 25/40] === */


/* === [BẮT ĐẦU KHỐI 26/40: THẺ CHIP CHỌN NHIỀU NV & LỌC BẢNG CHI TIẾT] === */
function showDetailMultiSuggest() {
  const inp = document.getElementById('dash-search'), box = document.getElementById('dash-emp-suggest');
  if (!inp || !box) return;
  const kw = inp.value.trim().toLowerCase();
  const matched = employees.filter(function(e) { return !kw || String(e.id).toLowerCase().includes(kw) || String(e.name).toLowerCase().includes(kw); }).slice(0, 25);
  box.innerHTML = matched.length === 0
    ? '<div class="suggest-item" style="color:var(--muted);">Không tìm thấy nhân viên</div>'
    : matched.map(function(e) {
        const isPicked = selectedDetailEmpIds.includes(String(e.id).trim());
        return '<div class="suggest-item" onmousedown="togglePickDetailEmp(\'' + escHtml(e.id) + '\')">' + (isPicked ? '✅ ' : '➕ ') + '<strong style="color:var(--accent);">[' + escHtml(e.id) + ']</strong> ' + escHtml(e.name) + ' <small style="color:var(--muted);">(' + escHtml(e.area) + ')</small></div>';
      }).join('');
  box.style.display = 'block';
  updateDashboard();
}

function togglePickDetailEmp(empId) {
  const cleanId = String(empId).trim(), idx = selectedDetailEmpIds.indexOf(cleanId);
  if (idx >= 0) selectedDetailEmpIds.splice(idx, 1); else selectedDetailEmpIds.push(cleanId);
  if (document.getElementById('dash-search')) document.getElementById('dash-search').value = "";
  if (document.getElementById('dash-emp-suggest')) document.getElementById('dash-emp-suggest').style.display = 'none';
  updateDashboard();
}
function clearAllPickedEmps() { selectedDetailEmpIds = new Array(0); if (document.getElementById('dash-search')) document.getElementById('dash-search').value = ""; updateDashboard(); }

function renderSelectedEmpChips() {
  const wrap = document.getElementById('selected-emp-chips');
  if (!wrap) return;
  if (selectedDetailEmpIds.length === 0) { wrap.innerHTML = ""; return; }
  wrap.innerHTML = selectedDetailEmpIds.map(function(id) {
    const emp = employees.find(function(e) { return String(e.id).trim() === id; });
    return '<span class="emp-chip">' + escHtml(emp ? ('[' + emp.id + '] ' + emp.name) : ('[' + id + ']')) + ' <button onclick="togglePickDetailEmp(\'' + escHtml(id) + '\')">×</button></span>';
  }).join('') + '<button class="btn-clear-filter" style="padding:3px 10px;font-size:11.5px;" onclick="clearAllPickedEmps()">Xóa tất cả chọn</button>';
}

function renderDashboardDetailTable(scopedList, groupSel, keyword) {
  renderSelectedEmpChips();
  const fy = document.getElementById('f-year'), fm = document.getElementById('f-month'), fl = document.getElementById('f-line');
  if (fy && document.getElementById('detail-year')) document.getElementById('detail-year').value = fy.value;
  if (fm && document.getElementById('detail-month')) document.getElementById('detail-month').value = fm.value;
  const colAreaSel = document.getElementById('col-f-area');
  if (colAreaSel) {
    const empAreas = employees.map(function(e) { return String(e.area || '').trim(); }).filter(Boolean);
    const lines = [...new Set(DEFAULT_AREAS.concat(empAreas))].sort();
    const curArea = fl ? fl.value : colAreaSel.value;
    colAreaSel.innerHTML = '<option value="">Tất cả line</option>' + lines.map(function(l) { return '<option value="' + escHtml(l) + '" ' + (l === curArea ? 'selected' : '') + '>' + escHtml(l) + '</option>'; }).join('');
  }

  let tableList = scopedList.slice();
  if (selectedDetailEmpIds.length > 0) tableList = tableList.filter(function(x) { return selectedDetailEmpIds.includes(String(x.id).trim()); });
  else {
    if (groupSel === 'SPECIAL') tableList = tableList.filter(function(x) { return x.isSpecial; });
    else if (groupSel) tableList = tableList.filter(function(x) { return x.gradeInfo.grade === groupSel; });
    if (keyword) tableList = tableList.filter(function(x) { return String(x.id).toLowerCase().includes(keyword) || String(x.name).toLowerCase().includes(keyword) || String(x.area).toLowerCase().includes(keyword); });
  }

  const cId = (document.getElementById('col-f-id') ? document.getElementById('col-f-id').value : '').trim().toLowerCase();
  const cName = (document.getElementById('col-f-name') ? document.getElementById('col-f-name').value : '').trim().toLowerCase();
  const cGood = (document.getElementById('col-f-good') ? document.getElementById('col-f-good').value : '').trim().toLowerCase();
  const cBad = (document.getElementById('col-f-bad') ? document.getElementById('col-f-bad').value : '').trim().toLowerCase();
  const cSort = document.getElementById('col-f-sort') ? document.getElementById('col-f-sort').value : '';

  if (cId) tableList = tableList.filter(function(x) { return String(x.id).toLowerCase().includes(cId); });
  if (cName) tableList = tableList.filter(function(x) { return String(x.name).toLowerCase().includes(cName); });
  if (cGood) tableList = tableList.filter(function(x) { return x.logs.some(function(l) { return getLogDelta(l) > 0 && (String(l.CritName).toLowerCase().includes(cGood) || String(l.Level).toLowerCase().includes(cGood)); }); });
  if (cBad) tableList = tableList.filter(function(x) { return x.logs.some(function(l) { return getLogDelta(l) <= 0 && (String(l.CritName).toLowerCase().includes(cBad) || String(l.Level).toLowerCase().includes(cBad)); }); });
  if (cSort === 'DESC') tableList.sort(function(a, b) { return b.score - a.score; });
  else if (cSort === 'ASC') tableList.sort(function(a, b) { return a.score - b.score; });

  if (document.getElementById('detail-report-count')) document.getElementById('detail-report-count').textContent = tableList.length;
  window._dashItems = tableList;
  const tbody = document.getElementById('emp-detail-tbody');
  if (!tbody) return;
  tbody.innerHTML = tableList.length === 0
    ? '<tr><td colspan="8" class="tc" style="color:var(--muted);padding:20px;">Không có nhân viên nào khớp điều kiện lọc.</td></tr>'
    : tableList.map(function(item, i) {
        let goodTags = '', badTags = '';
        const minusCount = item.logs.filter(function(l) { return getLogDelta(l) < 0; }).length;
        if (minusCount >= 2) badTags += '<span class="tag-bad">⚠️ Cảnh báo (' + minusCount + ' lỗi)</span>';
        item.logs.forEach(function(l) {
          const d = getLogDelta(l), prodNote = String(l.DeductProd || "Không").trim() === "Có" ? " [Trừ NS]" : "";
          if (d > 0) goodTags += '<span class="tag-good">🟢 ' + escHtml(l.Level || 'Ưu') + ' (+' + formatNum(d) + 'đ)</span>';
          else badTags += '<span class="tag-bad">🔴 ' + escHtml(l.Level || 'Nhắc') + ' (' + formatNum(d) + 'đ)' + prodNote + '</span>';
        });
        if (item.evalData) {
          const an = analyzeDetails(item.scoresObj);
          goodTags += an.goods.map(function(g) { return '<span class="tag-good">' + escHtml(g.vi) + ' (' + formatNum(g.v) + '/' + g.max + ')</span>'; }).join('');
          badTags += an.bads.map(function(b) { return '<span class="tag-bad">' + escHtml(b.vi) + ' (' + formatNum(b.v) + '/' + b.max + ')</span>'; }).join('');
        }
        return '<tr class="row-hover" onclick="openEmpModal(' + i + ')"><td><strong>' + escHtml(item.id) + '</strong></td><td><strong>' + escHtml(item.name) + '</strong></td><td>' + escHtml(item.area) + '</td><td><strong style="color:' + item.gradeInfo.color + ';">' + item.gradeInfo.grade + '</strong> - ' + item.gradeInfo.def + (item.isSpecial ? '' : ' <small style="color:var(--muted)">(Mặc định)</small>') + '</td><td><strong style="color:var(--accent-blue)">' + formatNum(item.score) + 'đ</strong></td><td>' + (goodTags || '<span style="color:var(--muted)">-</span>') + '</td><td>' + (badTags || '<span style="color:var(--muted)">-</span>') + '</td><td><button class="btn-action" style="padding:4px 10px;font-size:12px;">🔍 Xem</button></td></tr>';
      }).join('');
}

function exportDetailReportExcel() {
  const list = window._dashItems || new Array(0);
  if (list.length === 0) return alert("Không có dữ liệu để xuất Excel!");
  const rows = list.map(function(item, idx) {
    return { "STT": idx + 1, "Mã NV": item.id, "Họ Tên": item.name, "Công đoạn": item.area, "Tổng điểm": item.score, "Xếp loại": item.gradeInfo.grade + " - " + item.gradeInfo.def };
  });
  const ws = XLSX.utils.json_to_sheet(rows), wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "BaoCaoNangLuc");
  XLSX.writeFile(wb, "Bao_Cao_Nang_Luc_NV.xlsx");
}

function setRing(id, pct) { const el = document.getElementById(id); if (el) { el.style.setProperty('--p', pct); if (el.querySelector('span')) el.querySelector('span').textContent = pct + '%'; } }
/* === [KẾT THÚC KHỐI 26/40] === */


/* === [BẮT ĐẦU KHỐI 27/40: BIỂU ĐỒ BELL CURVE & 3 BIỂU ĐỒ DASHBOARD] === */
function renderBellCurveChart(scopedList) {
  const canvas = document.getElementById('bellCurveChart');
  if (!canvas || typeof Chart === 'undefined') return;
  const isDark = document.body.classList.contains('dark-mode'), txtColor = isDark ? '#faf5ff' : '#1e293b', gridColor = isDark ? 'rgba(192, 132, 252, 0.14)' : 'rgba(15, 23, 42, 0.08)';
  const totalEmp = scopedList.length || 1;
  const actualPcts = BELL_CURVE_CONFIG.map(function(cfg) { const cnt = scopedList.filter(function(x) { return x.gradeInfo.grade === cfg.grade; }).length; return scopedList.length ? Number(((cnt / totalEmp) * 100).toFixed(1)) : 0; });
  if (bellChartInst) bellChartInst.destroy();
  bellChartInst = new Chart(canvas, {
    type: 'line',
    data: {
      labels: BELL_CURVE_CONFIG.map(function(c) { return 'Grade ' + c.grade + ' (' + c.scoreLabel + ')'; }),
      datasets: [
        { label: '% Thực tế đạt được', data: actualPcts, borderColor: isDark ? '#d946ef' : '#7c3aed', backgroundColor: isDark ? 'rgba(217, 70, 239, 0.2)' : 'rgba(124, 58, 237, 0.18)', borderWidth: 3, pointBackgroundColor: BELL_CURVE_CONFIG.map(function(c) { return c.color; }), pointRadius: 6, fill: true, tension: 0.4 },
        { label: '% Chuẩn Bell Curve mục tiêu', data: BELL_CURVE_CONFIG.map(function(c) { return c.targetPct; }), borderColor: '#10b981', borderDash: new Array(6, 6), borderWidth: 2, pointRadius: 4, fill: false, tension: 0.4 }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false, scales: { x: { grid: { display: false }, ticks: { color: txtColor, font: { size: 12, weight: '600' } } }, y: { beginAtZero: true, max: 100, grid: { color: gridColor }, ticks: { color: txtColor, callback: function(v) { return v + '%'; } } } }, plugins: { legend: { position: 'top', labels: { color: txtColor, font: { size: 12, weight: '600' } } } } }
  });
}

function renderDashboardCharts(lineStats, scopedList) {
  if (typeof Chart === 'undefined') return;
  const isDark = document.body.classList.contains('dark-mode'), txtColor = isDark ? '#faf5ff' : '#1e293b', gridColor = isDark ? 'rgba(192, 132, 252, 0.14)' : 'rgba(15, 23, 42, 0.08)', totalAll = scopedList.length || 1;
  const cBar = document.getElementById('lineBarChart');
  if (cBar) {
    if (barChartInst) barChartInst.destroy();
    barChartInst = new Chart(cBar, {
      type: 'bar',
      data: {
        labels: lineStats.map(function(s) { return s.line; }),
        datasets: [
          { label: 'A', data: lineStats.map(function(s) { return s.cA; }), backgroundColor: '#10b981', borderRadius: 4 },
          { label: 'B', data: lineStats.map(function(s) { return s.cB; }), backgroundColor: '#3b82f6', borderRadius: 4 },
          { label: 'C', data: lineStats.map(function(s) { return s.cC; }), backgroundColor: '#8b5cf6', borderRadius: 4 },
          { label: 'D', data: lineStats.map(function(s) { return s.cD; }), backgroundColor: '#f59e0b', borderRadius: 4 },
          { label: 'E', data: lineStats.map(function(s) { return s.cE; }), backgroundColor: '#f43f5e', borderRadius: 4 }
        ]
      },
      options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, scales: { x: { stacked: true, grid: { color: gridColor }, ticks: { color: txtColor } }, y: { stacked: true, grid: { display: false }, ticks: { color: txtColor } } }, plugins: { legend: { position: 'top', labels: { color: txtColor, boxWidth: 12 } } } }
    });
  }

  const cDonut = document.getElementById('statusDonutChart');
  if (cDonut) {
    const gradeCounts = BELL_CURVE_CONFIG.map(function(cfg) { return scopedList.filter(function(x) { return x.gradeInfo.grade === cfg.grade; }).length; });
    if (donutChartInst) donutChartInst.destroy();
    donutChartInst = new Chart(cDonut, {
      type: 'doughnut',
      data: { labels: BELL_CURVE_CONFIG.map(function(c, idx) { return c.grade + ' (' + gradeCounts[idx] + ' - ' + ((gradeCounts[idx] / totalAll) * 100).toFixed(0) + '%)'; }), datasets: [{ data: gradeCounts, backgroundColor: BELL_CURVE_CONFIG.map(function(c) { return c.color; }), borderWidth: 2, borderColor: isDark ? '#1c0b3b' : '#ffffff' }] },
      options: { cutout: '64%', responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: txtColor, boxWidth: 12, padding: 10 } } } }
    });
  }

  const cWeak = document.getElementById('weakCriteriaChart');
  if (cWeak) {
    const weakCounts = {}; criteriaList.forEach(function(c) { weakCounts[c.vi] = 0; });
    scopedList.forEach(function(item) {
      if (item.evalData) analyzeDetails(item.scoresObj).bads.forEach(function(b) { weakCounts[b.vi] = (weakCounts[b.vi] || 0) + 1; });
      item.logs.filter(function(l) { return getLogDelta(l) < 0; }).forEach(function(l) { if (weakCounts[l.CritName] !== undefined) weakCounts[l.CritName] += 1; });
    });
    const sortedWeak = Object.entries(weakCounts).sort(function(a, b) { return b[1] - a[1]; }).slice(0, 5);
    if (weakChartInst) weakChartInst.destroy();
    weakChartInst = new Chart(cWeak, {
      type: 'bar',
      data: { labels: sortedWeak.map(function(x) { return x[0].length > 22 ? (x[0].substring(0, 22) + '...') : x[0]; }), datasets: [{ label: 'Số lượt', data: sortedWeak.map(function(x) { return x[1]; }), backgroundColor: '#f43f5e', borderRadius: 6, barThickness: 18 }] },
      options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, scales: { x: { grid: { color: gridColor }, ticks: { color: txtColor, stepSize: 1 } }, y: { grid: { display: false }, ticks: { color: txtColor } } }, plugins: { legend: { display: false } } }
    });
  }
}
/* === [KẾT THÚC KHỐI 27/40] === */

/* === [BẮT ĐẦU KHỐI 28/40: BIỂU ĐỒ RADAR CHÚ THÍCH TRÁI & CỘT CÓ HIỆN SỐ] === */
const barValueLabelPlugin = {
  id: 'barValueLabelPlugin',
  afterDatasetsDraw: function(chart) {
    const ctx = chart.ctx;
    const isDark = document.body.classList.contains('dark-mode');
    ctx.save();
    ctx.font = '700 12px Segoe UI, system-ui, sans-serif';
    ctx.fillStyle = isDark ? '#faf5ff' : '#1e293b';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    chart.data.datasets.forEach(function(ds, dsIdx) {
      const meta = chart.getDatasetMeta(dsIdx);
      if (meta.hidden) return;
      meta.data.forEach(function(bar, i) {
        const val = ds.data[i];
        if (val === null || val === undefined) return;
        ctx.fillText(String(val), bar.x, bar.y - 4);
      });
    });
    ctx.restore();
  }
};

function renderDetailTabCharts(tableList) {
  if (typeof Chart === 'undefined') return;
  const isDark = document.body.classList.contains('dark-mode'), txtColor = isDark ? '#faf5ff' : '#1e293b', gridColor = isDark ? 'rgba(192, 132, 252, 0.16)' : 'rgba(15, 23, 42, 0.08)';
  const cRadar = document.getElementById('detailRadarChart');
  if (cRadar) {
    const labels = criteriaList.map(function(c, i) { return 'C' + (i + 1); });
    const avgPcts = criteriaList.map(function(c) {
      if (!tableList.length) return 60;
      const sum = tableList.reduce(function(acc, item) { return acc + ((item.scoresObj && item.scoresObj[c.id] !== undefined ? Number(item.scoresObj[c.id]) : Math.round(c.max * 0.6)) / c.max) * 100; }, 0);
      return Number((sum / tableList.length).toFixed(1));
    });
    if (detailRadarInst) detailRadarInst.destroy();
    detailRadarInst = new Chart(cRadar, {
      type: 'radar',
      data: { labels: labels, datasets: [{ label: '% Trung bình nhóm lọc', data: avgPcts, borderColor: '#7c3aed', backgroundColor: 'rgba(124, 58, 237, 0.22)', borderWidth: 2.5 }, { label: '% Chuẩn (60%)', data: labels.map(function() { return 60; }), borderColor: '#10b981', borderDash: new Array(4, 4), borderWidth: 1.5, pointRadius: 0, fill: false }] },
      options: { responsive: true, maintainAspectRatio: false, scales: { r: { beginAtZero: true, max: 100, ticks: { display: false }, grid: { color: gridColor }, pointLabels: { color: txtColor, font: { size: 11.5, weight: '600' } } } }, plugins: { legend: { position: 'left', align: 'center', labels: { color: txtColor, boxWidth: 12, padding: 14, font: { size: 12, weight: '600' } } } } }
    });
  }
  const cBar = document.getElementById('detailGradeBarChart');
  if (cBar) {
    const counts = BELL_CURVE_CONFIG.map(function(g) { return tableList.filter(function(x) { return x.gradeInfo.grade === g.grade; }).length; });
    if (detailGradeBarInst) detailGradeBarInst.destroy();
    detailGradeBarInst = new Chart(cBar, {
      type: 'bar',
      plugins: [barValueLabelPlugin],
      data: { labels: BELL_CURVE_CONFIG.map(function(g) { return 'Grade ' + g.grade; }), datasets: [{ label: 'Số NV', data: counts, backgroundColor: BELL_CURVE_CONFIG.map(function(g) { return g.color; }), borderRadius: 6, barThickness: 26 }] },
      options: { responsive: true, maintainAspectRatio: false, layout: { padding: { top: 22 } }, scales: { x: { grid: { display: false }, ticks: { color: txtColor } }, y: { beginAtZero: true, grace: '12%', grid: { color: gridColor }, ticks: { color: txtColor, stepSize: 1 } } }, plugins: { legend: { display: false } } }
    });
  }
}

function renderMeritTabCharts(list) {
  if (typeof Chart === 'undefined') return;
  const isDark = document.body.classList.contains('dark-mode'), txtColor = isDark ? '#faf5ff' : '#1e293b', gridColor = isDark ? 'rgba(192, 132, 252, 0.16)' : 'rgba(15, 23, 42, 0.08)';
  const cTrend = document.getElementById('meritTrendChart');
  if (cTrend) {
    const dateMap = {};
    list.forEach(function(l) { const d = formatShortDate(l.Date); if (!d) return; if (!dateMap[d]) dateMap[d] = { plus: 0, minus: 0 }; if (l.Type === 'PLUS') dateMap[d].plus += 1; else dateMap[d].minus += 1; });
    const dates = Object.keys(dateMap).sort().slice(-10);
    if (meritTrendInst) meritTrendInst.destroy();
    meritTrendInst = new Chart(cTrend, {
      type: 'bar',
      data: { labels: dates.length ? dates : ['Chưa có dữ liệu'], datasets: [{ label: '🟢 Ưu điểm', data: dates.map(function(d) { return dateMap[d].plus; }), backgroundColor: '#10b981', borderRadius: 5 }, { label: '🔴 Nhược điểm', data: dates.map(function(d) { return dateMap[d].minus; }), backgroundColor: '#f43f5e', borderRadius: 5 }] },
      options: { responsive: true, maintainAspectRatio: false, scales: { x: { grid: { display: false }, ticks: { color: txtColor } }, y: { beginAtZero: true, grid: { color: gridColor }, ticks: { color: txtColor, stepSize: 1 } } }, plugins: { legend: { position: 'bottom', labels: { color: txtColor, boxWidth: 10 } } } }
    });
  }
  const cDonut = document.getElementById('meritDonutChart');
  if (cDonut) {
    const plusCnt = list.filter(function(l) { return l.Type === 'PLUS'; }).length;
    const minusNoProd = list.filter(function(l) { return l.Type !== 'PLUS' && String(l.DeductProd || 'Không') !== 'Có'; }).length;
    const minusWithProd = list.filter(function(l) { return l.Type !== 'PLUS' && String(l.DeductProd || 'Không') === 'Có'; }).length;
    if (meritDonutInst) meritDonutInst.destroy();
    meritDonutInst = new Chart(cDonut, {
      type: 'doughnut',
      data: { labels: ['🟢 Ưu điểm (' + plusCnt + ')', '🟠 Nhược - Không trừ NS (' + minusNoProd + ')', '🔴 Nhược - Có trừ NS (' + minusWithProd + ')'], datasets: [{ data: [plusCnt, minusNoProd, minusWithProd], backgroundColor: ['#10b981', '#f59e0b', '#f43f5e'], borderWidth: 2, borderColor: isDark ? '#1c0b3b' : '#ffffff' }] },
      options: { cutout: '65%', responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: txtColor, boxWidth: 11 } } } }
    });
  }
}
/* === [KẾT THÚC KHỐI 28/40] === */


/* === [BẮT ĐẦU KHỐI 29/40: MODAL BẢNG ĐỐI CHIẾU 12 HẠNG MỤC] === */
function openEmpModal(idx) {
  currentModalEmpIdx = idx;
  const item = window._dashItems[idx]; if (!item) return;
  const periodLabel = (document.getElementById('f-year') && document.getElementById('f-year').value ? document.getElementById('f-year').value : 'Tất cả năm') + ' / ' + (document.getElementById('f-month') && document.getElementById('f-month').value ? ('Tháng ' + document.getElementById('f-month').value) : 'Tất cả tháng');
  if (document.getElementById('m-title')) document.getElementById('m-title').textContent = '[' + item.id + '] ' + item.name;
  if (document.getElementById('m-subtitle')) document.getElementById('m-subtitle').textContent = 'Công đoạn: ' + item.area + '  •  Kỳ đánh giá: ' + periodLabel;

  const plusTotal = item.logs.filter(function(l) { return getLogDelta(l) > 0; }).reduce(function(a, b) { return a + getLogDelta(b); }, 0);
  const minusTotal = item.logs.filter(function(l) { return getLogDelta(l) < 0; }).reduce(function(a, b) { return a + getLogDelta(b); }, 0);
  if (document.getElementById('m-summary')) {
    document.getElementById('m-summary').innerHTML =
      '<div>Tổng điểm: <strong style="color:var(--accent-blue);font-size:17px;">' + formatNum(item.score) + '/100</strong></div>' +
      '<div>Phân loại: <strong style="color:' + item.gradeInfo.color + ';">' + item.gradeInfo.grade + ' - ' + item.gradeInfo.def + '</strong></div>' +
      '<div>Cộng / Trừ kỳ này: <strong style="color:#10b981;">+' + formatNum(plusTotal) + 'đ</strong> / <strong style="color:#f43f5e;">' + formatNum(minusTotal) + 'đ</strong></div>';
  }

  const baseDefaults = getBaseCriteriaScores();
  const tableRows = criteriaList.map(function(c, i) {
    const baseV = baseDefaults[c.id] !== undefined ? Number(baseDefaults[c.id]) : 0;
    const actualV = item.scoresObj[c.id] !== undefined ? Number(item.scoresObj[c.id]) : baseV;
    const diff = Number((actualV - baseV).toFixed(1));
    const diffHtml = diff > 0 ? '<span class="tag-good">+' + formatNum(diff) + 'đ</span>' : (diff < 0 ? '<span class="tag-bad">' + formatNum(diff) + 'đ</span>' : '0đ');
    const cLogs = item.logs.filter(function(l) { return l.CritID === c.id; });
    const noteText = cLogs.length > 0 ? cLogs.map(function(l) { return '[' + formatShortDate(l.Date) + '] ' + l.Note; }).join('; ') : '<span style="color:var(--muted);">Đạt chuẩn mặc định</span>';
    return '<tr><td class="tc"><strong>' + (i + 1) + '</strong></td><td><strong>' + escHtml(c.vi) + '</strong><br><small style="color:var(--muted);">' + escHtml(c.en) + '</small></td><td class="tc">' + formatNum(baseV) + 'đ</td><td class="tc">' + diffHtml + '</td><td class="tc"><strong style="color:var(--accent-blue);">' + formatNum(actualV) + '</strong> / ' + c.max + 'đ</td><td>' + noteText + '</td></tr>';
  }).join('');

  if (document.getElementById('m-body')) {
    document.getElementById('m-body').innerHTML =
      '<div class="table-scroll" style="border:1px solid var(--input-border);border-radius:10px;margin-bottom:10px;"><table style="min-width:580px;"><thead><tr><th class="tc">#</th><th>Hạng mục</th><th class="tc">Nền</th><th class="tc">+/-</th><th class="tc">Thực tế</th><th>Ghi chú</th></tr></thead><tbody>' + tableRows + '</tbody></table></div>' +
      '<div style="text-align:center;margin-top:8px;"><button class="btn-primary-action" onclick="closeEmpModal(); openEvaluateForEmp(\'' + escHtml(item.id) + '\')">🔐 Mở phiếu chấm điểm chi tiết (Yêu cầu mật khẩu)</button></div>';
  }
  if (document.getElementById('emp-modal')) document.getElementById('emp-modal').classList.add('open');
}

function closeEmpModal(e) { if (!e || e.target.id === 'emp-modal') { if (document.getElementById('emp-modal')) document.getElementById('emp-modal').classList.remove('open'); } }
function openEvaluateForEmp(empId) {
  openEvaluateTab(document.querySelectorAll('.pill-btn')[3]);
  if (!isLeaderUnlocked && !isAdminUnlocked) return;
  if (document.getElementById('eval-line')) document.getElementById('eval-line').value = '';
  const emp = employees.find(function(e) { return String(e.id) === String(empId); });
  if (document.getElementById('eval-emp-input')) document.getElementById('eval-emp-input').value = emp ? ('[' + emp.id + '] ' + emp.name + ' (' + emp.area + ')') : empId;
  loadExistingEvalIfAny();
}
/* === [KẾT THÚC KHỐI 29/40] === */


/* === [BẮT ĐẦU KHỐI 30/40: POPUP TIẾN TRÌNH NĂNG LỰC & CẢNH BÁO TỰ ĐỘNG] === */
function switchToRoadmapFromModal() { if (currentModalEmpIdx >= 0) { closeEmpModal(); openRoadmapModal(currentModalEmpIdx); } }
function switchToDetailFromRoadmap() { if (currentModalEmpIdx >= 0) { closeRoadmapModal(); openEmpModal(currentModalEmpIdx); } }
function closeRoadmapModal(e) { if (!e || e.target.id === 'roadmap-modal') { const el = document.getElementById('roadmap-modal'); if (el) el.classList.remove('open'); } }
function onRoadmapRangeChange() {
  const fEl = document.getElementById('rm-from-date'), tEl = document.getElementById('rm-to-date');
  const f = fEl ? fEl.value : "", t = tEl ? tEl.value : "";
  if (f && t && f <= t && currentModalEmpIdx >= 0) openRoadmapModal(currentModalEmpIdx, f, t);
}

function openRoadmapModal(idx, customFrom, customTo) {
  const list = window._dashItems || new Array(0), item = list[idx];
  if (!item) return;
  currentModalEmpIdx = idx;
  if (document.getElementById('rm-title')) document.getElementById('rm-title').textContent = '📈 Tiến Trình Năng Lực Theo Ngày: [' + item.id + '] ' + item.name;
  if (document.getElementById('rm-subtitle')) document.getElementById('rm-subtitle').textContent = 'Công đoạn: ' + item.area + '  •  Điểm hiện tại: ' + formatNum(item.score) + '/100 (' + item.gradeInfo.grade + ' - ' + item.gradeInfo.def + ')';

  const empIdLow = String(item.id).trim().toLowerCase();
  const allEmpLogs = meritLogs.filter(function(l) { return String(l.EmpID).trim().toLowerCase() === empIdLow; }).slice().sort(function(a, b) { return formatShortDate(a.Date).localeCompare(formatShortDate(b.Date)); });
  const allEmpEvals = evaluations.filter(function(ev) { return String(ev.EmpID).trim().toLowerCase() === empIdLow; }).slice().sort(function(a, b) { return normalizePeriod(a.Period, a.Timestamp).localeCompare(normalizePeriod(b.Period, b.Timestamp)); });
  const allEmpTransfers = (transferLogs || new Array(0)).filter(function(t) { return String(t.EmpID).trim().toLowerCase() === empIdLow; });

  const fy = document.getElementById('f-year') ? document.getElementById('f-year').value : '2026';
  const fm = document.getElementById('f-month') ? document.getElementById('f-month').value : '12';
  let defaultFrom = (fy || '2026') + '-' + (fm || '01') + '-01', defaultTo = (fy || '2026') + '-' + (fm || '12') + '-31';
  if (!customFrom && allEmpLogs.length > 0 && formatShortDate(allEmpLogs[0].Date) < defaultFrom) defaultFrom = formatShortDate(allEmpLogs[0].Date);
  if (!customTo && allEmpLogs.length > 0 && formatShortDate(allEmpLogs[allEmpLogs.length - 1].Date) > defaultTo) defaultTo = formatShortDate(allEmpLogs[allEmpLogs.length - 1].Date);

  const stages = [
    { grade: 'E', name: 'Cần cải thiện', range: '< 50đ', color: '#f43f5e' },
    { grade: 'D', name: 'Tiệm cận chuẩn', range: '50–59.5đ', color: '#f59e0b' },
    { grade: 'C', name: 'Đạt chuẩn', range: '60–69.5đ', color: '#8b5cf6' },
    { grade: 'B', name: 'Khá / Tốt', range: '70–79.5đ', color: '#3b82f6' },
    { grade: 'A', name: 'Xuất sắc', range: '≥ 80đ', color: '#10b981' }
  ];
  const curIdx = stages.findIndex(function(s) { return s.grade === item.gradeInfo.grade; });
  const stageBarHtml = '<div class="rm-stage-bar">' + stages.map(function(st, sIdx) {
    const cls = sIdx === curIdx ? 'rm-stage-step current' : (sIdx < curIdx ? 'rm-stage-step passed' : 'rm-stage-step');
    return '<div class="' + cls + '"><div class="rm-stage-code" style="color:' + st.color + ';">Grade ' + st.grade + '</div><div class="rm-stage-name">' + st.name + '</div><div class="rm-stage-range">' + st.range + '</div>' + (sIdx === curIdx ? '<div style="font-size:10px;font-weight:800;color:var(--accent);margin-top:2px;">📍 HIỆN TẠI</div>' : '') + '</div>';
  }).join('') + '</div>';

  const minusLogs = allEmpLogs.filter(function(l) { return getLogDelta(l) < 0; }), plusLogs = allEmpLogs.filter(function(l) { return getLogDelta(l) > 0; });
  let alertClass = 'rm-alert-good', alertTitle = '✅ Trạng thái năng lực ổn định / Tích cực', alertsList = new Array(0);
  if (item.score < 50) { alertClass = 'rm-alert-danger'; alertTitle = '🚨 CẢNH BÁO ĐỎ: Nhóm Grade E (< 50đ)'; alertsList.push('Điểm hiện tại (' + formatNum(item.score) + 'đ) thấp hơn mức tối thiểu. Cần kèm cặp trực tiếp tại chuyền.'); }
  else if (item.score < 60) { alertClass = 'rm-alert-warn'; alertTitle = '⚠️ CẢNH BÁO VÀNG: Dưới mức chuẩn (Grade D)'; alertsList.push('Còn thiếu ' + formatNum(Number((60 - item.score).toFixed(1))) + 'đ để đạt mốc chuẩn Grade C (60đ).'); }
  if (minusLogs.length >= 3) { alertClass = 'rm-alert-danger'; alertsList.push('Phát hiện ' + minusLogs.length + ' lượt nhược điểm/vi phạm tích lũy.'); }
  else if (minusLogs.length === 2) { if (alertClass === 'rm-alert-good') alertClass = 'rm-alert-warn'; alertsList.push('Đã có 2 lần nhắc nhở/vi phạm — cần lưu ý tránh rớt hạng.'); }
  if (item.score >= 80) alertsList.push('Đạt nhóm Xuất sắc (Grade A) — đủ điều kiện khen thưởng hoặc đào tạo đa năng.');
  else if (alertsList.length === 0) alertsList.push('Duy trì tốt mức chuẩn Grade C (60đ), chưa phát sinh cảnh báo.');

  const alertHtml = '<div class="rm-alert-box ' + alertClass + '"><div style="font-weight:800;margin-bottom:4px;">' + alertTitle + '</div>' + alertsList.map(function(m) { return '<div>• ' + escHtml(m) + '</div>'; }).join('') + '</div>';
  renderRoadmapTimelineAndChart(item, allEmpLogs, allEmpEvals, allEmpTransfers, plusLogs.length, minusLogs.length, stageBarHtml, alertHtml, customFrom || defaultFrom, customTo || defaultTo);
}
/* === [KẾT THÚC KHỐI 30/40] === */


/* === [BẮT ĐẦU KHỐI 31/40: CHUỖI DỮ LIỆU TỪNG NGÀY CHO BIỂU ĐỒ TIẾN TRÌNH] === */
function buildDailySeries(fromStr, toStr, allEmpLogs, allEmpEvals, allEmpTransfers) {
  const start = new Date(fromStr + 'T00:00:00'), end = new Date(toStr + 'T00:00:00');
  if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) {
    return { labels: new Array('Nền 60đ'), fullDates: new Array(fromStr), scores: new Array(1).fill(60), eventsByDay: {} };
  }
  const maxEnd = new Date(start.getTime() + 365 * 86400000);
  const finalEnd = end > maxEnd ? maxEnd : end;

  let runningScore = 60;
  allEmpLogs.forEach(function(l) {
    const dStr = formatShortDate(l.Date);
    if (dStr && dStr < fromStr) runningScore = Math.max(0, Math.min(100, Number((runningScore + getLogDelta(l)).toFixed(1))));
  });

  const eventsByDay = {};
  allEmpLogs.forEach(function(l) {
    const dStr = formatShortDate(l.Date); if (!dStr) return;
    if (!eventsByDay[dStr]) eventsByDay[dStr] = new Array(0);
    const d = getLogDelta(l), dSign = d > 0 ? ('+' + formatNum(d)) : formatNum(d);
    eventsByDay[dStr].push({ delta: d, text: (d > 0 ? '🟢 ' : '🔴 ') + '[' + dSign + 'đ] ' + l.CritName + ': ' + l.Note });
  });
  allEmpTransfers.forEach(function(t) {
    const dStr = formatShortDate(t.EffectiveDate); if (!dStr) return;
    if (!eventsByDay[dStr]) eventsByDay[dStr] = new Array(0);
    eventsByDay[dStr].push({ delta: 0, text: '🔄 Chuyển công đoạn: ' + t.FromArea + ' → ' + t.ToArea });
  });
  allEmpEvals.forEach(function(ev) {
    const dStr = formatShortDate(ev.Timestamp) || (normalizePeriod(ev.Period, ev.Timestamp) + '-28'); if (!dStr) return;
    if (!eventsByDay[dStr]) eventsByDay[dStr] = new Array(0);
    eventsByDay[dStr].push({ overrideScore: Number(ev.TotalScore), text: '📋 Chốt phiếu đánh giá: ' + formatNum(ev.TotalScore) + 'đ' });
  });

  const labels = new Array(0), fullDates = new Array(0), scores = new Array(0);
  for (let cur = new Date(start.getTime()); cur <= finalEnd; cur = new Date(cur.getTime() + 86400000)) {
    const iso = cur.getFullYear() + '-' + String(cur.getMonth() + 1).padStart(2, '0') + '-' + String(cur.getDate()).padStart(2, '0');
    if (eventsByDay[iso]) {
      eventsByDay[iso].forEach(function(ev) {
        if (ev.overrideScore !== undefined) runningScore = ev.overrideScore;
        else if (ev.delta) runningScore = Math.max(0, Math.min(100, Number((runningScore + ev.delta).toFixed(1))));
      });
    }
    labels.push(iso.substring(8, 10) + '/' + iso.substring(5, 7));
    fullDates.push(iso);
    scores.push(runningScore);
  }
  return { labels: labels, fullDates: fullDates, scores: scores, eventsByDay: eventsByDay };
}
/* === [KẾT THÚC KHỐI 31/40] === */

/* === [BẮT ĐẦU KHỐI 32/40: HIỂN THỊ CỘT MỐC & BIỂU ĐỒ LINE TIẾN TRÌNH] === */
function renderRoadmapTimelineAndChart(item, allEmpLogs, allEmpEvals, allEmpTransfers, plusCnt, minusCnt, stageBarHtml, alertHtml, fromDateStr, toDateStr) {
  const milestones = new Array(0);
  milestones.push({ date: 'Khởi điểm', type: 'base', title: 'Mốc nền chuẩn mặc định: 60đ (Grade C)', desc: 'Thiết lập nền năng lực tiêu chuẩn ban đầu trên thang 100 điểm.' });
  let runningScore = 60;
  allEmpLogs.forEach(function(l) {
    const d = getLogDelta(l);
    runningScore = Math.max(0, Math.min(100, Number((runningScore + d).toFixed(1))));
    const dStr = d > 0 ? ('+' + formatNum(d)) : formatNum(d);
    milestones.push({ date: formatShortDate(l.Date), type: d > 0 ? 'plus' : 'minus', title: (d > 0 ? '🟢 Ưu điểm (' + dStr + 'đ)' : '🔴 Nhược điểm (' + dStr + 'đ)') + ' • ' + l.CritName + ' → Mốc ' + formatNum(runningScore) + 'đ', desc: '[' + (l.Level || '') + '] ' + l.Note + ' (Người ghi: ' + l.Evaluator + ')' });
  });
  allEmpTransfers.forEach(function(t) { milestones.push({ date: formatShortDate(t.EffectiveDate), type: 'transfer', title: '🔄 Chuyển công đoạn: ' + t.FromArea + ' → ' + t.ToArea, desc: t.Reason || '' }); });
  allEmpEvals.forEach(function(ev) { const pStr = normalizePeriod(ev.Period, ev.Timestamp); milestones.push({ date: pStr, type: 'eval', title: '📋 Chốt đánh giá kỳ ' + pStr + ': ' + formatNum(ev.TotalScore) + '/100đ (Grade ' + ev.Grade + ')', desc: 'Người đánh giá: ' + (ev.Evaluator || '-') }); });

  if (document.getElementById('rm-summary')) document.getElementById('rm-summary').innerHTML = '<div>Ưu điểm: <strong style="color:#10b981;">' + plusCnt + ' lượt</strong></div><div>Vi phạm: <strong style="color:#f43f5e;">' + minusCnt + ' lượt</strong></div><div>Tổng cột mốc: <strong>' + milestones.length + ' mốc</strong></div>';
  const chartBoxHtml = '<div style="background:var(--input-bg);border:1px solid var(--input-border);border-radius:12px;padding:10px 12px;margin-bottom:14px;"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;"><div style="font-size:12.5px;font-weight:700;">📉 Biểu Đồ Đường Tiến Trình Năng Lực Theo Ngày</div><div style="display:flex;align-items:center;gap:6px;font-size:12px;"><span>Từ:</span><input type="date" id="rm-from-date" value="' + escHtml(fromDateStr) + '" onchange="onRoadmapRangeChange()" style="width:auto;padding:4px 8px;font-size:12px;"><span>Đến:</span><input type="date" id="rm-to-date" value="' + escHtml(toDateStr) + '" onchange="onRoadmapRangeChange()" style="width:auto;padding:4px 8px;font-size:12px;"></div></div><div style="height:205px;position:relative;"><canvas id="roadmapLineChart"></canvas></div></div>';
  const timelineHtml = '<div style="font-size:13px;font-weight:700;margin-bottom:8px;">🚩 Dòng Thời Gian Các Cột Mốc Năng Lực:</div><div class="rm-timeline">' + milestones.map(function(m) {
    const cls = m.type === 'plus' ? 'ms-plus' : (m.type === 'minus' ? 'ms-minus' : (m.type === 'transfer' ? 'ms-transfer' : ''));
    return '<div class="rm-milestone ' + cls + '"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;"><strong>' + escHtml(m.title) + '</strong><span style="color:var(--muted);font-weight:600;font-size:11.5px;">📅 ' + escHtml(m.date) + '</span></div><div style="color:var(--muted);margin-top:3px;">' + escHtml(m.desc) + '</div></div>';
  }).join('') + '</div>';

  if (document.getElementById('rm-body')) document.getElementById('rm-body').innerHTML = stageBarHtml + alertHtml + chartBoxHtml + timelineHtml;
  if (document.getElementById('roadmap-modal')) document.getElementById('roadmap-modal').classList.add('open');

  ensureExternalLibsLoaded(function() {
    const cv = document.getElementById('roadmapLineChart');
    if (!cv || typeof Chart === 'undefined') return;
    const isDark = document.body.classList.contains('dark-mode'), txtColor = isDark ? '#faf5ff' : '#1e293b', gridColor = isDark ? 'rgba(192, 132, 252, 0.16)' : 'rgba(15, 23, 42, 0.08)';
    const series = buildDailySeries(fromDateStr, toDateStr, allEmpLogs, allEmpEvals, allEmpTransfers);
    const pointRadii = series.fullDates.map(function(iso) { return series.eventsByDay[iso] ? 6 : 2; });
    const pointColors = series.fullDates.map(function(iso, i) { return series.eventsByDay[iso] ? getGradeInfo(series.scores[i]).color : '#7c3aed'; });

    if (roadmapChartInst) roadmapChartInst.destroy();
    roadmapChartInst = new Chart(cv, {
      type: 'line',
      data: {
        labels: series.labels,
        datasets: [
          { label: 'Điểm năng lực từng ngày', data: series.scores, borderColor: '#7c3aed', backgroundColor: 'rgba(124, 58, 237, 0.14)', borderWidth: 2.5, pointRadius: pointRadii, pointHoverRadius: 7, pointBackgroundColor: pointColors, fill: true, tension: 0.15 },
          { label: 'Mốc chuẩn Grade C (60đ)', data: series.labels.map(function() { return 60; }), borderColor: '#10b981', borderDash: new Array(5, 5), borderWidth: 1.5, pointRadius: 0, fill: false }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
        scales: { x: { grid: { display: false }, ticks: { color: txtColor, font: { size: 10.5 }, maxRotation: 45, autoSkip: true, maxTicksLimit: 16 } }, y: { beginAtZero: true, max: 100, grid: { color: gridColor }, ticks: { color: txtColor } } },
        plugins: {
          legend: { position: 'bottom', labels: { color: txtColor, boxWidth: 12, font: { size: 11 } } },
          tooltip: {
            callbacks: {
              title: function(ctx) { return '📅 Ngày: ' + series.fullDates[ctx[0].dataIndex]; },
              afterBody: function(ctx) {
                const idx = ctx[0].dataIndex, iso = series.fullDates[idx], g = getGradeInfo(series.scores[idx]);
                const lines = ['Xếp loại: Grade ' + g.grade + ' (' + g.def + ')'];
                if (series.eventsByDay[iso]) series.eventsByDay[iso].forEach(function(ev) { lines.push(ev.text); });
                return lines;
              }
            }
          }
        }
      }
    });
  });
}
/* === [KẾT THÚC KHỐI 32/40] === */

/* === [BẮT ĐẦU KHỐI 33/40: POPUP LỘ TRÌNH CẢI THIỆN PIP - CHẨN ĐOÁN HẠNG MỤC YẾU] === */
const PIP_SOLUTIONS_MAP = {
  "C1": "Đối chiếu bảng tiêu chuẩn lỗi (Limit Sample), kiểm tra chéo 100% sản phẩm trong 3 ngày đầu, rà soát lại thao tác chuẩn (WI).",
  "C2": "Bấm giờ từng bước thao tác (Time Study) để loại bỏ động tác thừa, sắp xếp lại vị trí linh kiện/dụng cụ trong tầm tay.",
  "C3": "Cố định tại 1 công đoạn sở trường trong suốt kỳ cải thiện để ổn định tay nghề trước khi đào tạo luân chuyển.",
  "C4": "Khuyến khích đóng góp ít nhất 1 ý tưởng nhỏ cải tiến thao tác hoặc sắp xếp bàn làm việc gọn gàng.",
  "C5": "Ký cam kết tuân thủ quy trình sản xuất và nội quy xưởng; Leader kiểm tra đầu ca & giữa ca.",
  "C6": "Thực hiện 5S vị trí làm việc 5 phút cuối mỗi ca dưới sự nghiệm thu trực tiếp của Line Leader.",
  "C7": "Trao đổi 1-1 tìm hiểu nguyên nhân đi trễ/nghỉ đột xuất, lập cam kết chuyên cần 100% trong suốt lộ trình.",
  "DEFAULT": "Họp 1-1 giữa Line Leader và nhân viên để tháo gỡ vướng mắc, ghi nhận điểm khích lệ (+0.5đ) ngay khi có tiến bộ."
};

function switchToPipFromModal() { if (currentModalEmpIdx >= 0) { closeEmpModal(); openPipModal(currentModalEmpIdx); } }
function switchToPipFromRoadmap() { if (currentModalEmpIdx >= 0) { closeRoadmapModal(); openPipModal(currentModalEmpIdx); } }
function switchToDetailFromPip() { if (currentModalEmpIdx >= 0) { closePipModal(); openEmpModal(currentModalEmpIdx); } }
function closePipModal(e) { if (!e || e.target.id === 'pip-modal') { const el = document.getElementById('pip-modal'); if (el) el.classList.remove('open'); } }

function openPipModal(idx) {
  const list = window._dashItems || new Array(0), item = list[idx];
  if (!item) return;
  currentModalEmpIdx = idx;

  const curScore = Number(item.score) || 60;
  const targetScore = curScore < 60 ? 60 : Math.min(100, Number((curScore + 5).toFixed(1)));
  const gapScore = Math.max(0, Number((targetScore - curScore).toFixed(1)));

  const durationWeeks = gapScore > 10 ? 4 : 2;
  const todayIso = new Date().toISOString().substring(0, 10);
  const endDateObj = new Date(Date.now() + durationWeeks * 7 * 86400000);
  const endIso = endDateObj.getFullYear() + '-' + String(endDateObj.getMonth() + 1).padStart(2, '0') + '-' + String(endDateObj.getDate()).padStart(2, '0');

  if (document.getElementById('pip-title')) document.getElementById('pip-title').textContent = '🎯 Lộ Trình Cải Thiện Năng Lực (' + durationWeeks + ' Tuần): [' + item.id + '] ' + item.name;
  if (document.getElementById('pip-subtitle')) document.getElementById('pip-subtitle').textContent = 'Công đoạn: ' + item.area + '  •  Hiện tại: ' + formatNum(curScore) + 'đ (' + item.gradeInfo.grade + ') → Mục tiêu: ' + formatNum(targetScore) + 'đ (Grade C)';

  if (document.getElementById('pip-summary')) {
    document.getElementById('pip-summary').innerHTML =
      '<div>Điểm hiện tại: <strong style="color:' + item.gradeInfo.color + ';">' + formatNum(curScore) + 'đ (' + item.gradeInfo.grade + ')</strong></div>' +
      '<div>Điểm cần bù đắp: <strong style="color:#f59e0b;">+' + formatNum(gapScore) + 'đ</strong></div>' +
      '<div>Thời lượng đề xuất: <strong style="color:var(--accent-blue);">' + durationWeeks + ' Tuần</strong> (' + todayIso + ' → ' + endIso + ')</div>';
  }

  const baseDefaults = getBaseCriteriaScores();
  const minusCritIds = new Set((item.logs || new Array(0)).filter(function(l) { return getLogDelta(l) < 0; }).map(function(l) { return String(l.CritID).trim(); }));
  const weakList = new Array(0);
  criteriaList.forEach(function(c) {
    const baseV = baseDefaults[c.id] !== undefined ? Number(baseDefaults[c.id]) : 0;
    const actualV = item.scoresObj[c.id] !== undefined ? Number(item.scoresObj[c.id]) : baseV;
    if (actualV < baseV || minusCritIds.has(String(c.id).trim())) {
      weakList.push({ id: c.id, vi: c.vi, actual: actualV, base: baseV, max: c.max, sol: PIP_SOLUTIONS_MAP[c.id] || PIP_SOLUTIONS_MAP["DEFAULT"] });
    }
  });
  if (weakList.length === 0) weakList.push({ id: "C1", vi: "Nâng cao chất lượng & hiệu suất công việc", actual: curScore, base: 60, max: 100, sol: PIP_SOLUTIONS_MAP["DEFAULT"] });

  const diagHtml = '<div class="pip-diag-box"><div style="font-weight:800;color:#d97706;margin-bottom:6px;">🔍 Hạng Mục Thực Tế Cần Cải Thiện (' + weakList.length + ' mục) &amp; Giải Pháp Tại Chuyền:</div>' +
    weakList.map(function(w) { return '<div style="margin-bottom:5px;">• <strong>' + escHtml(w.vi) + '</strong> (Hiện đạt: ' + formatNum(w.actual) + '/' + w.max + 'đ — Chuẩn: ' + formatNum(w.base) + 'đ): ' + escHtml(w.sol) + '</div>'; }).join('') + '</div>';

  const weekCards = new Array(0);
  for (let w = 1; w <= durationWeeks; w++) {
    const stepScore = Number((curScore + (gapScore * w) / durationWeeks).toFixed(1));
    const isLast = w === durationWeeks;
    const desc = w === 1 ? "Leader kèm cặp 1-1 tại chuyền, hướng dẫn lại thao tác chuẩn & chấm dứt lỗi lặp lại." : (isLast ? "Đánh giá tổng kết chốt lộ trình, kiểm tra tay nghề & chất lượng đạt chuẩn ổn định." : "Tự thao tác độc lập dưới sự giám sát định kỳ, nâng dần tốc độ & độ chính xác.");
    weekCards.push('<div class="pip-week-card ' + (isLast ? 'final-week' : '') + '"><div class="pip-week-title">' + (isLast ? '🏁 Tuần ' + w + ' (Chốt lộ trình)' : '📅 Tuần ' + w) + '</div><div class="pip-week-target">Mục tiêu: ≥ ' + formatNum(stepScore) + 'đ</div><div style="color:var(--muted);line-height:1.45;">' + desc + '</div></div>');
  }
  renderPipFormAndHistory(item, curScore, targetScore, durationWeeks, todayIso, endIso, weakList, diagHtml + '<div class="pip-week-grid">' + weekCards.join('') + '</div>');
}
/* === [KẾT THÚC KHỐI 33/40] === */

/* === [BẮT ĐẦU KHỐI 34/40: LƯU LỘ TRÌNH PIP LÊN SHEET & LỊCH SỬ TRONG POPUP] === */
function renderPipFormAndHistory(item, curScore, targetScore, durationWeeks, todayIso, endIso, weakList, topHtml) {
  const defaultActionText = weakList.slice(0, 2).map(function(w) { return w.vi + ': ' + w.sol; }).join(' | ');
  const weakNames = weakList.map(function(w) { return w.vi; }).join(', ');
  const leaderOpts = buildLeaderOptionsForLine(item.area);

  const formHtml =
    '<div class="pip-form-box">' +
      '<div style="font-weight:800;color:var(--accent);margin-bottom:8px;font-size:13px;">📝 Kích Hoạt &amp; Lưu Lộ Trình Lên Google Sheet</div>' +
      '<div class="form-row">' +
        '<div class="f-item"><label>Ngày bắt đầu:</label><input type="date" id="pip-start" value="' + todayIso + '"></div>' +
        '<div class="f-item"><label>Ngày dự kiến hoàn thành (' + durationWeeks + ' tuần):</label><input type="date" id="pip-end" value="' + endIso + '"></div>' +
        '<div class="f-item"><label>Người kèm cặp (Leader / Sup):</label><select id="pip-mentor">' + leaderOpts + '</select></div>' +
      '</div>' +
      '<div class="f-item" style="margin-top:8px;"><label>Kế hoạch hành động &amp; Cam kết cụ thể:</label><input type="text" id="pip-action-text" value="' + escHtml(defaultActionText) + '"></div>' +
      '<div style="margin-top:10px;text-align:right;"><button class="btn-primary-action" id="btn-save-pip" onclick="savePipPlanToSheet(\'' + escHtml(item.id) + '\', \'' + escHtml(item.name) + '\', \'' + escHtml(item.area) + '\', ' + curScore + ', ' + targetScore + ', ' + durationWeeks + ', \'' + escHtml(weakNames) + '\')">💾 Lưu &amp; Kích Hoạt Lộ Trình</button></div>' +
    '</div>';

  const empPlans = (pipPlans || new Array(0)).filter(function(p) { return String(p.EmpID).trim().toLowerCase() === String(item.id).trim().toLowerCase(); });
  const histHtml =
    '<div style="font-weight:700;font-size:13px;margin-bottom:6px;">📜 Lịch Sử Lộ Trình Cải Thiện Của Nhân Viên Này (' + empPlans.length + '):</div>' +
    '<div class="table-scroll"><table style="min-width:560px;"><thead><tr><th>Thời gian</th><th>Thời lượng</th><th>Điểm đầu → Mục tiêu</th><th>Người kèm</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>' +
    (empPlans.length === 0
      ? '<tr><td colspan="6" class="tc" style="color:var(--muted);padding:12px;">Chưa có lộ trình cải thiện nào được lưu cho nhân viên này.</td></tr>'
      : empPlans.map(function(p) {
          const isDone = String(p.Status).trim() === 'Hoàn thành';
          const badge = isDone ? '<span class="tag-good">✅ Hoàn thành</span>' : '<span class="tag-bad">⏳ Đang thực hiện</span>';
          return '<tr><td>' + escHtml(formatShortDate(p.StartDate)) + ' → ' + escHtml(formatShortDate(p.EndDate)) + '</td><td><strong>' + escHtml(p.DurationWeeks) + ' tuần</strong></td><td>' + formatNum(p.StartScore) + 'đ → <strong style="color:#10b981;">' + formatNum(p.TargetScore) + 'đ</strong></td><td>' + escHtml(p.Mentor) + '</td><td>' + badge + '</td><td><button class="btn-action" style="padding:3px 8px;font-size:11px;" onclick="togglePipPlanStatus(\'' + escHtml(p.PlanID) + '\')">Đổi trạng thái</button></td></tr>';
        }).join('')) +
    '</tbody></table></div>';

  if (document.getElementById('pip-body')) document.getElementById('pip-body').innerHTML = topHtml + formHtml + histHtml;
  const assigned = LINE_LEADERS_MAP[item.area] || new Array(0);
  if (assigned.length === 1 && document.getElementById('pip-mentor')) document.getElementById('pip-mentor').value = assigned[0];
  if (document.getElementById('pip-modal')) document.getElementById('pip-modal').classList.add('open');
}

async function savePipPlanToSheet(empId, empName, area, startScore, targetScore, durationWeeks, weakItems) {
  if (!checkPermission("LEADER")) return;
  if (!isLeaderUnlocked && !isAdminUnlocked && !unlockLeaderSession()) return;
  const startDate = document.getElementById('pip-start') ? document.getElementById('pip-start').value : "";
  const endDate = document.getElementById('pip-end') ? document.getElementById('pip-end').value : "";
  const mentor = document.getElementById('pip-mentor') ? document.getElementById('pip-mentor').value.trim() : "";
  const actionPlan = document.getElementById('pip-action-text') ? document.getElementById('pip-action-text').value.trim() : "";
  if (!startDate || !endDate || !mentor || !actionPlan) return alert("Vui lòng chọn đủ Ngày, Người kèm cặp và Kế hoạch hành động!");

  const btn = document.getElementById('btn-save-pip');
  if (btn) { btn.disabled = true; btn.textContent = "⏳ Đang lưu..."; }

  const planObj = { PlanID: "PIP_" + Date.now(), Timestamp: new Date().toISOString(), StartDate: startDate, EndDate: endDate, DurationWeeks: durationWeeks, EmpID: empId, EmpName: empName, Area: area, StartScore: startScore, TargetScore: targetScore, WeakItems: weakItems, ActionPlan: actionPlan, Mentor: mentor, Status: "Đang thực hiện", W1: false, W2: false, W3: false, W4: false, ProgressNote: "" };
  const res = await sendActionToSheet({ action: "save_pip_plan", plan: { planId: planObj.PlanID, timestamp: planObj.Timestamp, startDate: planObj.StartDate, endDate: planObj.EndDate, durationWeeks: planObj.DurationWeeks, empId: planObj.EmpID, empName: planObj.EmpName, area: planObj.Area, startScore: planObj.StartScore, targetScore: planObj.TargetScore, weakItems: planObj.WeakItems, actionPlan: planObj.ActionPlan, mentor: planObj.Mentor, status: planObj.Status } });
  if (btn) { btn.disabled = false; btn.textContent = "💾 Lưu & Kích Hoạt Lộ Trình"; }

  if (res.status === "success" || res.status === "local_only") {
    pipPlans.unshift(planObj); localStorage.setItem('PIP_PLANS', JSON.stringify(pipPlans));
    renderPipManagementTab(); openPipModal(currentModalEmpIdx);
    alert("✅ Đã kích hoạt & lưu lộ trình cải thiện " + durationWeeks + " tuần cho [" + empId + "] " + empName + "!");
  } else alert("❌ Lỗi lưu Google Sheet: " + (res.message || ""));
}

async function togglePipPlanStatus(planId) {
  if (!checkPermission("ADMIN")) return;
  const item = pipPlans.find(function(p) { return String(p.PlanID) === String(planId); });
  if (item) item.Status = (item.Status === "Hoàn thành") ? "Đang thực hiện" : "Hoàn thành";
  localStorage.setItem('PIP_PLANS', JSON.stringify(pipPlans));
  renderPipManagementTab(); if (currentModalEmpIdx >= 0) openPipModal(currentModalEmpIdx);
  await sendActionToSheet({ action: "toggle_pip_status", planId: planId });
}
/* === [KẾT THÚC KHỐI 34/40] === */

/* === [BẮT ĐẦU KHỐI 35/40: TAB QUẢN LÝ LỘ TRÌNH PIP TẬP TRUNG & CẢNH BÁO HẠN] === */
function getPipDeadlineInfo(p) {
  const statusStr = String(p.Status || "Đang thực hiện").trim();
  if (statusStr === "Hoàn thành") return { code: "DONE", badge: '<span class="tag-good">✅ Đã hoàn thành</span>' };
  const endStr = formatShortDate(p.EndDate);
  if (!endStr) return { code: "ACTIVE", badge: '<span class="tag-good">⏳ Đang thực hiện</span>' };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((new Date(endStr + "T00:00:00").getTime() - today.getTime()) / 86400000);
  if (diffDays < 0) return { code: "OVERDUE", badge: '<span class="pip-due-overdue">🚨 Quá hạn ' + Math.abs(diffDays) + ' ngày</span>' };
  if (diffDays <= 3) return { code: "DUE_SOON", badge: '<span class="pip-due-soon">⚠️ Sắp hết hạn (còn ' + diffDays + ' ngày)</span>' };
  return { code: "ACTIVE", badge: '<span class="tag-good">⏳ Còn ' + diffDays + ' ngày</span>' };
}

function resolveSolutionForWeakTitle(critTitle) {
  const low = String(critTitle || "").trim().toLowerCase();
  const matchedCrit = criteriaList.find(function(c) { return String(c.vi).trim().toLowerCase() === low || low.includes(String(c.vi).trim().toLowerCase()); });
  return (matchedCrit && PIP_SOLUTIONS_MAP[matchedCrit.id]) ? PIP_SOLUTIONS_MAP[matchedCrit.id] : PIP_SOLUTIONS_MAP["DEFAULT"];
}

function previewPipRowPct(planId, weeks) {
  const totalW = Number(weeks) || 2;
  let checkedCnt = 0;
  for (let i = 1; i <= totalW; i++) { const el = document.getElementById('chk-w' + i + '-' + planId); if (el && el.checked) checkedCnt++; }
  const pct = Math.min(100, Math.round((checkedCnt / totalW) * 100));
  if (document.getElementById('pct-txt-' + planId)) document.getElementById('pct-txt-' + planId).textContent = '(' + pct + '%)';
  if (document.getElementById('pct-bar-' + planId)) document.getElementById('pct-bar-' + planId).style.width = pct + '%';
}

function renderPipManagementTab() {
  const tbody = document.getElementById('pip-manage-tbody');
  if (!tbody) return;
  const areaSel = document.getElementById('pip-f-area');
  if (areaSel) {
    const empAreas = employees.map(function(e) { return String(e.area || '').trim(); }).filter(Boolean);
    const lines = [...new Set(DEFAULT_AREAS.concat(empAreas))].sort();
    const curA = areaSel.value;
    areaSel.innerHTML = '<option value="">Tất cả công đoạn</option>' + lines.map(function(l) { return '<option value="' + escHtml(l) + '" ' + (l === curA ? 'selected' : '') + '>' + escHtml(l) + '</option>'; }).join('');
  }
  const fArea = areaSel ? areaSel.value : "";
  const fStatus = document.getElementById('pip-f-status') ? document.getElementById('pip-f-status').value : "";
  const kw = document.getElementById('pip-f-search') ? document.getElementById('pip-f-search').value.trim().toLowerCase() : "";

  const list = (pipPlans || new Array(0)).filter(function(p) {
    const dInfo = getPipDeadlineInfo(p);
    if (fArea && String(p.Area || "").trim() !== fArea) return false;
    if (fStatus === "OVERDUE" && dInfo.code !== "OVERDUE") return false;
    if (fStatus === "DUE_SOON" && dInfo.code !== "DUE_SOON") return false;
    if ((fStatus === "Đang thực hiện" || fStatus === "Hoàn thành") && String(p.Status || "Đang thực hiện").trim() !== fStatus) return false;
    if (kw && !(String(p.EmpID).toLowerCase().includes(kw) || String(p.EmpName).toLowerCase().includes(kw) || String(p.Mentor).toLowerCase().includes(kw) || String(p.WeakItems || "").toLowerCase().includes(kw))) return false;
    return true;
  });

  window._filteredPipPlans = list;
  if (document.getElementById('pip-tab-count')) document.getElementById('pip-tab-count').textContent = list.length;
  if (list.length === 0) { tbody.innerHTML = '<tr><td colspan="8" class="tc" style="color:var(--muted);padding:22px;">Chưa có lộ trình cải thiện nào khớp bộ lọc.</td></tr>'; return; }

  const baseDefaults = getBaseCriteriaScores(), rowsHtml = new Array(0);
  list.forEach(function(p) {
    const pid = escHtml(p.PlanID), weeks = Number(p.DurationWeeks) || 2;
    const w1 = p.W1 === true || String(p.W1).toUpperCase() === "TRUE", w2 = p.W2 === true || String(p.W2).toUpperCase() === "TRUE";
    const w3 = p.W3 === true || String(p.W3).toUpperCase() === "TRUE", w4 = p.W4 === true || String(p.W4).toUpperCase() === "TRUE";
    const checkedCnt = (w1 ? 1 : 0) + (w2 ? 1 : 0) + (weeks >= 4 && w3 ? 1 : 0) + (weeks >= 4 && w4 ? 1 : 0);
    const pct = Math.min(100, Math.round((checkedCnt / weeks) * 100)), dInfo = getPipDeadlineInfo(p);
    const onChg = ' onchange="previewPipRowPct(\'' + pid + '\', ' + weeks + ')"';

    let checksHtml = '<label class="pip-wk-lbl"><input type="checkbox" id="chk-w1-' + pid + '"' + onChg + (w1 ? ' checked' : '') + '> T1</label><label class="pip-wk-lbl"><input type="checkbox" id="chk-w2-' + pid + '"' + onChg + (w2 ? ' checked' : '') + '> T2</label>';
    if (weeks >= 4) checksHtml += '<label class="pip-wk-lbl"><input type="checkbox" id="chk-w3-' + pid + '"' + onChg + (w3 ? ' checked' : '') + '> T3</label><label class="pip-wk-lbl"><input type="checkbox" id="chk-w4-' + pid + '"' + onChg + (w4 ? ' checked' : '') + '> T4</label>';

    const empIdLow = String(p.EmpID).trim().toLowerCase();
    const empLogs = meritLogs.filter(function(l) { return String(l.EmpID).trim().toLowerCase() === empIdLow; });
    const empEv = evaluations.find(function(ev) { return String(ev.EmpID).trim().toLowerCase() === empIdLow; });
    const comp = computeEmployeeScores(p.EmpID, empEv, empLogs);
    const realWeakNames = new Array(0);
    criteriaList.forEach(function(c) {
      const baseV = baseDefaults[c.id] !== undefined ? Number(baseDefaults[c.id]) : 0;
      const actualV = comp.scores[c.id] !== undefined ? Number(comp.scores[c.id]) : baseV;
      if (actualV < baseV) realWeakNames.push(c.vi);
    });
    let weakArr = realWeakNames.length > 0 ? realWeakNames : String(p.WeakItems || "Nâng cao chất lượng & hiệu suất").split(",").map(function(s) { return s.trim(); }).filter(Boolean);
    if (weakArr.length === 0) weakArr.push("Nâng cao chất lượng & hiệu suất");

    const spanCount = weakArr.length;
    weakArr.forEach(function(wName, wIdx) {
      const solText = resolveSolutionForWeakTitle(wName);
      const itemBadge = '<span class="tag-bad" style="display:inline-block;margin-bottom:2px;">' + (wIdx + 1) + '. ' + escHtml(wName) + '</span>';
      if (wIdx === 0) {
        rowsHtml.push('<tr style="border-top:2px solid var(--accent);"><td rowspan="' + spanCount + '" style="vertical-align:top;"><strong>[' + escHtml(p.EmpID) + ']</strong> ' + escHtml(p.EmpName) + '<br><span style="font-size:12px;color:var(--muted);">Line: <strong>' + escHtml(p.Area) + '</strong></span><br><small style="color:var(--accent);">(' + spanCount + ' hạng mục cần cải thiện)</small></td><td rowspan="' + spanCount + '" style="vertical-align:top;">' + formatNum(p.StartScore) + 'đ → <strong style="color:#10b981;">' + formatNum(p.TargetScore) + 'đ</strong><br><small>' + escHtml(formatShortDate(p.StartDate)) + ' → ' + escHtml(formatShortDate(p.EndDate)) + ' (' + weeks + ' tuần)</small><br>' + dInfo.badge + '</td><td>' + itemBadge + '</td><td style="font-size:12px;color:var(--muted);line-height:1.45;">' + escHtml(solText) + '</td><td rowspan="' + spanCount + '" style="vertical-align:top;min-width:165px;"><div class="pip-week-checks">' + checksHtml + ' <strong id="pct-txt-' + pid + '" style="font-size:11.5px;color:var(--accent);">(' + pct + '%)</strong></div><div class="pip-prog-bar"><div id="pct-bar-' + pid + '" class="pip-prog-fill" style="width:' + pct + '%;"></div></div></td><td rowspan="' + spanCount + '" style="vertical-align:top;min-width:185px;"><textarea id="note-pip-' + pid + '" rows="3" placeholder="Nhập kết quả theo dõi tuần..." style="width:100%;padding:6px 8px;font-size:12px;border-radius:8px;border:1px solid var(--input-border);background:var(--input-bg);color:var(--text);">' + escHtml(p.ProgressNote || '') + '</textarea></td><td rowspan="' + spanCount + '" style="vertical-align:top;"><strong>' + escHtml(p.Mentor) + '</strong></td><td rowspan="' + spanCount + '" class="tc" style="vertical-align:top;"><button class="btn-action" style="padding:6px 12px;font-size:12px;" onclick="savePipRowProgress(\'' + pid + '\', ' + weeks + ')">💾 Lưu</button></td></tr>');
      } else {
        rowsHtml.push('<tr><td>' + itemBadge + '</td><td style="font-size:12px;color:var(--muted);line-height:1.45;">' + escHtml(solText) + '</td></tr>');
      }
    });
  });
  tbody.innerHTML = rowsHtml.join('');
}
/* === [KẾT THÚC KHỐI 35/40] === */

/* === [BẮT ĐẦU KHỐI 36/40: LƯU TIẾN ĐỘ TUẦN (T1-T4) & XUẤT EXCEL PIP] === */
async function savePipRowProgress(planId, weeks) {
  if (!checkPermission("LEADER")) return;
  if (!isLeaderUnlocked && !isAdminUnlocked && !unlockLeaderSession()) return;

  const item = pipPlans.find(function(p) { return String(p.PlanID) === String(planId); });
  if (!item) return;

  const w1 = document.getElementById('chk-w1-' + planId) ? document.getElementById('chk-w1-' + planId).checked : false;
  const w2 = document.getElementById('chk-w2-' + planId) ? document.getElementById('chk-w2-' + planId).checked : false;
  const w3 = document.getElementById('chk-w3-' + planId) ? document.getElementById('chk-w3-' + planId).checked : false;
  const w4 = document.getElementById('chk-w4-' + planId) ? document.getElementById('chk-w4-' + planId).checked : false;
  const noteVal = document.getElementById('note-pip-' + planId) ? document.getElementById('note-pip-' + planId).value.trim() : "";

  const isAllDone = weeks >= 4 ? (w1 && w2 && w3 && w4) : (w1 && w2);
  const newStatus = isAllDone ? "Hoàn thành" : "Đang thực hiện";

  item.W1 = w1; item.W2 = w2; item.W3 = w3; item.W4 = w4;
  item.ProgressNote = noteVal; item.Status = newStatus;
  localStorage.setItem('PIP_PLANS', JSON.stringify(pipPlans));
  renderPipManagementTab();

  const res = await sendActionToSheet({
    action: "update_pip_progress",
    planId: planId, status: newStatus, w1: w1, w2: w2, w3: w3, w4: w4, progressNote: noteVal
  });
  if (res.status === "success" || res.status === "local_only") {
    alert("✅ Đã lưu tiến độ lộ trình của [" + item.EmpID + "] " + item.EmpName + " (" + newStatus + ")!");
  } else {
    alert("❌ Lỗi lưu tiến độ lên Sheet: " + (res.message || ""));
  }
}

function exportPipPlansExcel() {
  const list = window._filteredPipPlans || new Array(0);
  if (list.length === 0) return alert("Không có dữ liệu lộ trình để xuất Excel!");
  if (typeof XLSX === 'undefined') return alert("Thư viện Excel đang tải, thử lại sau 2 giây!");
  const rows = list.map(function(p, idx) {
    return {
      "STT": idx + 1, "Mã NV": p.EmpID, "Họ Tên": p.EmpName, "Công đoạn": p.Area,
      "Bắt đầu": formatShortDate(p.StartDate), "Kết thúc": formatShortDate(p.EndDate),
      "Thời lượng (Tuần)": p.DurationWeeks, "Điểm đầu": p.StartScore, "Mục tiêu": p.TargetScore,
      "Các hạng mục yếu": p.WeakItems || "-",
      "Tuần 1": p.W1 ? "Đạt" : "Chưa", "Tuần 2": p.W2 ? "Đạt" : "Chưa",
      "Tuần 3": p.W3 ? "Đạt" : "Chưa", "Tuần 4": p.W4 ? "Đạt" : "Chưa",
      "Ghi chú tiến độ": p.ProgressNote || "-", "Người kèm": p.Mentor, "Trạng thái": p.Status
    };
  });
  const ws = XLSX.utils.json_to_sheet(rows), wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "LoTrinhCaiThien");
  XLSX.writeFile(wb, "Lo_Trinh_Cai_Thien_Nang_Luc.xlsx");
}
/* === [KẾT THÚC KHỐI 36/40] === */

/* === [BẮT ĐẦU KHỐI 37/40: POPUP DANH SÁCH CÓ TRỪ SẢN LƯỢNG & LỊCH SỬ XÁC NHẬN] === */
function openProdDeductModal() {
  const modal = document.getElementById('prod-deduct-modal');
  if (!modal) return;
  renderProdDeductModal();
  modal.classList.add('open');
}

function closeProdDeductModal(e) {
  if (!e || e.target.id === 'prod-deduct-modal') {
    const modal = document.getElementById('prod-deduct-modal');
    if (modal) modal.classList.remove('open');
  }
}

function isLogProdDeducted(l) {
  return l.ProdDeducted === true || String(l.ProdDeducted || "").trim().toUpperCase() === "TRUE";
}

function renderProdDeductModal() {
  const tbody = document.getElementById('pd-tbody');
  if (!tbody) return;

  const areaSel = document.getElementById('pd-f-area');
  if (areaSel) {
    const empAreas = employees.map(function(e) { return String(e.area || '').trim(); }).filter(Boolean);
    const lines = [...new Set(DEFAULT_AREAS.concat(empAreas))].sort();
    const curA = areaSel.value;
    areaSel.innerHTML = '<option value="">Tất cả công đoạn</option>' + lines.map(function(l) {
      return '<option value="' + escHtml(l) + '" ' + (l === curA ? 'selected' : '') + '>' + escHtml(l) + '</option>';
    }).join('');
  }

  const fYear = document.getElementById('pd-f-year') ? document.getElementById('pd-f-year').value : "";
  const fMonth = document.getElementById('pd-f-month') ? document.getElementById('pd-f-month').value : "";
  const fArea = areaSel ? areaSel.value : "";
  const fStatus = document.getElementById('pd-f-status') ? document.getElementById('pd-f-status').value : "";
  const kw = document.getElementById('pd-f-search') ? document.getElementById('pd-f-search').value.trim().toLowerCase() : "";

  const list = (meritLogs || new Array(0)).filter(function(l) {
    if (String(l.DeductProd || "Không").trim() !== "Có") return false;
    const p = normalizePeriod(l.Period, l.Date);
    if (fYear && fMonth && p !== (fYear + '-' + fMonth)) return false;
    if (fYear && !fMonth && !p.startsWith(fYear + '-')) return false;
    if (!fYear && fMonth && !p.endsWith('-' + fMonth)) return false;
    if (fArea && String(l.Area || "").trim() !== fArea) return false;
    const done = isLogProdDeducted(l);
    if (fStatus === "UNCHECKED" && done) return false;
    if (fStatus === "CHECKED" && !done) return false;
    if (kw && !(String(l.EmpID).toLowerCase().includes(kw) || String(l.EmpName).toLowerCase().includes(kw) || String(l.WO || "").toLowerCase().includes(kw) || String(l.PartNumber || "").toLowerCase().includes(kw) || String(l.Note).toLowerCase().includes(kw))) return false;
    return true;
  });

  window._filteredProdDeductLogs = list;
  const doneCnt = list.filter(isLogProdDeducted).length, waitCnt = list.length - doneCnt;
  if (document.getElementById('pd-summary')) {
    document.getElementById('pd-summary').innerHTML = '<div>Tổng lượt có trừ SL: <strong>' + list.length + ' lượt</strong></div><div>Chưa trừ SL: <strong style="color:#f43f5e;">' + waitCnt + ' lượt</strong></div><div>Đã trừ SL: <strong style="color:#10b981;">' + doneCnt + ' lượt</strong></div>';
  }
  if (list.length === 0) { tbody.innerHTML = '<tr><td colspan="11" class="tc" style="color:var(--muted);padding:20px;">Không có bản ghi nào có đánh dấu trừ sản lượng trong kỳ lọc này.</td></tr>'; return; }

  tbody.innerHTML = list.map(function(l) {
    const lid = escHtml(l.LogID), done = isLogProdDeducted(l), dVal = getLogDelta(l);
    const woText = String(l.WO || "").trim() ? '<strong style="color:#d97706;">' + escHtml(l.WO) + '</strong>' : '<span style="color:var(--muted);">-</span>';
    const partText = String(l.PartNumber || "").trim() ? '<strong style="color:var(--accent-blue);">' + escHtml(l.PartNumber) + '</strong>' : '<span style="color:var(--muted);">-</span>';
    const histText = done ? '<span class="tag-good">✅ Đã trừ (' + escHtml(String(l.ProdDeductDate || "Đã xác nhận")) + ')</span>' : '<span class="tag-bad">⏳ Chờ trừ SL</span>';
    return '<tr style="' + (done ? 'opacity:0.78;' : '') + '"><td>' + escHtml(formatShortDate(l.Date)) + '</td><td><strong>' + escHtml(l.EmpID) + '</strong></td><td><strong>' + escHtml(l.EmpName) + '</strong></td><td>' + escHtml(l.Area) + '</td><td>' + woText + '</td><td>' + partText + '</td><td>' + escHtml(l.CritName) + '<br><small style="color:#f43f5e;font-weight:700;">' + escHtml(l.Level || '') + ' (' + formatNum(dVal) + 'đ)</small></td><td>' + escHtml(l.Note) + '</td><td>' + escHtml(l.Evaluator) + '</td><td class="tc"><input type="checkbox" style="width:17px;height:17px;cursor:pointer;" ' + (done ? 'checked' : '') + ' onchange="toggleProdDeductCheck(\'' + lid + '\', this.checked)"></td><td>' + histText + '</td></tr>';
  }).join('');
}

async function toggleProdDeductCheck(logId, isChecked) {
  if (!checkPermission("LEADER")) { renderProdDeductModal(); return; }
  if (!isLeaderUnlocked && !isAdminUnlocked && !unlockLeaderSession()) { renderProdDeductModal(); return; }
  const item = meritLogs.find(function(l) { return String(l.LogID) === String(logId); });
  if (!item) return;
  const nowStr = new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });
  item.ProdDeducted = isChecked; item.ProdDeductDate = isChecked ? nowStr : "";
  localStorage.setItem('MERIT_LOGS', JSON.stringify(meritLogs));
  renderProdDeductModal();
  const res = await sendActionToSheet({ action: "toggle_prod_deducted", logId: logId, deducted: isChecked, deductDate: item.ProdDeductDate });
  if (res.status !== "success" && res.status !== "local_only") alert("❌ Lỗi lưu trạng thái trừ sản lượng lên Sheet: " + (res.message || ""));
}

function exportProdDeductExcel() {
  const list = window._filteredProdDeductLogs || new Array(0);
  if (list.length === 0) return alert("Không có dữ liệu trừ sản lượng để xuất Excel!");
  if (typeof XLSX === 'undefined') return alert("Thư viện Excel đang tải, thử lại sau 2 giây!");
  const rows = list.map(function(l, idx) {
    const done = isLogProdDeducted(l);
    return { "STT": idx + 1, "Ngày vi phạm": formatShortDate(l.Date), "Mã NV": l.EmpID, "Họ Tên": l.EmpName, "Công đoạn": l.Area, "WO": l.WO || "-", "Part Number": l.PartNumber || "-", "Hạng mục": l.CritName, "Mức độ": l.Level || "-", "Điểm trừ": getLogDelta(l), "Nội dung": l.Note, "Người ghi": l.Evaluator, "Trạng thái trừ SL": done ? "Đã trừ" : "Chưa trừ", "Thời gian xác nhận": done ? (l.ProdDeductDate || "-") : "-" };
  });
  const ws = XLSX.utils.json_to_sheet(rows), wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "DanhSachTruSanLuong");
  XLSX.writeFile(wb, "Danh_Sach_Tru_San_Luong.xlsx");
}
/* === [KẾT THÚC KHỐI 37/40] === */

/* === [BẮT ĐẦU KHỐI 38/40: NHẬT KÝ TRUY VẾT THIẾT BỊ & THAO TÁC TRONG ADMIN] === */
const AUDIT_ACTION_LABELS = {
  "add_log": "➕ Thêm Ưu/Nhược điểm",
  "update_log": "✏️ Sửa Ưu/Nhược điểm",
  "delete_log": "🗑️ Xóa Ưu/Nhược điểm",
  "toggle_prod_deducted": "✂️ Xác nhận Trừ Sản Lượng",
  "save_evaluation": "📋 Lưu Phiếu Đánh Giá",
  "save_pip_plan": "🎯 Tạo Lộ Trình PIP",
  "update_pip_progress": "📈 Cập Nhật Tiến Độ PIP",
  "add_feedback": "💬 Thêm Phản Hồi NV",
  "toggle_feedback_status": "🔄 Đổi Trạng Thái Phản Hồi",
  "delete_feedback": "🗑️ Xóa Phản Hồi",
  "transfer_employee_area": "🔀 Điều Chuyển Công Đoạn",
  "save_employee": "👤 Thêm/Sửa Nhân Viên",
  "delete_employee": "🗑️ Xóa Nhân Viên",
  "batch_import_employees": "📥 Import Excel NV",
  "clean_duplicates": "🧹 Dọn Dữ Liệu Trùng",
  "reset_all_test_data": "⚠️ Reset Dữ Liệu Test"
};

function renderAuditLogs() {
  const tbody = document.getElementById('audit-log-tbody');
  if (!tbody) return;
  const kw = document.getElementById('audit-search') ? document.getElementById('audit-search').value.trim().toLowerCase() : "";
  const list = (auditLogs || new Array(0)).filter(function(a) {
    const actLabel = AUDIT_ACTION_LABELS[a.Action] || a.Action || "";
    if (!kw) return true;
    return String(a.DeviceID).toLowerCase().includes(kw) || String(a.DeviceInfo).toLowerCase().includes(kw) || actLabel.toLowerCase().includes(kw) || String(a.TargetInfo).toLowerCase().includes(kw) || String(a.Detail).toLowerCase().includes(kw);
  });

  window._filteredAuditLogs = list;
  if (document.getElementById('audit-total-count')) document.getElementById('audit-total-count').textContent = list.length;
  if (list.length === 0) { tbody.innerHTML = '<tr><td colspan="7" class="tc" style="color:var(--muted);padding:16px;">Chưa có dữ liệu truy vết thiết bị.</td></tr>'; return; }

  tbody.innerHTML = list.map(function(a) {
    const tStr = a.Timestamp ? new Date(a.Timestamp).toLocaleString('vi-VN') : "-";
    const actLabel = AUDIT_ACTION_LABELS[a.Action] || a.Action || "-";
    return '<tr><td style="white-space:nowrap;">' + escHtml(tStr) + '</td><td><strong>' + escHtml(actLabel) + '</strong></td><td><span class="tag-good">' + escHtml(a.ActorRole || "-") + '</span></td><td><strong style="color:var(--accent);">' + escHtml(a.DeviceID || "-") + '</strong></td><td>' + escHtml(a.DeviceInfo || "-") + '</td><td><strong>' + escHtml(a.TargetInfo || "-") + '</strong></td><td style="color:var(--muted);">' + escHtml(a.Detail || "-") + '</td></tr>';
  }).join('');
}

function exportAuditLogsExcel() {
  const list = window._filteredAuditLogs || new Array(0);
  if (list.length === 0) return alert("Không có dữ liệu truy vết để xuất Excel!");
  if (typeof XLSX === 'undefined') return alert("Thư viện Excel đang tải, thử lại sau 2 giây!");
  const rows = list.map(function(a, idx) {
    return { "STT": idx + 1, "Thời gian": a.Timestamp ? new Date(a.Timestamp).toLocaleString('vi-VN') : "-", "Thao tác": AUDIT_ACTION_LABELS[a.Action] || a.Action, "Vai trò": a.ActorRole || "-", "Mã thiết bị": a.DeviceID || "-", "Thiết bị & Trình duyệt": a.DeviceInfo || "-", "Đối tượng": a.TargetInfo || "-", "Chi tiết": a.Detail || "-" };
  });
  const ws = XLSX.utils.json_to_sheet(rows), wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "NhatKyTruyVet");
  XLSX.writeFile(wb, "Nhat_Ky_Truy_Vet_Thiet_Bi.xlsx");
}
/* === [KẾT THÚC KHỐI 38/40] === */

/* === [BẮT ĐẦU KHỐI 39/40: QUẢN LÝ DANH SÁCH NV & CẤU HÌNH ADMIN] === */
function renderFullEmpList() {
  const sEl = document.getElementById('list-search');
  const kw = sEl ? sEl.value.toLowerCase() : "";
  const list = employees.filter(function(e) { return String(e.id).toLowerCase().includes(kw) || String(e.name).toLowerCase().includes(kw) || String(e.area).toLowerCase().includes(kw); });
  if (document.getElementById('list-emp-total')) document.getElementById('list-emp-total').textContent = employees.length;
  const tb = document.getElementById('full-emp-tbody');
  if (!tb) return;
  tb.innerHTML = list.map(function(e, i) {
    return '<tr><td>' + (i + 1) + '</td><td><strong>' + escHtml(e.id) + '</strong></td><td>' + escHtml(e.name) + '</td><td>' + escHtml(e.area) + '</td><td class="tc"><button class="btn-action" style="padding:4px 10px;font-size:12px;margin-right:5px;" onclick="openEvaluateForEmp(\'' + escHtml(e.id) + '\')">📝 Chấm điểm</button><button class="btn-action" style="padding:4px 10px;font-size:12px;background:#f43f5e;" onclick="deleteSingleEmployee(\'' + escHtml(e.id) + '\', \'' + escHtml(e.name) + '\')">🗑️ Xóa</button></td></tr>';
  }).join('');
}

async function adminSaveEmployee() {
  if (!checkPermission("ADMIN")) return;
  const id = document.getElementById('adm-id') ? document.getElementById('adm-id').value.trim() : "";
  const name = document.getElementById('adm-name') ? document.getElementById('adm-name').value.trim() : "";
  const area = document.getElementById('adm-area') ? document.getElementById('adm-area').value.trim() : "";
  if (!id || !name || !area) return alert("Vui lòng nhập đủ Mã số, Tên và Công đoạn!");
  const idx = employees.findIndex(function(e) { return String(e.id).toLowerCase() === id.toLowerCase(); });
  if (idx >= 0) employees[idx] = { id: id, name: name, area: area }; else employees.unshift({ id: id, name: name, area: area });
  localStorage.setItem('EMP_LIST', JSON.stringify(employees)); populateLineDropdowns(); renderFullEmpList(); updateDashboard();
  await sendActionToSheet({ action: "save_employee", data: { id: id, name: name, area: area } });
  alert("✅ Đã lưu & đồng bộ nhân viên!");
}

function renderAdminCriteria() {
  const wrap = document.getElementById('admin-crit-wrap');
  if (!wrap) return;
  wrap.innerHTML = criteriaList.map(function(c, idx) {
    return '<div style="background:var(--input-bg);padding:10px;border-radius:10px;border:1px solid var(--input-border);margin-bottom:8px;display:grid;grid-template-columns:1fr 1fr 80px;gap:8px;"><input type="text" id="cv-' + idx + '" value="' + escHtml(c.vi) + '"><input type="text" id="ce-' + idx + '" value="' + escHtml(c.en) + '"><input type="number" id="cm-' + idx + '" value="' + c.max + '"></div>';
  }).join('');
}

async function adminSaveCriteria() {
  if (!checkPermission("ADMIN")) return;
  criteriaList.forEach(function(c, idx) {
    if (document.getElementById('cv-' + idx)) c.vi = document.getElementById('cv-' + idx).value;
    if (document.getElementById('ce-' + idx)) c.en = document.getElementById('ce-' + idx).value;
    if (document.getElementById('cm-' + idx)) c.max = parseInt(document.getElementById('cm-' + idx).value) || c.max;
  });
  localStorage.setItem('CRIT_LIST', JSON.stringify(criteriaList)); renderEvalCards(); populateLineDropdowns();
  await sendActionToSheet({ action: "update_criteria", data: criteriaList });
  alert("✅ Đã lưu thay đổi hạng mục!");
}

function saveGasUrl() { if (!checkPermission("ADMIN")) return; if (document.getElementById('gas-url-input')) { gasUrl = document.getElementById('gas-url-input').value.trim(); localStorage.setItem('GAS_WEBAPP_URL', gasUrl); } alert("✅ Đã lưu link Web App!"); if (gasUrl) syncFromGoogleSheet(true); }
async function pushCriteriaToSheet() { if (!checkPermission("ADMIN")) return; await sendActionToSheet({ action: "init_criteria", criteria: criteriaList }); await syncFromGoogleSheet(true); }
/* === [KẾT THÚC KHỐI 39/40] === */

/* === [BẮT ĐẦU KHỐI 40/40: ĐỒNG BỘ GOOGLE SHEET & KHỞI CHẠY ỨNG DỤNG] === */
async function syncFromGoogleSheet(showAlert) {
  const targetUrl = HARDCODED_GAS_URL || gasUrl;
  if (!targetUrl) return;
  setSyncText("Đang đồng bộ...");
  try {
    const res = await fetch(targetUrl, { method: "GET", redirect: "follow" });
    const data = await res.json();
    if (data.status === "success") {
      if (data.criteria && data.criteria.length > 0) { criteriaList = data.criteria.map(function(c) { return { id: c.ID, en: c.TitleEN, vi: c.TitleVI, max: Number(c.MaxScore) }; }); localStorage.setItem('CRIT_LIST', JSON.stringify(criteriaList)); }
      if (data.employees) { employees = data.employees.map(function(e) { return { id: String(e.ID), name: e.Name, area: e.Area }; }); localStorage.setItem('EMP_LIST', JSON.stringify(employees)); }
      if (data.evaluations) { evaluations = data.evaluations.reverse(); localStorage.setItem('EVAL_LIST', JSON.stringify(evaluations)); }
      if (data.logs) { meritLogs = data.logs.reverse(); localStorage.setItem('MERIT_LOGS', JSON.stringify(meritLogs)); }
      if (data.feedbacks) { feedbackLogs = data.feedbacks.reverse(); localStorage.setItem('FEEDBACK_LOGS', JSON.stringify(feedbackLogs)); }
      if (data.transfers) { transferLogs = data.transfers.reverse(); localStorage.setItem('TRANSFER_LOGS', JSON.stringify(transferLogs)); }
      if (data.pipPlans) { pipPlans = data.pipPlans.reverse(); localStorage.setItem('PIP_PLANS', JSON.stringify(pipPlans)); }
      if (data.auditLogs) { auditLogs = data.auditLogs.reverse(); localStorage.setItem('AUDIT_LOGS', JSON.stringify(auditLogs)); }

      try { populateLineDropdowns(); } catch (e1) { console.warn("populateLineDropdowns:", e1); }
      try { renderEvalCards(); } catch (e2) { console.warn("renderEvalCards:", e2); }
      try { renderMeritLogs(); } catch (e3) { console.warn("renderMeritLogs:", e3); }
      try { renderFeedbacks(); } catch (e4) { console.warn("renderFeedbacks:", e4); }
      try { renderTransferHistory(); } catch (e5) { console.warn("renderTransferHistory:", e5); }
      try { renderPipManagementTab(); } catch (e6) { console.warn("renderPipManagementTab:", e6); }
      try { renderAuditLogs(); } catch (e7) { console.warn("renderAuditLogs:", e7); }
      try { renderFullEmpList(); } catch (e8) { console.warn("renderFullEmpList:", e8); }
      try { renderAdminCriteria(); } catch (e9) { console.warn("renderAdminCriteria:", e9); }
      try { updateDashboard(); } catch (e10) { console.warn("updateDashboard:", e10); }

      setSyncText('Đồng bộ (' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ')');
      if (showAlert) alert("✅ Đồng bộ dữ liệu từ Google Sheet thành công!");
    } else {
      setSyncText("Lỗi Sheet!");
      if (showAlert) alert("❌ Sheet báo lỗi: " + (data.message || ""));
    }
  } catch (e) {
    setSyncText("Lỗi đồng bộ!");
    if (showAlert) alert("❌ Lỗi đồng bộ: " + e.message);
  }
}

async function initApp() {
  applySavedTheme(); updateLeaderLockBadge();
  if (document.getElementById('gas-url-input')) document.getElementById('gas-url-input').value = gasUrl;
  if (document.getElementById('adm-role-mode')) document.getElementById('adm-role-mode').value = currentRole;
  try { loadScoreRulesToForm(); } catch (e) {}
  try { populateLineDropdowns(); } catch (e) {}
  try { updateLevelOptions(); } catch (e) {}
  try { renderEvalCards(); renderMeritLogs(); renderFeedbacks(); renderTransferHistory(); renderPipManagementTab(); renderAuditLogs(); renderFullEmpList(); renderAdminCriteria(); } catch (e) {}
  ensureExternalLibsLoaded(function() { try { updateDashboard(); } catch (e) {} });
  await syncFromGoogleSheet(false);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initApp);
else initApp();
/* === [KẾT THÚC KHỐI 40/40] === */

