/* === [BẮT ĐẦU KHỐI JS 1/18: CẤU HÌNH PHIÊN BẢN, LINK SHEET, LEADER & 12 HẠNG MỤC 100Đ] === */
const APP_UI_VERSION = "v4.0-Win11";
const HARDCODED_GAS_URL ="https://script.google.com/macros/s/AKfycbxQoa91WDXSoWnx-e7j_lg7vKnOi9FYYs9mdEqyzTiMGefUKZxIjZEscZtA01jWhTwq/exec";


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
  "Mr.Duyen", "Mrs.Dieu", "Mr.Duy", "Mrs.Phuong",
  "Mr.Dong", "Mrs.Sang", "Mrs.Hanh", "Mrs.Chau",
  "Mrs.Hieu", "Mrs.Xuan", "Mrs.Hang", "Mr.Dinh",
  "Mrs.Quy", "Mr.Tien", "Mr.Chuong", "Mr.Dy", "Mrs.Hien"
];

const DEFAULT_AREAS = [
  "EOL", "SBR +Lumbar", "Soldering+ Punching", "Stitching", "Taping", "Taping HOD", "W/H + ITCU"
];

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
/* === [KẾT THÚC KHỐI JS 1/18] === */


/* === [BẮT ĐẦU KHỐI JS 2/18: BIẾN TOÀN CỤC & HÀM GỬI DỮ LIỆU CHỐNG CORS] === */
let employees = JSON.parse(localStorage.getItem('EMP_LIST')) || [];
let criteriaList = JSON.parse(localStorage.getItem('CRIT_LIST')) || DEFAULT_CRITERIA;
if (!criteriaList || criteriaList.length === 0) criteriaList = DEFAULT_CRITERIA;
let evaluations = JSON.parse(localStorage.getItem('EVAL_LIST')) || [];
let meritLogs = JSON.parse(localStorage.getItem('MERIT_LOGS')) || [];
let feedbackLogs = JSON.parse(localStorage.getItem('FEEDBACK_LOGS')) || [];
let transferLogs = JSON.parse(localStorage.getItem('TRANSFER_LOGS')) || [];
let gasUrl = HARDCODED_GAS_URL;
localStorage.setItem('GAS_WEBAPP_URL', HARDCODED_GAS_URL);

let levelPctRules = JSON.parse(localStorage.getItem('LEVEL_PCT_RULES')) || {
  lightMin: 5, lightMax: 25,
  medMin: 30, medMax: 60,
  heavyMin: 65, heavyMax: 100,
  goodMin: 10, goodMax: 40,
  greatMin: 45, greatMax: 100
};

let adminPass = localStorage.getItem('ADMIN_PASS') || "admin123";
let leaderPass = localStorage.getItem('LEADER_PASS') || "leader123";
let currentRole = localStorage.getItem('ROLE_MODE') || "ADMIN";
let isAdminUnlocked = false;
let isLeaderUnlocked = false;
let editingLogId = null;
let selectedDetailEmpIds = [];
let parsedExcelEmployees = [];
let pendingRemoteVersion = "";
let barChartInst = null, donutChartInst = null, weakChartInst = null, bellChartInst = null;
let detailRadarInst = null, detailGradeBarInst = null, meritTrendInst = null, meritDonutInst = null;

function ensureExternalLibsLoaded(callback) {
  if (typeof Chart !== 'undefined') {
    if (callback) callback();
    return;
  }
  const s = document.createElement('script');
  s.src = "https://jsdelivr.net";
  s.onload = function() { if (callback) callback(); };
  document.head.appendChild(s);
}

async function sendActionToSheet(payloadObj) {
  const targetUrl = HARDCODED_GAS_URL || gasUrl;
  if (!targetUrl) return { status: "local_only" };
  const encoded = encodeURIComponent(JSON.stringify(payloadObj));
  if (encoded.length < 1800) {
    const res = await fetch(targetUrl + "?payload=" + encoded, { method: "GET", redirect: "follow" });
    return await res.json();
  } else {
    const res = await fetch(targetUrl, { method: "POST", redirect: "follow", body: JSON.stringify(payloadObj) });
    return await res.json();
  }
}
/* === [KẾT THÚC KHỐI JS 2/18] === */
/* === [BẮT ĐẦU KHỐI JS 3/18: ĐỊNH DẠNG DỮ LIỆU, THEME & CẬP NHẬT] === */
function escHtml(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formatNum(n) {
  const num = Number(n) || 0;
  return Number.isInteger(num) ? String(num) : String(Number(num.toFixed(1)));
}

function formatShortDate(rawVal) {
  const s = String(rawVal || '').trim();
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const d = new Date(s);
  if (!isNaN(d.getTime())) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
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

function checkWebDesignUpdate(remoteConfigJson) {
  if (!remoteConfigJson || !remoteConfigJson.version) return;
  const targetVer = String(remoteConfigJson.version).trim();
  const dismissedVer = sessionStorage.getItem('DISMISSED_VER');
  if (targetVer <= APP_UI_VERSION || dismissedVer === targetVer) return;
  pendingRemoteVersion = targetVer;
  const bar = document.getElementById('update-notify-bar');
  const tag = document.getElementById('new-version-tag');
  const noteEl = document.getElementById('new-version-notes');
  if (tag) tag.textContent = targetVer;
  if (noteEl) noteEl.textContent = remoteConfigJson.changelog ? ("Nội dung mới: " + remoteConfigJson.changelog) : "";
  if (bar) bar.style.display = 'flex';
}

function approveWebUpdate() {
  const applyVer = pendingRemoteVersion || APP_UI_VERSION;
  localStorage.setItem('SAVED_UI_VERSION', applyVer);
  document.getElementById('update-notify-bar').style.display = 'none';
  initApp();
  alert("✅ Đã áp dụng bản cập nhật phần mềm (" + applyVer + ")!");
}

function dismissWebUpdate() {
  if (pendingRemoteVersion) sessionStorage.setItem('DISMISSED_VER', pendingRemoteVersion);
  document.getElementById('update-notify-bar').style.display = 'none';
}

function toggleTheme() {
  const isDark = document.body.classList.toggle('dark-mode');
  localStorage.setItem('UI_THEME', isDark ? 'dark' : 'light');
  document.getElementById('theme-icon').textContent = isDark ? '☀️' : '🌙';
  document.getElementById('theme-text').textContent = isDark ? 'Light Mode' : 'Dark Mode';
  updateDashboard();
}

function applySavedTheme() {
  const saved = localStorage.getItem('UI_THEME');
  if (saved === 'dark') {
    document.body.classList.add('dark-mode');
    document.getElementById('theme-icon').textContent = '☀️';
    document.getElementById('theme-text').textContent = 'Light Mode';
  }
}
/* === [KẾT THÚC KHỐI JS 3/18] === */
/* === [BẮT ĐẦU KHỐI JS 4/18: CẤU HÌNH TỶ LỆ % MỨC ĐỘ & PHÂN QUYỀN] === */
function loadScoreRulesToForm() {
  if (!document.getElementById('pct-light-min')) return;
  document.getElementById('pct-light-min').value = levelPctRules.lightMin;
  document.getElementById('pct-light-max').value = levelPctRules.lightMax;
  document.getElementById('pct-med-min').value = levelPctRules.medMin;
  document.getElementById('pct-med-max').value = levelPctRules.medMax;
  document.getElementById('pct-heavy-min').value = levelPctRules.heavyMin;
  document.getElementById('pct-heavy-max').value = levelPctRules.heavyMax;
  document.getElementById('pct-good-min').value = levelPctRules.goodMin;
  document.getElementById('pct-good-max').value = levelPctRules.goodMax;
  document.getElementById('pct-great-min').value = levelPctRules.greatMin;
  document.getElementById('pct-great-max').value = levelPctRules.greatMax;
}

function saveScoreRules() {
  if (!checkPermission("ADMIN")) return;
  levelPctRules = {
    lightMin: Math.max(1, Math.min(100, parseFloat(document.getElementById('pct-light-min').value) || 5)),
    lightMax: Math.max(1, Math.min(100, parseFloat(document.getElementById('pct-light-max').value) || 25)),
    medMin: Math.max(1, Math.min(100, parseFloat(document.getElementById('pct-med-min').value) || 30)),
    medMax: Math.max(1, Math.min(100, parseFloat(document.getElementById('pct-med-max').value) || 60)),
    heavyMin: Math.max(1, Math.min(100, parseFloat(document.getElementById('pct-heavy-min').value) || 65)),
    heavyMax: Math.max(1, Math.min(100, parseFloat(document.getElementById('pct-heavy-max').value) || 100)),
    goodMin: Math.max(1, Math.min(100, parseFloat(document.getElementById('pct-good-min').value) || 10)),
    goodMax: Math.max(1, Math.min(100, parseFloat(document.getElementById('pct-good-max').value) || 40)),
    greatMin: Math.max(1, Math.min(100, parseFloat(document.getElementById('pct-great-min').value) || 45)),
    greatMax: Math.max(1, Math.min(100, parseFloat(document.getElementById('pct-great-max').value) || 100))
  };
  localStorage.setItem('LEVEL_PCT_RULES', JSON.stringify(levelPctRules));
  updateScoreDropdownByCritAndLevel();
  alert("✅ Đã lưu cấu hình phạm vi tỷ lệ % gợi ý điểm theo mức độ!");
}

function checkPermission(requiredLevel) {
  if (currentRole === "VIEWER") {
    alert("⚠️ Hệ thống đang ở chế độ CHỈ XEM (Viewer). Vào tab Admin để mở quyền thao tác!");
    return false;
  }
  if (requiredLevel === "ADMIN") {
    if (currentRole !== "ADMIN") {
      alert("⚠️ Chức năng này yêu cầu quyền Quản trị viên (Admin)!");
      return false;
    }
    if (!isAdminUnlocked) {
      const pass = prompt("🔒 Thao tác này yêu cầu mật khẩu Admin (Mặc định: admin123):");
      if (pass === null) return false;
      if (pass !== adminPass) {
        alert("❌ Sai mật khẩu Admin! Bạn không có quyền thực hiện thao tác này.");
        return false;
      }
      isAdminUnlocked = true;
      const navLbl = document.getElementById('admin-nav-label');
      if (navLbl) navLbl.textContent = "Admin (Đã mở)";
    }
  }
  return true;
}

function unlockLeaderSession() {
  if (isLeaderUnlocked) {
    if (confirm("Phiên Leader đang mở khóa. Bạn có muốn khóa lại không?")) {
      isLeaderUnlocked = false;
      updateLeaderLockBadge();
    }
    return true;
  }
  const pass = prompt("🔐 Nhập mật khẩu Leader để xác thực ghi nhận Ưu/Nhược điểm (Mặc định: leader123):");
  if (pass === null) return false;
  if (pass !== leaderPass && pass !== adminPass) {
    alert("❌ Sai mật khẩu! Bạn không có quyền lưu đánh giá cho người khác.");
    return false;
  }
  isLeaderUnlocked = true;
  updateLeaderLockBadge();
  return true;
}

function updateLeaderLockBadge() {
  const badge = document.getElementById('leader-lock-badge');
  if (!badge) return;
  if (isLeaderUnlocked) {
    badge.className = "tag-good";
    badge.textContent = "🔓 Đã xác thực Leader (Bấm để khóa)";
  } else {
    badge.className = "tag-bad";
    badge.textContent = "🔒 Yêu cầu Mật khẩu Leader khi Lưu";
  }
}
/* === [KẾT THÚC KHỐI JS 4/18] === */
/* === [BẮT ĐẦU KHỐI JS 5/18: MẬT KHẨU & GỢI Ý ĐIỂM ĐỘNG THEO HẠNG MỤC + MỨC ĐỘ] === */
function saveLeaderPassword() {
  if (!checkPermission("ADMIN")) return;
  const lp = document.getElementById('adm-leader-pass').value.trim();
  if (lp.length < 4) return alert("Mật khẩu Leader phải có ít nhất 4 ký tự!");
  leaderPass = lp;
  localStorage.setItem('LEADER_PASS', leaderPass);
  document.getElementById('adm-leader-pass').value = "";
  alert("✅ Đã cập nhật mật khẩu Leader thành: " + leaderPass);
}

function openAdminTab(btn) {
  if (!isAdminUnlocked) {
    const pass = prompt("🔒 Nhập mật khẩu Admin để mở quản trị (Mặc định: admin123):");
    if (pass === null) return;
    if (pass !== adminPass) return alert("❌ Sai mật khẩu Admin!");
    isAdminUnlocked = true;
    document.getElementById('admin-nav-label').textContent = "Admin (Đã mở)";
  }
  switchTab('admin', btn);
}

function lockAdminSession() {
  isAdminUnlocked = false;
  document.getElementById('admin-nav-label').textContent = "Admin";
  switchTab('dashboard', document.querySelectorAll('.pill-btn')[0]);
  alert("🔒 Đã khóa phiên làm việc Admin!");
}

function updateAdminPermissions() {
  if (!checkPermission("ADMIN")) return;
  currentRole = document.getElementById('adm-role-mode').value;
  localStorage.setItem('ROLE_MODE', currentRole);
  alert("Đã cập nhật chế độ quyền hạn sang: " + currentRole);
}

function saveAdminPassword() {
  if (!checkPermission("ADMIN")) return;
  const np = document.getElementById('adm-new-pass').value.trim();
  if (np.length < 4) return alert("Mật khẩu mới phải có ít nhất 4 ký tự!");
  adminPass = np;
  localStorage.setItem('ADMIN_PASS', adminPass);
  document.getElementById('adm-new-pass').value = "";
  alert("✅ Đã đổi mật khẩu Admin thành công!");
}

function updateLevelOptions(preserveLevel) {
  const typeEl = document.getElementById('log-type');
  const lvlEl = document.getElementById('log-level');
  if (!typeEl || !lvlEl) return;
  const oldVal = preserveLevel || lvlEl.value;
  if (typeEl.value === 'MINUS') {
    lvlEl.innerHTML =
      '<option value="Nhắc nhở">⚪ Nhắc nhở</option>' +
      '<option value="Nhẹ">🟡 Nhẹ</option>' +
      '<option value="Nặng">🟠 Nặng</option>' +
      '<option value="Rất nặng">🔴 Rất nặng</option>';
  } else {
    lvlEl.innerHTML =
      '<option value="Khích lệ">✨ Khích lệ</option>' +
      '<option value="Tốt">🟢 Tốt</option>' +
      '<option value="Rất tốt">🌟 Rất tốt</option>';
  }
  if (oldVal && Array.from(lvlEl.options).some(function(o) { return o.value === oldVal; })) {
    lvlEl.value = oldVal;
  }
  updateScoreDropdownByCritAndLevel();
}

function updateScoreDropdownByCritAndLevel(preserveAbsVal) {
  const critId = document.getElementById('log-crit') ? document.getElementById('log-crit').value : "C1";
  const type = document.getElementById('log-type') ? document.getElementById('log-type').value : "MINUS";
  const level = document.getElementById('log-level') ? document.getElementById('log-level').value : "Nhẹ";
  const scoreSel = document.getElementById('log-score-delta');
  if (!scoreSel) return;

  const critObj = criteriaList.find(function(c) { return c.id === critId; }) || DEFAULT_CRITERIA[0];
  const maxScore = Number(critObj.max) || 20;
  const sign = type === 'MINUS' ? -1 : 1;
  const prefix = type === 'MINUS' ? '-' : '+';

  let candidates = [];
  if (level === 'Nhắc nhở') {
    candidates = [0, 0.5];
  } else if (level === 'Khích lệ') {
    candidates = [0.5];
  } else {
    let minPct = 5, maxPct = 25;
    if (level === 'Nhẹ') { minPct = levelPctRules.lightMin; maxPct = levelPctRules.lightMax; }
    else if (level === 'Nặng') { minPct = levelPctRules.medMin; maxPct = levelPctRules.medMax; }
    else if (level === 'Rất nặng') { minPct = levelPctRules.heavyMin; maxPct = levelPctRules.heavyMax; }
    else if (level === 'Tốt') { minPct = levelPctRules.goodMin; maxPct = levelPctRules.goodMax; }
    else if (level === 'Rất tốt') { minPct = levelPctRules.greatMin; maxPct = levelPctRules.greatMax; }

    let rawMin = Math.round(((maxScore * minPct) / 100) * 2) / 2;
    let rawMax = Math.round(((maxScore * maxPct) / 100) * 2) / 2;
    if (rawMin < 0.5) rawMin = 0.5;
    if (rawMax > maxScore) rawMax = maxScore;
    if (rawMax < rawMin) rawMax = rawMin;

    const step = maxScore <= 5 ? 0.5 : 1;
    for (let v = rawMin; v <= rawMax + 0.001; v += step) {
      const cleanV = Number(v.toFixed(1));
      if (cleanV <= maxScore) candidates.push(cleanV);
    }
    if (candidates.length === 0) candidates.push(Math.min(maxScore, 0.5));
  }

  scoreSel.innerHTML = candidates.map(function(val) {
    const signedVal = val === 0 ? 0 : (sign * val);
    const label = val === 0 ? '0 điểm (Chỉ nhắc nhở)' : (prefix + formatNum(val) + ' điểm (Tối đa hạng mục: ' + maxScore + 'đ)');
    return '<option value="' + signedVal + '">' + label + '</option>';
  }).join('');

  if (preserveAbsVal !== undefined && preserveAbsVal !== null) {
    const targetSigned = Number(preserveAbsVal) === 0 ? 0 : (sign * Math.abs(Number(preserveAbsVal)));
    if (Array.from(scoreSel.options).some(function(o) { return Number(o.value) === targetSigned; })) {
      scoreSel.value = String(targetSigned);
    } else {
      const opt = document.createElement('option');
      opt.value = String(targetSigned);
      opt.textContent = (targetSigned > 0 ? '+' : '') + formatNum(targetSigned) + ' điểm (Đã lưu)';
      scoreSel.appendChild(opt);
      scoreSel.value = String(targetSigned);
    }
  }
}
/* === [KẾT THÚC KHỐI JS 5/18] === */
/* === [BẮT ĐẦU KHỐI JS 6/18: CHUYỂN TAB, LEADER PHỤ TRÁCH & HỘP GỢI Ý NV] === */
function switchTab(id, btn) {
  document.querySelectorAll('.tab-section').forEach(function(s) { s.classList.remove('active'); });
  document.querySelectorAll('.pill-btn').forEach(function(b) { b.classList.remove('active'); });
  document.getElementById(id).classList.add('active');
  if (btn) btn.classList.add('active');
  if (id === 'dashboard' || id === 'detailreport') updateDashboard();
  if (id === 'meritlog') renderMeritLogs();
  if (id === 'feedbacktab') renderFeedbacks();
  if (id === 'admin') renderTransferHistory();
}

function buildLeaderOptionsForLine(lineName) {
  const assigned = LINE_LEADERS_MAP[lineName] || [];
  let html = '<option value="">-- Chọn Line Leader / Sup --</option>';
  if (assigned.length > 0) {
    html += '<optgroup label="⭐ Leader phụ trách ' + escHtml(lineName) + '">';
    assigned.forEach(function(ld) { html += '<option value="' + escHtml(ld) + '">' + escHtml(ld) + ' (Phụ trách)</option>'; });
    html += '</optgroup>';
    const others = ALL_LINE_LEADERS.filter(function(ld) { return !assigned.includes(ld); });
    html += '<optgroup label="📋 Leader công đoạn khác">';
    others.forEach(function(ld) { html += '<option value="' + escHtml(ld) + '">' + escHtml(ld) + '</option>'; });
    html += '</optgroup>';
  } else {
    ALL_LINE_LEADERS.forEach(function(ld) { html += '<option value="' + escHtml(ld) + '">' + escHtml(ld) + '</option>'; });
  }
  return html;
}

function onLineChangeForLeader(prefix) {
  const lineVal = document.getElementById(prefix + '-line').value;
  const selId = prefix === 'log' ? 'log-evaluator' : 'eval-leader';
  const selEl = document.getElementById(selId);
  if (selEl) {
    selEl.innerHTML = buildLeaderOptionsForLine(lineVal);
    const assigned = LINE_LEADERS_MAP[lineVal] || [];
    if (assigned.length === 1) selEl.value = assigned[0];
  }
  showEmpSuggest(prefix);
}

function populateLineDropdowns() {
  const empAreas = employees.map(function(e) { return String(e.area || '').trim(); }).filter(Boolean);
  const lines = [...new Set(DEFAULT_AREAS.concat(empAreas))].sort();
  ['f-line', 'eval-line', 'log-line', 'fb-line', 'tr-to-line'].forEach(function(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const cur = el.value;
    const first = id === 'f-line' ? '<option value="">Tất cả công đoạn</option>' : (id === 'tr-to-line' ? '<option value="">-- Chọn công đoạn mới --</option>' : '<option value="">-- Tất cả công đoạn --</option>');
    el.innerHTML = first + lines.map(function(l) { return '<option value="' + escHtml(l) + '" ' + (l === cur ? 'selected' : '') + '>' + escHtml(l) + '</option>'; }).join('');
  });

  const logEvalEl = document.getElementById('log-evaluator');
  if (logEvalEl) {
    const curLogEval = logEvalEl.value;
    logEvalEl.innerHTML = buildLeaderOptionsForLine(document.getElementById('log-line').value);
    if (curLogEval) logEvalEl.value = curLogEval;
  }
  const evalLeaderEl = document.getElementById('eval-leader');
  if (evalLeaderEl) {
    const curEvalLeader = evalLeaderEl.value;
    evalLeaderEl.innerHTML = buildLeaderOptionsForLine(document.getElementById('eval-line').value);
    if (curEvalLeader) evalLeaderEl.value = curEvalLeader;
  }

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
/* === [KẾT THÚC KHỐI JS 6/18] === */
/* === [BẮT ĐẦU KHỐI JS 7/18: HỘP GỢI Ý & NHẬN DIỆN MÃ NHÂN VIÊN] === */
function showEmpSuggest(prefix) {
  const inp = document.getElementById(prefix + '-emp-input');
  const box = document.getElementById(prefix + '-emp-suggest');
  const lineEl = document.getElementById(prefix + '-line');
  const line = lineEl ? lineEl.value : "";
  if (!inp || !box) return;

  const kw = inp.value.trim().toLowerCase();
  const baseList = line ? employees.filter(function(e) { return String(e.area).trim() === line; }) : employees;
  const matched = baseList.filter(function(e) {
    return !kw || String(e.id).toLowerCase().includes(kw) || String(e.name).toLowerCase().includes(kw);
  }).slice(0, 30);

  if (matched.length === 0) {
    box.innerHTML = '<div class="suggest-item" style="color:var(--muted);">Không tìm thấy nhân viên phù hợp</div>';
  } else {
    box.innerHTML = matched.map(function(e) {
      return '<div class="suggest-item" onmousedown="pickEmpSuggest(\'' + prefix + '\', \'' + escHtml(e.id) + '\')">' +
        '<strong style="color:var(--accent);">[' + escHtml(e.id) + ']</strong> ' + escHtml(e.name) + ' <small style="color:var(--muted);">(' + escHtml(e.area) + ')</small>' +
      '</div>';
    }).join('');
  }
  box.style.display = 'block';
}

function pickEmpSuggest(prefix, empId) {
  const emp = employees.find(function(e) { return String(e.id) === String(empId); });
  const inp = document.getElementById(prefix + '-emp-input');
  const box = document.getElementById(prefix + '-emp-suggest');
  if (emp && inp) {
    inp.value = '[' + emp.id + '] ' + emp.name + ' (' + emp.area + ')';
    const lineEl = document.getElementById(prefix + '-line');
    if (lineEl) {
      lineEl.value = String(emp.area).trim();
      if (prefix === 'log' || prefix === 'eval') onLineChangeForLeader(prefix);
    }
  }
  if (box) box.style.display = 'none';
  if (prefix === 'eval') loadExistingEvalIfAny();
}

document.addEventListener('click', function(e) {
  if (!e.target.closest('.autocomplete-wrap')) {
    document.querySelectorAll('.suggest-box').forEach(function(b) { b.style.display = 'none'; });
  }
});

function resolveEmployeeFromInput(val) {
  const txt = String(val || '').trim();
  if (!txt) return null;
  const matchBracket = txt.match(/^\[([^\]]+)\]/);
  if (matchBracket && matchBracket[1]) {
    const code = String(matchBracket[1]).trim().toLowerCase();
    return employees.find(function(e) { return String(e.id).trim().toLowerCase() === code; }) || null;
  }
  return employees.find(function(e) {
    return String(e.id).trim().toLowerCase() === txt.toLowerCase() ||
           String(e.name).trim().toLowerCase() === txt.toLowerCase();
  }) || null;
}
/* === [KẾT THÚC KHỐI JS 7/18] === */
/* === [BẮT ĐẦU KHỐI JS 8/18: SỬA (PASS ADMIN) & LƯU ƯU / NHƯỢC ĐIỂM] === */
function startEditMeritLog(logId) {
  if (!checkPermission("ADMIN")) return;
  const item = meritLogs.find(function(l) { return String(l.LogID) === String(logId); });
  if (!item) return alert("Không tìm thấy bản ghi cần sửa!");

  editingLogId = String(item.LogID);
  document.getElementById('log-date').value = formatShortDate(item.Date);
  document.getElementById('log-line').value = String(item.Area || "").trim();
  onLineChangeForLeader('log');
  document.getElementById('log-emp-input').value = '[' + item.EmpID + '] ' + item.EmpName + ' (' + item.Area + ')';
  document.getElementById('log-crit').value = item.CritID || "C1";
  document.getElementById('log-type').value = item.Type || "MINUS";
  updateLevelOptions(item.Level);
  updateScoreDropdownByCritAndLevel(getLogDelta(item));
  document.getElementById('log-deduct-prod').value = item.DeductProd || "Không";
  document.getElementById('log-note').value = item.Note || "";
  if (item.Evaluator) document.getElementById('log-evaluator').value = item.Evaluator;

  const headingEl = document.getElementById('merit-form-heading');
  if (headingEl) headingEl.innerHTML = '✏️ Đang Chỉnh Sửa Bản Ghi Của <span style="color:var(--accent-blue);">[' + escHtml(item.EmpID) + '] ' + escHtml(item.EmpName) + '</span>';
  const cancelBtn = document.getElementById('btn-cancel-edit-log');
  if (cancelBtn) cancelBtn.style.display = 'inline-block';
  const saveBtn = document.getElementById('btn-save-merit');
  if (saveBtn) saveBtn.textContent = '💾 Cập Nhật Bản Ghi Đã Sửa';

  document.getElementById('merit-form-panel').scrollIntoView({ behavior: 'smooth' });
}

function cancelEditMeritLog() {
  editingLogId = null;
  document.getElementById('log-note').value = "";
  const headingEl = document.getElementById('merit-form-heading');
  if (headingEl) headingEl.textContent = '⚡ Ghi Nhận Ưu Điểm (Cộng Điểm) & Nhược Điểm (Trừ Điểm)';
  const cancelBtn = document.getElementById('btn-cancel-edit-log');
  if (cancelBtn) cancelBtn.style.display = 'none';
  const saveBtn = document.getElementById('btn-save-merit');
  if (saveBtn) saveBtn.textContent = '🔐 Xác Thực & Lưu Điểm';
}

async function saveMeritLog() {
  if (editingLogId) {
    if (!checkPermission("ADMIN")) return;
  } else {
    if (!checkPermission("LEADER")) return;
    if (!isLeaderUnlocked && !unlockLeaderSession()) return;
  }

  const dateVal = document.getElementById('log-date').value;
  const emp = resolveEmployeeFromInput(document.getElementById('log-emp-input').value);
  const critId = document.getElementById('log-crit').value;
  const type = document.getElementById('log-type').value;
  const levelName = document.getElementById('log-level').value;
  const deltaVal = parseFloat(document.getElementById('log-score-delta').value) || 0;
  const deductProd = document.getElementById('log-deduct-prod') ? document.getElementById('log-deduct-prod').value : "Không";
  const note = document.getElementById('log-note').value.trim();
  const evaluator = document.getElementById('log-evaluator').value.trim();

  if (!dateVal) return alert("Vui lòng chọn ngày ghi nhận!");
  if (!emp) return alert("Vui lòng gõ Mã NV và chọn nhân viên từ danh sách gợi ý!");
  if (!note) return alert("Vui lòng nhập nội dung sự việc cụ thể!");
  if (!evaluator) return alert("Vui lòng chọn Line Leader / Sup ghi nhận!");

  const crit = criteriaList.find(function(c) { return c.id === critId; }) || DEFAULT_CRITERIA[0];
  const period = dateVal.substring(0, 7);
  const targetLogId = editingLogId ? editingLogId : ("LOG_" + Date.now());
  const actionType = editingLogId ? "update_log" : "add_log";

  const logItem = {
    LogID: targetLogId, Timestamp: new Date().toISOString(), Date: dateVal, Period: period,
    EmpID: emp.id, EmpName: emp.name, Area: emp.area, CritID: crit.id, CritName: crit.vi,
    Type: type, Level: levelName, Delta: deltaVal, DeductProd: deductProd, Note: note, Evaluator: evaluator
  };

  setSyncText(editingLogId ? "Đang cập nhật..." : "Đang lưu lên Sheet...");
  try {
    const resJson = await sendActionToSheet({
      action: actionType,
      log: {
        logId: logItem.LogID, timestamp: logItem.Timestamp, date: logItem.Date, period: logItem.Period,
        empId: logItem.EmpID, empName: logItem.EmpName, area: logItem.Area, critId: logItem.CritID,
        critName: logItem.CritName, type: logItem.Type, level: logItem.Level, delta: logItem.Delta,
        deductProd: logItem.DeductProd, note: logItem.Note, evaluator: logItem.Evaluator
      }
    });

    if (resJson.status === "success" || resJson.status === "local_only") {
      if (editingLogId) {
        const idx = meritLogs.findIndex(function(l) { return String(l.LogID) === String(editingLogId); });
        if (idx >= 0) meritLogs[idx] = logItem;
        cancelEditMeritLog();
      } else {
        meritLogs.unshift(logItem);
        document.getElementById('log-note').value = "";
      }
      localStorage.setItem('MERIT_LOGS', JSON.stringify(meritLogs));
      renderMeritLogs(); renderEvalCards(); updateDashboard();
      if (resJson.status === "success") await syncFromGoogleSheet(false);
      const signStr = deltaVal > 0 ? ('+' + formatNum(deltaVal)) : formatNum(deltaVal);
      alert("✅ Đã " + (actionType === "update_log" ? "cập nhật" : "lưu") + " thành công: [" + levelName + " (" + signStr + "đ) | Trừ NS: " + deductProd + "] cho [" + emp.id + "] " + emp.name + "!");
    } else {
      alert("❌ Google Sheet báo lỗi: " + (resJson.message || "Không lưu được"));
    }
  } catch (e) {
    setSyncText("Lỗi lưu Sheet!");
    alert("❌ Lỗi kết nối Google Sheet: " + e.message);
  }
}
/* === [KẾT THÚC KHỐI JS 8/18] === */
/* === [BẮT ĐẦU KHỐI JS 9/18: HIỂN THỊ & XÓA BẢNG NHẬT KÝ ƯU / NHƯỢC ĐIỂM] === */
function renderMeritLogs() {
  const searchEl = document.getElementById('log-search');
  const kw = searchEl ? searchEl.value.toLowerCase() : "";
  const list = meritLogs.filter(function(l) {
    return String(l.EmpID).toLowerCase().includes(kw) || String(l.EmpName).toLowerCase().includes(kw) || String(l.CritName).toLowerCase().includes(kw) || String(l.Note).toLowerCase().includes(kw);
  });
  const countEl = document.getElementById('log-total-count');
  if (countEl) countEl.textContent = list.length;

  const tbody = document.getElementById('merit-log-tbody');
  if (!tbody) return;
  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="12" class="tc" style="color:var(--muted);padding:20px;">Chưa có lịch sử Ưu điểm / Vi phạm nào.</td></tr>';
  } else {
    tbody.innerHTML = list.map(function(l) {
      const isPlus = l.Type === 'PLUS';
      const dVal = getLogDelta(l);
      const badge = isPlus ? '<span class="tag-good">🟢 Ưu điểm</span>' : '<span class="tag-bad">🔴 Nhược điểm</span>';
      const deltaBadge = dVal > 0
        ? '<strong style="color:#10b981;">+' + formatNum(dVal) + 'đ</strong>'
        : (dVal < 0 ? '<strong style="color:#f43f5e;">' + formatNum(dVal) + 'đ</strong>' : '<strong style="color:var(--muted);">0đ</strong>');
      const isDeduct = String(l.DeductProd || "Không").trim() === "Có";
      const prodBadge = isDeduct ? '<span class="tag-bad">⚠️ Có</span>' : '<span style="color:var(--muted);font-weight:600;">Không</span>';
      return '<tr class="row-hover" onclick="jumpToDetailForEmp(\'' + escHtml(l.EmpID) + '\')">' +
        '<td>' + escHtml(formatShortDate(l.Date)) + '</td>' +
        '<td><strong>' + escHtml(l.EmpID) + '</strong></td>' +
        '<td><strong>' + escHtml(l.EmpName) + '</strong></td>' +
        '<td>' + escHtml(l.Area) + '</td>' +
        '<td>' + escHtml(l.CritName) + '</td>' +
        '<td class="tc">' + badge + '</td>' +
        '<td class="tc"><strong>' + escHtml(l.Level || '-') + '</strong></td>' +
        '<td class="tc">' + deltaBadge + '</td>' +
        '<td class="tc">' + prodBadge + '</td>' +
        '<td>' + escHtml(l.Note) + '</td>' +
        '<td>' + escHtml(l.Evaluator) + '</td>' +
        '<td class="tc" style="white-space:nowrap;" onclick="event.stopPropagation()">' +
          '<button onclick="startEditMeritLog(\'' + escHtml(l.LogID) + '\')" style="background:#3b82f6;color:#fff;border:none;padding:3px 8px;border-radius:6px;cursor:pointer;margin-right:4px;">✏️ Sửa</button>' +
          '<button onclick="deleteMeritLog(\'' + escHtml(l.LogID) + '\')" style="background:#f43f5e;color:#fff;border:none;padding:3px 8px;border-radius:6px;cursor:pointer;">Xóa</button>' +
        '</td>' +
      '</tr>';
    }).join('');
  }
  ensureExternalLibsLoaded(function() { renderMeritTabCharts(meritLogs || []); });
}

async function deleteMeritLog(logId) {
  if (!checkPermission("ADMIN")) return;
  if (!confirm("Xóa bản ghi lịch sử này?")) return;
  meritLogs = meritLogs.filter(function(l) { return String(l.LogID) !== String(logId); });
  localStorage.setItem('MERIT_LOGS', JSON.stringify(meritLogs));
  renderMeritLogs(); renderEvalCards(); updateDashboard();
  await sendActionToSheet({ action: "delete_log", logId: logId });
  await syncFromGoogleSheet(false);
}
/* === [KẾT THÚC KHỐI JS 9/18] === */
/* === [BẮT ĐẦU KHỐI JS 10/18: QUẢN LÝ PHẢN HỒI CỦA NHÂN VIÊN] === */
async function saveFeedback() {
  const dateVal = document.getElementById('fb-date').value;
  const emp = resolveEmployeeFromInput(document.getElementById('fb-emp-input').value);
  const content = document.getElementById('fb-content').value.trim();

  if (!dateVal) return alert("Vui lòng chọn Ngày / Tháng / Năm phản hồi!");
  if (!emp) return alert("Vui lòng nhập Mã NV và chọn nhân viên từ danh sách gợi ý!");
  if (!content) return alert("Vui lòng nhập nội dung phản hồi!");

  const fbItem = {
    FeedbackID: "FB_" + Date.now(), Timestamp: new Date().toISOString(), Date: dateVal, Period: dateVal.substring(0, 7),
    EmpID: emp.id, EmpName: emp.name, Area: emp.area, Content: content, Status: "Chờ phản hồi"
  };

  setSyncText("Đang lưu phản hồi...");
  try {
    const resJson = await sendActionToSheet({
      action: "add_feedback",
      feedback: { fbId: fbItem.FeedbackID, timestamp: fbItem.Timestamp, date: fbItem.Date, period: fbItem.Period, empId: fbItem.EmpID, empName: fbItem.EmpName, area: fbItem.Area, content: fbItem.Content, status: fbItem.Status }
    });
    if (resJson.status === "success" || resJson.status === "local_only") {
      feedbackLogs.unshift(fbItem);
      localStorage.setItem('FEEDBACK_LOGS', JSON.stringify(feedbackLogs));
      document.getElementById('fb-content').value = "";
      renderFeedbacks();
      if (resJson.status === "success") await syncFromGoogleSheet(false);
      alert("✅ Đã lưu phản hồi của nhân viên [" + emp.id + "] " + emp.name + "!");
    }
  } catch (e) { setSyncText("Lỗi lưu phản hồi!"); }
}

function renderFeedbacks() {
  const kw = document.getElementById('fb-search') ? document.getElementById('fb-search').value.toLowerCase() : "";
  const list = feedbackLogs.filter(function(f) {
    return String(f.EmpID).toLowerCase().includes(kw) || String(f.EmpName).toLowerCase().includes(kw) || String(f.Content).toLowerCase().includes(kw);
  });
  const cntEl = document.getElementById('fb-total-count');
  if (cntEl) cntEl.textContent = list.length;

  const tbody = document.getElementById('fb-tbody');
  if (!tbody) return;
  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="tc" style="color:var(--muted);padding:20px;">Chưa có phản hồi hoặc kiến nghị nào từ nhân viên.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map(function(f) {
    const isDone = String(f.Status).trim() === "Đã giải đáp";
    const stBadge = isDone ? '<span class="tag-good">✅ Đã giải đáp</span>' : '<span class="tag-bad">⏳ Chờ phản hồi</span>';
    return '<tr class="row-hover" onclick="jumpToDetailForEmp(\'' + escHtml(f.EmpID) + '\')"><td>' + escHtml(formatShortDate(f.Date)) + '</td><td><strong>' + escHtml(f.EmpID) + '</strong></td><td><strong>' + escHtml(f.EmpName) + '</strong></td><td>' + escHtml(f.Area) + '</td><td>' + escHtml(f.Content) + '</td><td class="tc">' + stBadge + '</td><td class="tc" onclick="event.stopPropagation()">' +
      '<button onclick="toggleFeedbackStatus(\'' + escHtml(f.FeedbackID) + '\')" class="btn-action" style="padding:3px 8px;font-size:11.5px;margin-right:4px;">Đổi trạng thái</button>' +
      '<button onclick="deleteFeedback(\'' + escHtml(f.FeedbackID) + '\')" style="background:#f43f5e;color:#fff;border:none;padding:3px 8px;border-radius:6px;cursor:pointer;">Xóa</button>' +
    '</td></tr>';
  }).join('');
}

async function toggleFeedbackStatus(fbId) {
  if (!checkPermission("ADMIN")) return;
  const item = feedbackLogs.find(function(f) { return String(f.FeedbackID) === String(fbId); });
  if (item) item.Status = (item.Status === "Đã giải đáp") ? "Chờ phản hồi" : "Đã giải đáp";
  localStorage.setItem('FEEDBACK_LOGS', JSON.stringify(feedbackLogs));
  renderFeedbacks();
  await sendActionToSheet({ action: "toggle_feedback_status", fbId: fbId });
  await syncFromGoogleSheet(false);
}

async function deleteFeedback(fbId) {
  if (!checkPermission("ADMIN")) return;
  if (!confirm("Xóa phản hồi này?")) return;
  feedbackLogs = feedbackLogs.filter(function(f) { return String(f.FeedbackID) !== String(fbId); });
  localStorage.setItem('FEEDBACK_LOGS', JSON.stringify(feedbackLogs));
  renderFeedbacks();
  await sendActionToSheet({ action: "delete_feedback", fbId: fbId });
  await syncFromGoogleSheet(false);
}
/* === [KẾT THÚC KHỐI JS 10/18] === */

/* === [BẮT ĐẦU KHỐI JS 11/18: ĐIỀU CHUYỂN CÔNG ĐOẠN & XÓA DỮ LIỆU TEST] === */
async function executeAreaTransfer() {
  if (!checkPermission("ADMIN")) return;
  const emp = resolveEmployeeFromInput(document.getElementById('tr-emp-input').value);
  const toArea = document.getElementById('tr-to-line').value.trim();
  const effDate = document.getElementById('tr-date').value;
  const reason = document.getElementById('tr-reason').value.trim() || "Điều chuyển công đoạn";

  if (!emp) return alert("Vui lòng chọn nhân viên cần điều chuyển!");
  if (!toArea) return alert("Vui lòng chọn công đoạn mới!");
  if (!effDate) return alert("Vui lòng chọn ngày hiệu lực!");
  if (String(emp.area).trim() === toArea) return alert("Nhân viên này hiện đã thuộc công đoạn " + toArea + "!");

  const fromArea = emp.area;
  const trItem = {
    TransferID: "TR_" + Date.now(), Timestamp: new Date().toISOString(), EffectiveDate: effDate,
    EmpID: emp.id, EmpName: emp.name, FromArea: fromArea, ToArea: toArea, Reason: reason, ApprovedBy: "Admin"
  };

  setSyncText("Đang lưu điều chuyển...");
  const resJson = await sendActionToSheet({
    action: "transfer_employee_area",
    transfer: { transferId: trItem.TransferID, timestamp: trItem.Timestamp, effectiveDate: trItem.EffectiveDate, empId: trItem.EmpID, empName: trItem.EmpName, fromArea: trItem.FromArea, toArea: trItem.ToArea, reason: trItem.Reason, approvedBy: "Admin" }
  });

  if (resJson.status === "success" || resJson.status === "local_only") {
    emp.area = toArea;
    localStorage.setItem('EMP_LIST', JSON.stringify(employees));
    transferLogs.unshift(trItem);
    localStorage.setItem('TRANSFER_LOGS', JSON.stringify(transferLogs));
    document.getElementById('tr-emp-input').value = "";
    document.getElementById('tr-reason').value = "";
    renderTransferHistory(); renderFullEmpList(); populateLineDropdowns(); updateDashboard();
    if (resJson.status === "success") await syncFromGoogleSheet(false);
    alert("✅ Đã điều chuyển [" + emp.id + "] " + emp.name + " từ [" + fromArea + "] sang [" + toArea + "] từ ngày " + effDate + "!");
  }
}

function renderTransferHistory() {
  const tbody = document.getElementById('transfer-history-tbody');
  if (!tbody) return;
  if (!transferLogs || transferLogs.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="tc" style="color:var(--muted);padding:14px;">Chưa có lịch sử điều chuyển công đoạn nào.</td></tr>';
    return;
  }
  tbody.innerHTML = transferLogs.map(function(t) {
    return '<tr><td>' + escHtml(formatShortDate(t.EffectiveDate)) + '</td><td><strong>' + escHtml(t.EmpID) + '</strong></td><td><strong>' + escHtml(t.EmpName) + '</strong></td><td>' + escHtml(t.FromArea) + '</td><td><strong style="color:#10b981;">' + escHtml(t.ToArea) + '</strong></td><td>' + escHtml(t.Reason) + '</td></tr>';
  }).join('');
}

async function resetAllTestData() {
  if (!checkPermission("ADMIN")) return;
  const step1 = prompt("⚠️ XÓA TOÀN BỘ DỮ LIỆU TEST (Đánh giá, Nhật ký Ưu/Nhược điểm, Phản hồi NV, Lịch sử chuyển công đoạn) trên cả Web và Google Sheet.\nGõ chữ RESET để xác nhận:");
  if (step1 !== "RESET") return alert("Đã hủy thao tác xóa dữ liệu test!");
  const delEmpAlso = confirm("Bạn có muốn xóa luôn cả DANH SÁCH NHÂN VIÊN không?\n- Bấm OK: Xóa sạch tất cả (bao gồm Danh sách NV)\n- Bấm Cancel: Giữ lại Danh sách NV, chỉ xóa các dữ liệu đánh giá test");

  setSyncText("Đang xóa dữ liệu test...");
  await sendActionToSheet({ action: "reset_all_test_data", includeEmployees: delEmpAlso });

  evaluations = []; meritLogs = []; feedbackLogs = []; transferLogs = [];
  localStorage.setItem('EVAL_LIST', '[]');
  localStorage.setItem('MERIT_LOGS', '[]');
  localStorage.setItem('FEEDBACK_LOGS', '[]');
  localStorage.setItem('TRANSFER_LOGS', '[]');
  if (delEmpAlso) {
    employees = [];
    localStorage.setItem('EMP_LIST', '[]');
  }

  renderMeritLogs(); renderFeedbacks(); renderTransferHistory(); renderFullEmpList(); renderEvalCards(); updateDashboard();
  await syncFromGoogleSheet(false);
  alert("✅ Đã xóa sạch toàn bộ dữ liệu test thành công!");
}
/* === [KẾT THÚC KHỐI JS 11/18] === */
/* === [BẮT ĐẦU KHỐI JS 12/18: XÓA NHÂN VIÊN, DỌN TRÙNG & IMPORT EXCEL] === */
async function deleteSingleEmployee(empId, empName) {
  if (!checkPermission("ADMIN")) return;
  if (!confirm("Bạn có chắc muốn xóa nhân viên [" + empId + "] " + empName + " khỏi danh sách?")) return;
  employees = employees.filter(function(e) { return String(e.id).trim().toLowerCase() !== String(empId).trim().toLowerCase(); });
  localStorage.setItem('EMP_LIST', JSON.stringify(employees));
  populateLineDropdowns(); renderFullEmpList(); updateDashboard();
  setSyncText("Đang xóa NV...");
  await sendActionToSheet({ action: "delete_employee", id: empId });
  await syncFromGoogleSheet(false);
}

async function deleteAllEmployees() {
  if (!checkPermission("ADMIN")) return;
  const confirmText = prompt("⚠️ CẢNH BÁO: Thao tác này sẽ XÓA TOÀN BỘ " + employees.length + " nhân viên trên cả web và Google Sheet!\nGõ chữ XOA để xác nhận:");
  if (confirmText !== "XOA") return alert("Đã hủy thao tác xóa!");
  employees = [];
  localStorage.setItem('EMP_LIST', JSON.stringify(employees));
  populateLineDropdowns(); renderFullEmpList(); updateDashboard();
  setSyncText("Đang xóa toàn bộ NV...");
  await sendActionToSheet({ action: "clear_all_employees" });
  await syncFromGoogleSheet(false);
  alert("✅ Đã xóa sạch toàn bộ danh sách nhân viên!");
}

async function cleanDuplicatesNow() {
  if (!checkPermission("ADMIN")) return;
  setSyncText("Đang dọn trùng...");
  try {
    const data = await sendActionToSheet({ action: "clean_duplicates" });
    await syncFromGoogleSheet(false);
    alert("✅ Đã quét & xóa trùng hoàn tất!\n- Số dòng NV trùng đã xóa: " + (data.cleaned ? data.cleaned.empRemoved : 0));
  } catch (e) { alert("Lỗi khi dọn trùng trên Sheet!"); }
}

function handleExcelUpload(e) {
  if (!checkPermission("ADMIN")) { e.target.value = ""; return; }
  const file = e.target.files[0]; if (!file) return;
  if (typeof XLSX === 'undefined') return alert("Thư viện đọc Excel đang tải, vui lòng thử lại sau 2 giây!");
  const reader = new FileReader();
  reader.onload = function(evt) {
    try {
      const workbook = XLSX.read(new Uint8Array(evt.target.result), { type: 'array' });
      const rows = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { defval: "" });
      const uniqueMap = new Map(); let dupInFile = 0;
      rows.forEach(function(row) {
        let id = "", name = "", area = "";
        Object.keys(row).forEach(function(k) {
          const cleanKey = k.trim().toLowerCase();
          if (["mã số", "ma so", "id", "mã nv"].includes(cleanKey)) id = String(row[k]).trim();
          else if (["tên nhân viên", "ten nhan vien", "họ tên", "name"].includes(cleanKey)) name = String(row[k]).trim();
          else if (["công đoạn", "cong doan", "line", "area"].includes(cleanKey)) area = String(row[k]).trim();
        });
        if (id && name) {
          const key = id.toLowerCase();
          if (uniqueMap.has(key)) dupInFile++;
          uniqueMap.set(key, { id: id, name: name, area: area || "Chưa phân loại" });
        }
      });
      parsedExcelEmployees = Array.from(uniqueMap.values());
      if (parsedExcelEmployees.length === 0) return alert("Không tìm thấy dữ liệu hợp lệ! Kiểm tra lại cột: Mã số, Tên nhân viên, Công đoạn.");

      const existingIds = new Set(employees.map(function(emp) { return String(emp.id).trim().toLowerCase(); }));
      document.getElementById('preview-valid-count').textContent = parsedExcelEmployees.length;
      document.getElementById('preview-dup-note').textContent = dupInFile > 0 ? ("⚠️ Đã gộp " + dupInFile + " dòng trùng mã") : "";
      document.getElementById('import-preview-tbody').innerHTML = parsedExcelEmployees.map(function(emp, i) {
        const badge = existingIds.has(emp.id.toLowerCase()) ? '<span style="color:#f59e0b;font-weight:600;">🔄 Cập nhật</span>' : '<span style="color:#10b981;font-weight:600;">✨ Thêm mới</span>';
        return '<tr><td>' + (i + 1) + '</td><td><strong>' + escHtml(emp.id) + '</strong></td><td>' + escHtml(emp.name) + '</td><td>' + escHtml(emp.area) + '</td><td>' + badge + '</td></tr>';
      }).join('');
      document.getElementById('import-preview-card').style.display = 'block';
      document.getElementById('btn-confirm-import').style.display = 'inline-block';
    } catch (err) { alert("Lỗi đọc file Excel: " + err.message); }
  };
  reader.readAsArrayBuffer(file);
}

async function uploadExcelToSheet() {
  if (!checkPermission("ADMIN")) return;
  if (parsedExcelEmployees.length === 0) return;
  const btn = document.getElementById('btn-confirm-import');
  btn.disabled = true; btn.textContent = "⏳ Đang đồng bộ..."; setSyncText("Đang Import...");
  try {
    const result = await sendActionToSheet({ action: "batch_import_employees", data: parsedExcelEmployees });
    await syncFromGoogleSheet(false);
    alert("✅ Import thành công!\n- Thêm mới: " + (result.added || 0) + " NV\n- Cập nhật: " + (result.updated || 0) + " NV");
    parsedExcelEmployees = []; document.getElementById('excel-file-input').value = "";
    document.getElementById('import-preview-card').style.display = 'none'; btn.style.display = 'none';
  } catch (err) { alert("Lỗi lưu Google Sheet: " + err.message); }
  finally { btn.disabled = false; btn.textContent = "☁️ Lưu & Đồng Bộ Lên Google Sheet"; }
}
/* === [KẾT THÚC KHỐI JS 12/18] === */

/* === [BẮT ĐẦU KHỐI JS 13/18: TÍNH ĐIỂM NỀN 60Đ TRÊN THANG 100Đ & PHÂN LOẠI] === */
function getBaseCriteriaScores() {
  const base = {};
  criteriaList.forEach(function(c, idx) {
    const cid = String(c.id).trim().toUpperCase();
    if (cid === "C1" || cid === "C2" || cid === "C3" || idx < 3) {
      base[c.id] = Math.min(Number(c.max), 13);
    } else if (cid === "C4" || idx === 3 || String(c.vi).toLowerCase().includes("cải tiến")) {
      base[c.id] = Math.min(Number(c.max), 1);
    } else if (cid === "C6" || idx === 5 || String(c.vi).toLowerCase().includes("5s")) {
      base[c.id] = Math.min(Number(c.max), 3);
    } else if (cid === "C5" || cid === "C7" || idx === 4 || idx === 6) {
      base[c.id] = Math.min(Number(c.max), 6);
    } else {
      base[c.id] = Number((Number(c.max) * 0.5).toFixed(1));
    }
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
      criteriaList.forEach(function(c) {
        scores[c.id] = parsed[c.id] !== undefined ? Number(parsed[c.id]) : baseDefaults[c.id];
      });
    } catch (e) {
      scores = Object.assign({}, baseDefaults);
    }
  } else {
    scores = Object.assign({}, baseDefaults);
    empLogs.forEach(function(l) {
      if (scores[l.CritID] !== undefined) {
        const cObj = criteriaList.find(function(x) { return x.id === l.CritID; });
        const maxVal = cObj ? Number(cObj.max) : 20;
        const nextVal = Number((scores[l.CritID] + getLogDelta(l)).toFixed(1));
        scores[l.CritID] = Math.max(0, Math.min(maxVal, nextVal));
      }
    });
  }
  let total = 0;
  criteriaList.forEach(function(c) { total += (Number(scores[c.id]) || 0); });
  total = Number(total.toFixed(1));
  return { scores: scores, total: total };
}

function getGradeInfo(score) {
  const s = Number(score) || 0;
  if (s >= 80) return BELL_CURVE_CONFIG[0];
  if (s >= 70) return BELL_CURVE_CONFIG[1];
  if (s >= 60) return BELL_CURVE_CONFIG[2];
  if (s >= 50) return BELL_CURVE_CONFIG[3];
  return BELL_CURVE_CONFIG[4];
}
/* === [KẾT THÚC KHỐI JS 13/18] === */


/* === [BẮT ĐẦU KHỐI JS 14/18: PHIẾU CHẤM ĐIỂM 12 HẠNG MỤC & LƯU SHEET] === */
function loadExistingEvalIfAny() {
  const emp = resolveEmployeeFromInput(document.getElementById('eval-emp-input').value);
  const empId = emp ? emp.id : "";
  const period = document.getElementById('eval-year').value + '-' + document.getElementById('eval-month').value;
  renderEvalCards();
  const found = evaluations.find(function(ev) {
    return String(ev.EmpID).trim() === String(empId).trim() && normalizePeriod(ev.Period, ev.Timestamp) === period;
  });
  const empLogs = meritLogs.filter(function(l) {
    return String(l.EmpID).trim() === String(empId).trim() && normalizePeriod(l.Period, l.Date) === period;
  });
  const computed = computeEmployeeScores(empId, found, empLogs);

  document.querySelectorAll('.crit-score-sel').forEach(function(s) {
    const cid = s.getAttribute('data-cid');
    if (computed.scores[cid] !== undefined) s.value = String(Number(computed.scores[cid]));
  });
  if (found && found.Evaluator) document.getElementById('eval-leader').value = found.Evaluator;
  calcLiveScore();
}

function renderEvalCards() {
  const emp = document.getElementById('eval-emp-input') ? resolveEmployeeFromInput(document.getElementById('eval-emp-input').value) : null;
  const empId = emp ? emp.id : "";
  const period = (document.getElementById('eval-year') ? document.getElementById('eval-year').value : "2026") + '-' + (document.getElementById('eval-month') ? document.getElementById('eval-month').value : "12");
  const empLogs = meritLogs.filter(function(l) {
    return String(l.EmpID).trim() === String(empId).trim() && normalizePeriod(l.Period, l.Date) === period;
  });
  const baseScores = getBaseCriteriaScores();

  document.getElementById('criteria-cards-wrap').innerHTML = criteriaList.map(function(c, idx) {
    const cLogs = empLogs.filter(function(l) { return l.CritID === c.id; });
    let deltaSum = 0;
    cLogs.forEach(function(l) { deltaSum = Number((deltaSum + getLogDelta(l)).toFixed(1)); });
    const defaultVal = Math.max(0, Math.min(c.max, Number(((baseScores[c.id] || 0) + deltaSum).toFixed(1))));

    let opts = '';
    for (let i = c.max; i >= 0; i = Number((i - 0.5).toFixed(1))) {
      opts += '<option value="' + i + '" ' + (i === defaultVal ? 'selected' : '') + '>' + formatNum(i) + ' điểm</option>';
    }

    let historyHtml = '';
    if (cLogs.length > 0) {
      const notes = cLogs.map(function(l) {
        const d = getLogDelta(l);
        const dStr = d > 0 ? ('+' + formatNum(d)) : formatNum(d);
        return (d >= 0 ? '🟢 ' : '🔴 ') + '[' + escHtml(formatShortDate(l.Date)) + ' - ' + escHtml(l.Level || '') + ' (' + dStr + 'đ) | Trừ NS: ' + escHtml(l.DeductProd || 'Không') + '] ' + escHtml(l.Note);
      }).join(' | ');
      const sumStr = deltaSum > 0 ? ('+' + formatNum(deltaSum)) : formatNum(deltaSum);
      historyHtml = '<div style="margin-top:6px;font-size:12px;"><span class="tag-good">Nền chuẩn: ' + baseScores[c.id] + 'đ</span> <span class="' + (deltaSum >= 0 ? 'tag-good' : 'tag-bad') + '">Biến động: ' + sumStr + 'đ</span><div style="color:var(--muted);margin-top:4px;">' + notes + '</div></div>';
    }
    return '<div class="crit-box glass-panel" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">' +
      '<div style="flex:1;min-width:240px;"><div class="crit-name">' + (idx + 1) + '. ' + escHtml(c.vi) + '</div><div style="font-size:12px;color:var(--muted);margin-top:2px;">' + escHtml(c.en) + ' • Chuẩn: ' + baseScores[c.id] + 'đ / Tối đa: <strong style="color:var(--accent-blue);">' + c.max + 'đ</strong></div>' + historyHtml + '</div>' +
      '<select class="crit-score-sel" data-cid="' + escHtml(c.id) + '" onchange="calcLiveScore()" style="width:130px;font-weight:700;border-color:var(--accent);text-align:center;">' + opts + '</select>' +
    '</div>';
  }).join('');
  calcLiveScore();
}

function calcLiveScore() {
  let total = 0;
  document.querySelectorAll('.crit-score-sel').forEach(function(s) { total += parseFloat(s.value) || 0; });
  total = Number(total.toFixed(1));
  document.getElementById('live-score').textContent = formatNum(total);
  const g = getGradeInfo(total);
  const el = document.getElementById('live-group');
  el.textContent = g.grade + ' - ' + g.def; el.style.color = g.color;
}

async function saveEvaluationToSheet() {
  if (!checkPermission("ADMIN")) return;
  const emp = resolveEmployeeFromInput(document.getElementById('eval-emp-input').value);
  const leader = document.getElementById('eval-leader').value.trim();
  const period = document.getElementById('eval-year').value + '-' + document.getElementById('eval-month').value;
  if (!emp) return alert("Vui lòng nhập đúng Mã NV hoặc chọn từ danh sách gợi ý!");
  if (!leader) return alert("Vui lòng chọn Line Leader / Sup đánh giá!");

  let scores = {}, totalScore = 0;
  document.querySelectorAll('.crit-score-sel').forEach(function(s) {
    const v = parseFloat(s.value) || 0;
    scores[s.getAttribute('data-cid')] = v;
    totalScore = Number((totalScore + v).toFixed(1));
  });

  const g = getGradeInfo(totalScore);
  const record = { Timestamp: new Date().toISOString(), Period: period, Evaluator: leader, EmpID: emp.id, EmpName: emp.name, Area: emp.area, TotalScore: totalScore, Grade: g.grade, Definition: g.def, DetailsJSON: JSON.stringify(scores) };

  setSyncText("Đang lưu Sheet...");
  try {
    const resJson = await sendActionToSheet({
      action: "save_evaluation",
      data: { period: period, evaluator: leader, empId: emp.id, empName: emp.name, area: emp.area, totalScore: totalScore, grade: g.grade, definition: g.def, scores: scores }
    });
    if (resJson.status === "success" || resJson.status === "local_only") {
      const idx = evaluations.findIndex(function(e) { return normalizePeriod(e.Period, e.Timestamp) === period && String(e.EmpID).trim() === String(emp.id).trim(); });
      if (idx >= 0) evaluations[idx] = record; else evaluations.unshift(record);
      localStorage.setItem('EVAL_LIST', JSON.stringify(evaluations));
      if (resJson.status === "success") await syncFromGoogleSheet(false);
      else updateDashboard();
      alert("✅ Đã lưu vĩnh viễn [" + emp.id + "] " + emp.name + ": " + formatNum(totalScore) + "đ (" + g.grade + " - " + g.def + ")");
    } else {
      alert("❌ Lỗi lưu Google Sheet: " + (resJson.message || ""));
    }
  } catch (e) {
    setSyncText("Lỗi lưu Sheet!");
    alert("❌ Lỗi kết nối Google Sheet: " + e.message);
  }
}
/* === [KẾT THÚC KHỐI JS 14/18] === */
/* === [BẮT ĐẦU KHỐI JS 15/18: CHUYỂN TRANG & TÍNH TOÁN DASHBOARD] === */
function jumpToDetailByLine(lineName) {
  document.getElementById('f-line').value = lineName;
  selectedDetailEmpIds = [];
  document.getElementById('dash-group-select').value = "";
  switchTab('detailreport', document.querySelectorAll('.pill-btn')[1]);
  updateDashboard();
}

function jumpToDetailForEmp(empId) {
  const cleanId = String(empId).trim();
  if (cleanId) selectedDetailEmpIds = [cleanId];
  document.getElementById('dash-group-select').value = "";
  switchTab('detailreport', document.querySelectorAll('.pill-btn')[1]);
  updateDashboard();
}

function resetDashboardFilter() {
  document.getElementById('f-year').value = "";
  document.getElementById('f-month').value = "";
  document.getElementById('f-line').value = "";
  document.getElementById('dash-group-select').value = "";
  document.getElementById('dash-search').value = "";
  selectedDetailEmpIds = [];
  updateDashboard();
}

function filterDetailGrade(gradeCode) {
  selectedDetailEmpIds = [];
  document.getElementById('dash-group-select').value = gradeCode;
  switchTab('detailreport', document.querySelectorAll('.pill-btn')[1]);
  updateDashboard();
}

function analyzeDetails(scoresObj) {
  const goods = [], bads = [];
  criteriaList.forEach(function(c) {
    const v = Number(scoresObj[c.id] !== undefined ? scoresObj[c.id] : -1);
    if (v < 0) return;
    if (v / c.max >= 0.8) goods.push({ id: c.id, vi: c.vi, v: v, max: c.max });
    else if (v / c.max <= 0.5) bads.push({ id: c.id, vi: c.vi, v: v, max: c.max });
  });
  return { scores: scoresObj, goods: goods, bads: bads };
}

function updateDashboard() {
  const y = document.getElementById('f-year').value, m = document.getElementById('f-month').value, line = document.getElementById('f-line').value;
  const groupSel = document.getElementById('dash-group-select').value, keyword = document.getElementById('dash-search').value.toLowerCase();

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
    const id = String(ev.EmpID).trim();
    if (!evalMap[id] || new Date(ev.Timestamp) > new Date(evalMap[id].Timestamp)) evalMap[id] = ev;
  });

  const logsFiltered = meritLogs.filter(function(l) { return matchPeriod(l.Period, l.Date); });

  const allMerged = employees.map(function(emp) {
    const id = String(emp.id).trim();
    const ev = evalMap[id];
    const eLogs = logsFiltered.filter(function(l) { return String(l.EmpID).trim() === id; });
    const comp = computeEmployeeScores(id, ev, eLogs);
    const hasActivity = Boolean(ev) || eLogs.length > 0;
    return Object.assign({}, emp, { isSpecial: hasActivity, score: comp.total, scoresObj: comp.scores, gradeInfo: getGradeInfo(comp.total), evalData: ev || null, logs: eLogs });
  });

  const empAreas = employees.map(function(e) { return String(e.area || '').trim(); }).filter(Boolean);
  const lines = [...new Set(DEFAULT_AREAS.concat(empAreas))].sort();

  const lineStats = lines.map(function(l) {
    const sub = allMerged.filter(function(x) { return String(x.area).trim() === l; });
    const cA = sub.filter(function(x) { return x.gradeInfo.grade === 'A'; }).length;
    const cB = sub.filter(function(x) { return x.gradeInfo.grade === 'B'; }).length;
    const cC = sub.filter(function(x) { return x.gradeInfo.grade === 'C'; }).length;
    const cD = sub.filter(function(x) { return x.gradeInfo.grade === 'D'; }).length;
    const cE = sub.filter(function(x) { return x.gradeInfo.grade === 'E'; }).length;
    const sumS = sub.reduce(function(a, b) { return a + b.score; }, 0);
    const avgScore = sub.length ? (sumS / sub.length).toFixed(1) : "0.0";
    return { line: l, total: sub.length, cA: cA, cB: cB, cC: cC, cD: cD, cE: cE, sumS: sumS, avgScore: avgScore };
  });

  document.getElementById('line-table-body').innerHTML = lineStats.map(function(st) {
    return '<tr class="row-hover" onclick="jumpToDetailByLine(\'' + escHtml(st.line) + '\')"><td><strong>' + escHtml(st.line) + '</strong></td><td class="tc">' + st.total + '</td><td class="tc" style="color:#10b981;font-weight:bold;">' + st.cA + '</td><td class="tc" style="color:#3b82f6;font-weight:bold;">' + st.cB + '</td><td class="tc" style="color:#8b5cf6;font-weight:bold;">' + st.cC + '</td><td class="tc" style="color:#f59e0b;font-weight:bold;">' + st.cD + '</td><td class="tc" style="color:#f43f5e;font-weight:bold;">' + st.cE + '</td><td class="tc" style="color:var(--accent-blue);font-weight:bold;">' + st.avgScore + '</td></tr>';
  }).join('');

  const grandTotal = lineStats.reduce(function(a, b) { return a + b.total; }, 0);
  const grandA = lineStats.reduce(function(a, b) { return a + b.cA; }, 0);
  const grandB = lineStats.reduce(function(a, b) { return a + b.cB; }, 0);
  const grandC = lineStats.reduce(function(a, b) { return a + b.cC; }, 0);
  const grandD = lineStats.reduce(function(a, b) { return a + b.cD; }, 0);
  const grandE = lineStats.reduce(function(a, b) { return a + b.cE; }, 0);
  const grandSumScore = lineStats.reduce(function(a, b) { return a + b.sumS; }, 0);
  const grandAvg = grandTotal ? (grandSumScore / grandTotal).toFixed(1) : "0.0";

  document.getElementById('line-table-foot').innerHTML = '<tr><td><strong>TỔNG CỘNG TOÀN BỘ</strong></td><td class="tc" style="color:var(--accent);">' + grandTotal + '</td><td class="tc" style="color:#10b981;">' + grandA + '</td><td class="tc" style="color:#3b82f6;">' + grandB + '</td><td class="tc" style="color:#8b5cf6;">' + grandC + '</td><td class="tc" style="color:#f59e0b;">' + grandD + '</td><td class="tc" style="color:#f43f5e;">' + grandE + '</td><td class="tc" style="color:var(--accent-blue);">' + grandAvg + '</td></tr>';

  const scopedList = line ? allMerged.filter(function(x) { return String(x.area).trim() === line; }) : allMerged;
  const totalEmp = scopedList.length || 1;
  const specialCount = scopedList.filter(function(x) { return x.isSpecial; }).length;
  const cntA = scopedList.filter(function(x) { return x.gradeInfo.grade === 'A'; }).length;
  const cntB = scopedList.filter(function(x) { return x.gradeInfo.grade === 'B'; }).length;
  const cntC = scopedList.filter(function(x) { return x.gradeInfo.grade === 'C'; }).length;
  const cntD = scopedList.filter(function(x) { return x.gradeInfo.grade === 'D'; }).length;
  const cntE = scopedList.filter(function(x) { return x.gradeInfo.grade === 'E'; }).length;

  document.getElementById('kpi-eval-special').textContent = specialCount;
  document.getElementById('kpi-total-emp').textContent = scopedList.length;
  document.getElementById('kpi-grade-a').textContent = cntA;
  document.getElementById('kpi-grade-b').textContent = cntB;
  document.getElementById('kpi-grade-c').textContent = cntC;
  document.getElementById('kpi-grade-d').textContent = cntD;
  document.getElementById('kpi-grade-e').textContent = cntE;

  setRing('ring-special', scopedList.length ? Math.round((specialCount / totalEmp) * 100) : 0);
  setRing('ring-a', scopedList.length ? Math.round((cntA / totalEmp) * 100) : 0);
  setRing('ring-b', scopedList.length ? Math.round((cntB / totalEmp) * 100) : 0);
  setRing('ring-c', scopedList.length ? Math.round((cntC / totalEmp) * 100) : 0);
  setRing('ring-d', scopedList.length ? Math.round((cntD / totalEmp) * 100) : 0);
  setRing('ring-e', scopedList.length ? Math.round((cntE / totalEmp) * 100) : 0);

  renderTop10Tables(scopedList);
  renderDashboardDetailTable(scopedList, groupSel, keyword);
  ensureExternalLibsLoaded(function() {
    renderBellCurveChart(scopedList);
    renderDashboardCharts(lineStats, scopedList);
    renderDetailTabCharts(window._dashItems || []);
  });
}
/* === [KẾT THÚC KHỐI JS 15/18] === */
/* === [BẮT ĐẦU KHỐI JS 16/18: TOP 10, BẢNG CHI TIẾT NV & XUẤT EXCEL] === */
/* === [BẮT ĐẦU KHỐI SỬA: ĐỒNG BỘ MỐC ĐIỂM NỀN 50Đ CHO TOP 10] === */
function renderTop10Tables(scopedList) {
  const baseDefaults = getBaseCriteriaScores();
  let baseTotal = 0;
  criteriaList.forEach(function(c) { baseTotal += (Number(baseDefaults[c.id]) || 0); });
  baseTotal = Number(baseTotal.toFixed(1));

  const goodCandidates = scopedList.filter(function(x) {
    return x.score > baseTotal || x.logs.some(function(l) { return getLogDelta(l) > 0; });
  }).sort(function(a, b) {
    return b.score !== a.score ? (b.score - a.score) : (b.logs.length - a.logs.length);
  }).slice(0, 10);

  const badCandidates = scopedList.filter(function(x) {
    return x.score < baseTotal || x.logs.some(function(l) { return getLogDelta(l) < 0; });
  }).sort(function(a, b) {
    return a.score !== b.score ? (a.score - b.score) : (b.logs.length - a.logs.length);
  }).slice(0, 10);

  const goodBody = document.getElementById('top10-good-tbody');
  if (goodBody) {
    goodBody.innerHTML = goodCandidates.length === 0
      ? '<tr><td colspan="6" class="tc" style="color:var(--muted);padding:16px;">Chưa có nhân viên ưu điểm / điểm cao trong kỳ lọc này.</td></tr>'
      : goodCandidates.map(function(item, i) {
          let tags = item.logs.filter(function(l) { return getLogDelta(l) > 0; })
            .map(function(l) { return '<span class="tag-good">+' + formatNum(getLogDelta(l)) + 'đ ' + escHtml(l.CritName) + '</span>'; }).join('');
          if (!tags && item.evalData) tags = analyzeDetails(item.scoresObj).goods.slice(0, 2).map(function(g) { return '<span class="tag-good">' + escHtml(g.vi) + '</span>'; }).join('');
          return '<tr class="row-hover" onclick="jumpToDetailForEmp(\'' + escHtml(item.id) + '\')"><td class="tc"><strong>' + (i + 1) + '</strong></td><td><strong>' + escHtml(item.id) + '</strong></td><td><strong>' + escHtml(item.name) + '</strong></td><td>' + escHtml(item.area) + '</td><td class="tc"><strong style="color:#10b981;">' + formatNum(item.score) + 'đ</strong></td><td>' + (tags || '-') + '</td></tr>';
        }).join('');
  }

  const badBody = document.getElementById('top10-bad-tbody');
  if (badBody) {
    badBody.innerHTML = badCandidates.length === 0
      ? '<tr><td colspan="6" class="tc" style="color:var(--muted);padding:16px;">Không có nhân viên vi phạm / điểm thấp trong kỳ lọc này.</td></tr>'
      : badCandidates.map(function(item, i) {
          let tags = item.logs.filter(function(l) { return getLogDelta(l) < 0; })
            .map(function(l) { return '<span class="tag-bad">' + formatNum(getLogDelta(l)) + 'đ ' + escHtml(l.CritName) + '</span>'; }).join('');
          if (!tags && item.evalData) tags = analyzeDetails(item.scoresObj).bads.slice(0, 2).map(function(b) { return '<span class="tag-bad">' + escHtml(b.vi) + '</span>'; }).join('');
          return '<tr class="row-hover" onclick="jumpToDetailForEmp(\'' + escHtml(item.id) + '\')"><td class="tc"><strong>' + (i + 1) + '</strong></td><td><strong>' + escHtml(item.id) + '</strong></td><td><strong>' + escHtml(item.name) + '</strong></td><td>' + escHtml(item.area) + '</td><td class="tc"><strong style="color:#f43f5e;">' + formatNum(item.score) + 'đ</strong></td><td>' + (tags || '-') + '</td></tr>';
        }).join('');
  }
}
/* === [KẾT THÚC KHỐI SỬA] === */

function showDetailMultiSuggest() {
  const inp = document.getElementById('dash-search');
  const box = document.getElementById('dash-emp-suggest');
  if (!inp || !box) return;
  const kw = inp.value.trim().toLowerCase();
  const matched = employees.filter(function(e) {
    return !kw || String(e.id).toLowerCase().includes(kw) || String(e.name).toLowerCase().includes(kw);
  }).slice(0, 25);

  if (matched.length === 0) {
    box.innerHTML = '<div class="suggest-item" style="color:var(--muted);">Không tìm thấy nhân viên phù hợp</div>';
  } else {
    box.innerHTML = matched.map(function(e) {
      const isPicked = selectedDetailEmpIds.includes(String(e.id).trim());
      return '<div class="suggest-item" onmousedown="togglePickDetailEmp(\'' + escHtml(e.id) + '\')">' +
        (isPicked ? '✅ ' : '➕ ') + '<strong style="color:var(--accent);">[' + escHtml(e.id) + ']</strong> ' + escHtml(e.name) +
        ' <small style="color:var(--muted);">(' + escHtml(e.area) + ')</small>' +
      '</div>';
    }).join('');
  }
  box.style.display = 'block';
  updateDashboard();
}

function togglePickDetailEmp(empId) {
  const cleanId = String(empId).trim();
  const idx = selectedDetailEmpIds.indexOf(cleanId);
  if (idx >= 0) selectedDetailEmpIds.splice(idx, 1);
  else selectedDetailEmpIds.push(cleanId);
  document.getElementById('dash-search').value = "";
  document.getElementById('dash-emp-suggest').style.display = 'none';
  updateDashboard();
}

function clearAllPickedEmps() {
  selectedDetailEmpIds = [];
  document.getElementById('dash-search').value = "";
  updateDashboard();
}

function renderSelectedEmpChips() {
  const wrap = document.getElementById('selected-emp-chips');
  if (!wrap) return;
  if (selectedDetailEmpIds.length === 0) {
    wrap.innerHTML = "";
    return;
  }
  const chipsHtml = selectedDetailEmpIds.map(function(id) {
    const emp = employees.find(function(e) { return String(e.id).trim() === id; });
    const label = emp ? ('[' + emp.id + '] ' + emp.name) : ('[' + id + ']');
    return '<span class="emp-chip">' + escHtml(label) + ' <button onclick="togglePickDetailEmp(\'' + escHtml(id) + '\')" title="Bỏ chọn">×</button></span>';
  }).join('');
  wrap.innerHTML = chipsHtml + '<button class="btn-clear-filter" style="padding:3px 10px;font-size:11.5px;" onclick="clearAllPickedEmps()">Xóa tất cả chọn</button>';
}

function renderDashboardDetailTable(scopedList, groupSel, keyword) {
  renderSelectedEmpChips();
  let tableList = scopedList;
  if (selectedDetailEmpIds.length > 0) {
    tableList = scopedList.filter(function(x) { return selectedDetailEmpIds.includes(String(x.id).trim()); });
  } else {
    if (groupSel === 'SPECIAL') tableList = scopedList.filter(function(x) { return x.isSpecial; });
    else if (groupSel) tableList = scopedList.filter(function(x) { return x.gradeInfo.grade === groupSel; });
    if (keyword) tableList = tableList.filter(function(x) {
      return String(x.id).toLowerCase().includes(keyword) || String(x.name).toLowerCase().includes(keyword) || String(x.area).toLowerCase().includes(keyword);
    });
  }

  const countEl = document.getElementById('detail-report-count');
  if (countEl) countEl.textContent = tableList.length;

  window._dashItems = tableList;
  const tbody = document.getElementById('emp-detail-tbody');
  if (!tbody) return;
  if (tableList.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="tc" style="color:var(--muted);padding:20px;">Không có nhân viên nào thuộc nhóm lọc này.</td></tr>';
    return;
  }
  tbody.innerHTML = tableList.map(function(item, i) {
    let goodTags = '', badTags = '';
    const minusCount = item.logs.filter(function(l) { return getLogDelta(l) < 0; }).length;
    if (minusCount >= 2) badTags += '<span class="tag-bad">⚠️ Cảnh báo (' + minusCount + ' lỗi)</span>';

    item.logs.forEach(function(l) {
      const d = getLogDelta(l);
      const prodNote = String(l.DeductProd || "Không").trim() === "Có" ? " [Trừ NS]" : "";
      if (d > 0) goodTags += '<span class="tag-good">🟢 ' + escHtml(l.Level || 'Ưu') + ' (+' + formatNum(d) + 'đ)</span>';
      else badTags += '<span class="tag-bad">🔴 ' + escHtml(l.Level || 'Nhắc') + ' (' + formatNum(d) + 'đ)' + prodNote + '</span>';
    });

    if (item.evalData) {
      const an = analyzeDetails(item.scoresObj);
      goodTags += an.goods.map(function(g) { return '<span class="tag-good">' + escHtml(g.vi) + ' (' + formatNum(g.v) + '/' + g.max + ')</span>'; }).join('');
      badTags += an.bads.map(function(b) { return '<span class="tag-bad">' + escHtml(b.vi) + ' (' + formatNum(b.v) + '/' + b.max + ')</span>'; }).join('');
    }
    if (!goodTags) goodTags = '<span style="color:var(--muted)">-</span>';
    if (!badTags) badTags = '<span style="color:var(--muted)">-</span>';
    const defNote = item.isSpecial ? '' : ' <small style="color:var(--muted)">(Mặc định)</small>';
    return '<tr class="row-hover" onclick="openEmpModal(' + i + ')"><td><strong>' + escHtml(item.id) + '</strong></td><td><strong>' + escHtml(item.name) + '</strong></td><td>' + escHtml(item.area) + '</td><td><strong style="color:' + item.gradeInfo.color + ';">' + item.gradeInfo.grade + '</strong> - ' + item.gradeInfo.def + defNote + '</td><td><strong style="color:var(--accent-blue)">' + formatNum(item.score) + 'đ</strong></td><td>' + goodTags + '</td><td>' + badTags + '</td><td><button class="btn-action" style="padding:4px 10px;font-size:12px;">🔍 Xem</button></td></tr>';
  }).join('');
}

function exportDetailReportExcel() {
  const list = window._dashItems || [];
  if (list.length === 0) return alert("Không có dữ liệu để xuất Excel!");
  const rows = list.map(function(item, idx) {
    const plusNotes = item.logs.filter(function(l) { return getLogDelta(l) > 0; }).map(function(l) { return l.CritName + ' (+' + formatNum(getLogDelta(l)) + 'đ)'; }).join('; ');
    const minusNotes = item.logs.filter(function(l) { return getLogDelta(l) <= 0; }).map(function(l) { return l.CritName + ' (' + formatNum(getLogDelta(l)) + 'đ | Trừ NS: ' + (l.DeductProd || 'Không') + ')'; }).join('; ');
    return {
      "STT": idx + 1, "Mã NV": item.id, "Họ và Tên": item.name, "Công đoạn": item.area,
      "Tổng điểm": item.score, "Xếp loại": item.gradeInfo.grade + " - " + item.gradeInfo.def,
      "Ưu điểm ghi nhận": plusNotes || "-", "Vi phạm ghi nhận": minusNotes || "-"
    };
  });
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "BaoCaoNangLuc");
  XLSX.writeFile(wb, "Bao_Cao_Nang_Luc_NV.xlsx");
}

function setRing(id, pct) { const el = document.getElementById(id); if (el) { el.style.setProperty('--p', pct); el.querySelector('span').textContent = pct + '%'; } }
/* === [KẾT THÚC KHỐI JS 16/18] === */
/* === [BẮT ĐẦU KHỐI JS 17/22: BIỂU ĐỒ BELL CURVE] === */
function renderBellCurveChart(scopedList) {
  const canvas = document.getElementById('bellCurveChart');
  if (!canvas || typeof Chart === 'undefined') return;
  const isDark = document.body.classList.contains('dark-mode');
  const txtColor = isDark ? '#faf5ff' : '#1e293b';
  const gridColor = isDark ? 'rgba(192, 132, 252, 0.14)' : 'rgba(15, 23, 42, 0.08)';
  const totalEmp = scopedList.length || 1;
  const actualPcts = BELL_CURVE_CONFIG.map(function(cfg) {
    const cnt = scopedList.filter(function(x) { return x.gradeInfo.grade === cfg.grade; }).length;
    return scopedList.length ? Number(((cnt / totalEmp) * 100).toFixed(1)) : 0;
  });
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
/* === [KẾT THÚC KHỐI JS 17/22] === */
/* === [BẮT ĐẦU KHỐI JS 18/22: 3 BIỂU ĐỒ DASHBOARD] === */
function renderDashboardCharts(lineStats, scopedList) {
  if (typeof Chart === 'undefined') return;
  const isDark = document.body.classList.contains('dark-mode');
  const txtColor = isDark ? '#faf5ff' : '#1e293b';
  const gridColor = isDark ? 'rgba(192, 132, 252, 0.14)' : 'rgba(15, 23, 42, 0.08)';
  const totalAll = scopedList.length || 1;

  if (barChartInst) barChartInst.destroy();
  barChartInst = new Chart(document.getElementById('lineBarChart'), {
    type: 'bar',
    data: {
      labels: lineStats.map(function(s) { return s.line; }),
      datasets: [
        { label: 'A', data: lineStats.map(function(s) { return s.cA; }), backgroundColor: '#10b981', borderRadius: 4, barPercentage: 0.65 },
        { label: 'B', data: lineStats.map(function(s) { return s.cB; }), backgroundColor: '#3b82f6', borderRadius: 4, barPercentage: 0.65 },
        { label: 'C', data: lineStats.map(function(s) { return s.cC; }), backgroundColor: '#8b5cf6', borderRadius: 4, barPercentage: 0.65 },
        { label: 'D', data: lineStats.map(function(s) { return s.cD; }), backgroundColor: '#f59e0b', borderRadius: 4, barPercentage: 0.65 },
        { label: 'E', data: lineStats.map(function(s) { return s.cE; }), backgroundColor: '#f43f5e', borderRadius: 4, barPercentage: 0.65 }
      ]
    },
    options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, scales: { x: { stacked: true, grid: { color: gridColor }, ticks: { color: txtColor, font: { size: 11 } } }, y: { stacked: true, grid: { display: false }, ticks: { color: txtColor, font: { size: 11.5, weight: '600' } } } }, plugins: { legend: { position: 'top', labels: { color: txtColor, boxWidth: 12, padding: 12, font: { size: 11.5, weight: '600' } } } } }
  });

  const gradeCounts = BELL_CURVE_CONFIG.map(function(cfg) { return scopedList.filter(function(x) { return x.gradeInfo.grade === cfg.grade; }).length; });
  if (donutChartInst) donutChartInst.destroy();
  donutChartInst = new Chart(document.getElementById('statusDonutChart'), {
    type: 'doughnut',
    data: {
      labels: BELL_CURVE_CONFIG.map(function(c, idx) { return c.grade + ' (' + gradeCounts[idx] + ' - ' + ((gradeCounts[idx] / totalAll) * 100).toFixed(0) + '%)'; }),
      datasets: [{ data: gradeCounts, backgroundColor: BELL_CURVE_CONFIG.map(function(c) { return c.color; }), borderWidth: 2, borderColor: isDark ? '#1c0b3b' : '#ffffff' }]
    },
    options: { cutout: '70%', responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: txtColor, boxWidth: 12, padding: 12, font: { size: 11.5 } } } } }
  });

  const weakCounts = {}; criteriaList.forEach(function(c) { weakCounts[c.vi] = 0; });
  scopedList.forEach(function(item) {
    if (item.evalData) analyzeDetails(item.scoresObj).bads.forEach(function(b) { weakCounts[b.vi] = (weakCounts[b.vi] || 0) + 1; });
    item.logs.filter(function(l) { return getLogDelta(l) < 0; }).forEach(function(l) { if (weakCounts[l.CritName] !== undefined) weakCounts[l.CritName] += 1; });
  });
  const sortedWeak = Object.entries(weakCounts).sort(function(a, b) { return b[1] - a[1]; }).slice(0, 5);
  const shortLabels = sortedWeak.map(function(x) { return x[0].length > 22 ? (x[0].substring(0, 22) + '...') : x[0]; });
  if (weakChartInst) weakChartInst.destroy();
  weakChartInst = new Chart(document.getElementById('weakCriteriaChart'), {
    type: 'bar',
    data: { labels: shortLabels, datasets: [{ label: 'Số lượt', data: sortedWeak.map(function(x) { return x[1]; }), backgroundColor: '#f43f5e', borderRadius: 6, barThickness: 18 }] },
    options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, scales: { x: { grid: { color: gridColor }, ticks: { color: txtColor, stepSize: 1 } }, y: { grid: { display: false }, ticks: { color: txtColor, font: { size: 11.5 } } } }, plugins: { legend: { display: false } } }
  });
}
/* === [KẾT THÚC KHỐI JS 18/22] === */
/* === [BẮT ĐẦU KHỐI JS 19/22: BIỂU ĐỒ TAB CHI TIẾT NV & TAB ƯU/NHƯỢC ĐIỂM] === */
function renderDetailTabCharts(tableList) {
  if (typeof Chart === 'undefined') return;
  const isDark = document.body.classList.contains('dark-mode');
  const txtColor = isDark ? '#faf5ff' : '#1e293b';
  const gridColor = isDark ? 'rgba(192, 132, 252, 0.16)' : 'rgba(15, 23, 42, 0.08)';
  const cRadar = document.getElementById('detailRadarChart');
  if (cRadar) {
    const labels = criteriaList.map(function(c, i) { return 'C' + (i + 1); });
    const avgPcts = criteriaList.map(function(c) {
      if (!tableList.length) return 60;
      const sum = tableList.reduce(function(acc, item) {
        const v = item.scoresObj && item.scoresObj[c.id] !== undefined ? Number(item.scoresObj[c.id]) : Math.round(c.max * 0.6);
        return acc + (v / c.max) * 100;
      }, 0);
      return Number((sum / tableList.length).toFixed(1));
    });
    if (detailRadarInst) detailRadarInst.destroy();
    detailRadarInst = new Chart(cRadar, {
      type: 'radar',
      data: {
        labels: labels,
        datasets: [
          { label: '% Trung bình nhóm lọc', data: avgPcts, borderColor: '#7c3aed', backgroundColor: 'rgba(124, 58, 237, 0.22)', borderWidth: 2.5, pointRadius: 3 },
          { label: '% Chuẩn mục tiêu (60%)', data: labels.map(function() { return 60; }), borderColor: '#10b981', borderDash: new Array(4, 4), borderWidth: 1.5, pointRadius: 0, fill: false }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false, scales: { r: { beginAtZero: true, max: 100, ticks: { display: false }, grid: { color: gridColor }, pointLabels: { color: txtColor, font: { size: 11, weight: '600' } } } }, plugins: { legend: { position: 'bottom', labels: { color: txtColor, boxWidth: 10, font: { size: 11 } } } } }
    });
  }
  const cBar = document.getElementById('detailGradeBarChart');
  if (cBar) {
    const counts = BELL_CURVE_CONFIG.map(function(g) { return tableList.filter(function(x) { return x.gradeInfo.grade === g.grade; }).length; });
    if (detailGradeBarInst) detailGradeBarInst.destroy();
    detailGradeBarInst = new Chart(cBar, {
      type: 'bar',
      data: {
        labels: BELL_CURVE_CONFIG.map(function(g) { return 'Grade ' + g.grade; }),
        datasets: [{ label: 'Số nhân viên', data: counts, backgroundColor: BELL_CURVE_CONFIG.map(function(g) { return g.color; }), borderRadius: 6, barThickness: 26 }]
      },
      options: { responsive: true, maintainAspectRatio: false, scales: { x: { grid: { display: false }, ticks: { color: txtColor, font: { size: 11.5, weight: '600' } } }, y: { beginAtZero: true, grid: { color: gridColor }, ticks: { color: txtColor, stepSize: 1 } } }, plugins: { legend: { display: false } } }
    });
  }
}

function renderMeritTabCharts(list) {
  if (typeof Chart === 'undefined') return;
  const isDark = document.body.classList.contains('dark-mode');
  const txtColor = isDark ? '#faf5ff' : '#1e293b';
  const gridColor = isDark ? 'rgba(192, 132, 252, 0.16)' : 'rgba(15, 23, 42, 0.08)';
  const cTrend = document.getElementById('meritTrendChart');
  if (cTrend) {
    const dateMap = {};
    list.forEach(function(l) {
      const d = formatShortDate(l.Date);
      if (!d) return;
      if (!dateMap[d]) dateMap[d] = { plus: 0, minus: 0 };
      if (l.Type === 'PLUS') dateMap[d].plus += 1; else dateMap[d].minus += 1;
    });
    const dates = Object.keys(dateMap).sort().slice(-10);
    const plusData = dates.length ? dates.map(function(d) { return dateMap[d].plus; }) : new Array(0);
    const minusData = dates.length ? dates.map(function(d) { return dateMap[d].minus; }) : new Array(0);
    if (meritTrendInst) meritTrendInst.destroy();
    meritTrendInst = new Chart(cTrend, {
      type: 'bar',
      data: {
        labels: dates.length ? dates : ['Chưa có dữ liệu'],
        datasets: [
          { label: '🟢 Ưu điểm (lượt)', data: plusData, backgroundColor: '#10b981', borderRadius: 5 },
          { label: '🔴 Nhược điểm (lượt)', data: minusData, backgroundColor: '#f43f5e', borderRadius: 5 }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false, scales: { x: { grid: { display: false }, ticks: { color: txtColor, font: { size: 11 } } }, y: { beginAtZero: true, grid: { color: gridColor }, ticks: { color: txtColor, stepSize: 1 } } }, plugins: { legend: { position: 'top', labels: { color: txtColor, boxWidth: 10, font: { size: 11 } } } } }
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
      data: {
        labels: ['🟢 Ưu điểm (' + plusCnt + ')', '🟠 Nhược - Không trừ NS (' + minusNoProd + ')', '🔴 Nhược - Có trừ NS (' + minusWithProd + ')'],
        datasets: [{ data: [plusCnt, minusNoProd, minusWithProd], backgroundColor: ['#10b981', '#f59e0b', '#f43f5e'], borderWidth: 2, borderColor: isDark ? '#1c0b3b' : '#ffffff' }]
      },
      options: { cutout: '65%', responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: txtColor, boxWidth: 11, font: { size: 11 } } } } }
    });
  }
}
/* === [KẾT THÚC KHỐI JS 19/22] === */
/* === [BẮT ĐẦU KHỐI JS 20/22: MODAL CHI TIẾT NHÂN VIÊN] === */
function openEmpModal(idx) {
  const item = window._dashItems[idx]; if (!item) return;
  document.getElementById('m-title').textContent = '[' + item.id + '] ' + item.name;
  document.getElementById('m-subtitle').textContent = 'Công đoạn: ' + item.area;
  document.getElementById('m-summary').innerHTML = '<div>Tổng điểm: <strong style="color:var(--accent-blue);font-size:17px;">' + formatNum(item.score) + '/100</strong></div><div>Phân loại: <strong style="color:' + item.gradeInfo.color + ';">' + item.gradeInfo.grade + ' - ' + item.gradeInfo.def + '</strong></div><div>Lịch sử ghi nhận: <strong>' + item.logs.length + ' sự việc</strong></div>';

  let logsHtml = '';
  if (item.logs.length > 0) {
    logsHtml = '<div style="background:var(--input-bg);border:1px solid var(--input-border);padding:10px;border-radius:10px;margin-bottom:8px;"><div style="font-weight:700;color:var(--accent);margin-bottom:6px;font-size:13px;">📜 Lịch sử Cộng / Trừ điểm:</div>' +
      item.logs.map(function(l) {
        const d = getLogDelta(l);
        const dStr = d > 0 ? ('+' + formatNum(d)) : formatNum(d);
        return '<div style="font-size:12.5px;padding:4px 0;border-bottom:1px dashed var(--input-border);">' + (d > 0 ? '🟢 <strong>[' + dStr + 'đ - ' + escHtml(l.Level || '') + ']</strong>' : '🔴 <strong>[' + dStr + 'đ - ' + escHtml(l.Level || '') + ']</strong>') + ' <strong>' + escHtml(formatShortDate(l.Date)) + '</strong> - <em>' + escHtml(l.CritName) + '</em> (Trừ NS: <strong>' + escHtml(l.DeductProd || 'Không') + '</strong>): ' + escHtml(l.Note) + ' <small style="color:var(--muted)">(' + escHtml(l.Evaluator) + ')</small></div>';
      }).join('') + '</div>';
  }

  const baseDefaults = getBaseCriteriaScores();
  const critHtml = criteriaList.map(function(c, i) {
    const v = item.scoresObj[c.id] !== undefined ? Number(item.scoresObj[c.id]) : baseDefaults[c.id];
    return '<div class="m-crit-item"><div><div style="font-weight:700;font-size:13px;">' + (i + 1) + '. ' + escHtml(c.vi) + '</div></div><div style="font-weight:800;color:var(--accent-blue);font-size:14px;">' + formatNum(v) + ' / ' + c.max + 'đ</div></div>';
  }).join('');

  document.getElementById('m-body').innerHTML = logsHtml + critHtml + '<div style="text-align:center;margin-top:10px;"><button class="btn-primary-action" onclick="closeEmpModal(); jumpToEval(\'' + escHtml(item.id) + '\')">📝 Mở phiếu chấm điểm chi tiết</button></div>';
  document.getElementById('emp-modal').classList.add('open');
}

function closeEmpModal(e) { if (!e || e.target.id === 'emp-modal') document.getElementById('emp-modal').classList.remove('open'); }

function jumpToEval(empId) {
  switchTab('evaluate', document.querySelectorAll('.pill-btn')[3]);
  document.getElementById('eval-line').value = '';
  const emp = employees.find(function(e) { return String(e.id) === String(empId); });
  document.getElementById('eval-emp-input').value = emp ? ('[' + emp.id + '] ' + emp.name + ' (' + emp.area + ')') : empId;
  loadExistingEvalIfAny();
}
/* === [KẾT THÚC KHỐI JS 20/22] === */
/* === [BẮT ĐẦU KHỐI JS 21/22: QUẢN LÝ DANH SÁCH NV & 12 HẠNG MỤC ADMIN] === */
function renderFullEmpList() {
  const kw = document.getElementById('list-search').value.toLowerCase();
  const list = employees.filter(function(e) { return String(e.id).toLowerCase().includes(kw) || String(e.name).toLowerCase().includes(kw) || String(e.area).toLowerCase().includes(kw); });
  document.getElementById('list-emp-total').textContent = employees.length;
  document.getElementById('full-emp-tbody').innerHTML = list.map(function(e, i) {
    return '<tr><td>' + (i + 1) + '</td><td><strong>' + escHtml(e.id) + '</strong></td><td>' + escHtml(e.name) + '</td><td>' + escHtml(e.area) + '</td><td class="tc">' +
      '<button class="btn-action" style="padding:4px 10px;font-size:12px;margin-right:5px;" onclick="jumpToEval(\'' + escHtml(e.id) + '\')">📝 Chấm điểm</button>' +
      '<button class="btn-action" style="padding:4px 10px;font-size:12px;background:#f43f5e;" onclick="deleteSingleEmployee(\'' + escHtml(e.id) + '\', \'' + escHtml(e.name) + '\')">🗑️ Xóa</button>' +
    '</td></tr>';
  }).join('');
}

async function adminSaveEmployee() {
  if (!checkPermission("ADMIN")) return;
  const id = document.getElementById('adm-id').value.trim(), name = document.getElementById('adm-name').value.trim(), area = document.getElementById('adm-area').value.trim();
  if (!id || !name || !area) return alert("Vui lòng nhập đủ Mã số, Tên và Công đoạn!");
  const idx = employees.findIndex(function(e) { return String(e.id).toLowerCase() === id.toLowerCase(); });
  if (idx >= 0) employees[idx] = { id: id, name: name, area: area }; else employees.unshift({ id: id, name: name, area: area });
  localStorage.setItem('EMP_LIST', JSON.stringify(employees));
  populateLineDropdowns(); renderFullEmpList(); updateDashboard();
  setSyncText("Đang lưu NV...");
  await sendActionToSheet({ action: "save_employee", data: { id: id, name: name, area: area } });
  await syncFromGoogleSheet(false);
  alert("✅ Đã lưu & đồng bộ nhân viên!");
}

function renderAdminCriteria() {
  document.getElementById('admin-crit-wrap').innerHTML = criteriaList.map(function(c, idx) {
    return '<div style="background:var(--input-bg);padding:10px;border-radius:10px;border:1px solid var(--input-border);margin-bottom:8px;display:grid;grid-template-columns:1fr 1fr 80px;gap:8px;">' +
      '<input type="text" id="cv-' + idx + '" value="' + escHtml(c.vi) + '">' +
      '<input type="text" id="ce-' + idx + '" value="' + escHtml(c.en) + '">' +
      '<input type="number" id="cm-' + idx + '" value="' + c.max + '">' +
    '</div>';
  }).join('');
}

async function adminSaveCriteria() {
  if (!checkPermission("ADMIN")) return;
  criteriaList.forEach(function(c, idx) {
    c.vi = document.getElementById('cv-' + idx).value; c.en = document.getElementById('ce-' + idx).value; c.max = parseInt(document.getElementById('cm-' + idx).value) || c.max;
  });
  localStorage.setItem('CRIT_LIST', JSON.stringify(criteriaList)); renderEvalCards(); populateLineDropdowns();
  setSyncText("Đang lưu hạng mục...");
  await sendActionToSheet({ action: "update_criteria", data: criteriaList });
  await syncFromGoogleSheet(false);
  alert("✅ Đã lưu & đồng bộ thay đổi hạng mục!");
}
/* === [KẾT THÚC KHỐI JS 21/22] === */
/* === [BẮT ĐẦU KHỐI JS 22/22: ĐỒNG BỘ GOOGLE SHEET & KHỞI CHẠY HỆ THỐNG] === */
function saveGasUrl() {
  if (!checkPermission("ADMIN")) return;
  gasUrl = document.getElementById('gas-url-input').value.trim();
  localStorage.setItem('GAS_WEBAPP_URL', gasUrl);
  alert("✅ Đã lưu link Web App!");
  if (gasUrl) syncFromGoogleSheet(true);
}

async function pushCriteriaToSheet() {
  if (!checkPermission("ADMIN")) return;
  setSyncText("Đang đẩy hạng mục...");
  await sendActionToSheet({ action: "init_criteria", criteria: criteriaList });
  await syncFromGoogleSheet(true);
}

async function syncFromGoogleSheet(showAlert) {
  const targetUrl = HARDCODED_GAS_URL || gasUrl;
  if (!targetUrl) return;
  setSyncText("Đang đồng bộ...");
  try {
    const res = await fetch(targetUrl, { method: "GET", redirect: "follow" });
    if (!res.ok) throw new Error("HTTP Status " + res.status);
    const data = await res.json();
    if (data.status === "success") {
      if (!data.criteria || data.criteria.length === 0) {
        await sendActionToSheet({ action: "init_criteria", criteria: criteriaList });
      } else {
        criteriaList = data.criteria.map(function(c) { return { id: c.ID, en: c.TitleEN, vi: c.TitleVI, max: Number(c.MaxScore) }; });
        localStorage.setItem('CRIT_LIST', JSON.stringify(criteriaList));
      }
      if (data.employees) {
        employees = data.employees.map(function(e) { return { id: String(e.ID), name: e.Name, area: e.Area }; });
        localStorage.setItem('EMP_LIST', JSON.stringify(employees));
      }
      if (data.evaluations) {
        evaluations = data.evaluations.reverse();
        localStorage.setItem('EVAL_LIST', JSON.stringify(evaluations));
      }
      if (data.logs) {
        meritLogs = data.logs.reverse();
        localStorage.setItem('MERIT_LOGS', JSON.stringify(meritLogs));
      }
      if (data.feedbacks) {
        feedbackLogs = data.feedbacks.reverse();
        localStorage.setItem('FEEDBACK_LOGS', JSON.stringify(feedbackLogs));
      }
      if (data.transfers) {
        transferLogs = data.transfers.reverse();
        localStorage.setItem('TRANSFER_LOGS', JSON.stringify(transferLogs));
      }
      if (data.config && data.config.length > 0) {
        const updRow = data.config.find(function(r) { return String(r.Key).trim() === "APP_UPDATE_JSON"; });
        if (updRow && updRow.ValueJSON) {
          try {
            const parsedCfg = typeof updRow.ValueJSON === 'string' ? JSON.parse(updRow.ValueJSON) : updRow.ValueJSON;
            checkWebDesignUpdate(parsedCfg);
          } catch (cfgErr) {}
        }
      }
      populateLineDropdowns(); renderEvalCards(); renderMeritLogs(); renderFeedbacks(); renderTransferHistory(); renderFullEmpList(); renderAdminCriteria(); updateDashboard();
      const now = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setSyncText('Đồng bộ (' + now + ')');
      if (showAlert) alert("✅ Đồng bộ dữ liệu từ Google Sheet thành công!");
    } else {
      setSyncText("Lỗi Sheet!");
      if (showAlert) alert("❌ Lỗi từ Google Sheet: " + (data.message || ""));
    }
  } catch (e) {
    setSyncText("Lỗi đồng bộ!");
    if (showAlert) alert("❌ Chi tiết lỗi đồng bộ: " + e.message);
  }
}

function setSyncText(t) { const el = document.getElementById('sync-label'); if (el) el.textContent = t; }

async function initApp() {
  applySavedTheme();
  checkWebDesignUpdate(null);
  updateLeaderLockBadge();
  document.getElementById('gas-url-input').value = gasUrl;
  document.getElementById('adm-role-mode').value = currentRole;
  loadScoreRulesToForm();
  populateLineDropdowns();
  updateLevelOptions();
  renderEvalCards();
  renderMeritLogs();
  renderFeedbacks();
  renderTransferHistory();
  renderFullEmpList();
  renderAdminCriteria();
  ensureExternalLibsLoaded(function() { updateDashboard(); });
  await syncFromGoogleSheet(false);
  setInterval(function() {
    if (!document.hidden) syncFromGoogleSheet(false);
  }, 120000);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
/* === [KẾT THÚC KHỐI JS 22/22] === */
