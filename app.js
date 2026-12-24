// Ganti URL di bawah ini dengan URL Firebase Realtime Database kamu.
// Contoh: "https://spacemath-12345-default-rtdb.asia-southeast1.firebasedatabase.app"
const FIREBASE_DB_URL = "https://spacemath-b14ac-default-rtdb.asia-southeast1.firebasedatabase.app";

const DEMO_SESSIONS = [
  { playerName: "Andi", chapter: 1, level: 4, correct: 6, wrong: 1, status: "WIN", timestamp: "2026-12-24 09:15" },
  { playerName: "Budi", chapter: 1, level: 10, correct: 7, wrong: 2, status: "WIN", timestamp: "2026-12-24 09:28" },
  { playerName: "Citra", chapter: 2, level: 6, correct: 5, wrong: 3, status: "LOSE", timestamp: "2026-12-24 09:40" },
  { playerName: "Dina", chapter: 2, level: 15, correct: 8, wrong: 2, status: "WIN", timestamp: "2026-12-24 10:05" },
  { playerName: "Eko", chapter: 3, level: 9, correct: 4, wrong: 4, status: "LOSE", timestamp: "2026-12-24 10:22" },
  { playerName: "Fani", chapter: 3, level: 18, correct: 9, wrong: 1, status: "WIN", timestamp: "2026-12-24 10:45" }
];

let allSessions = [];

const connectionBadge = document.getElementById("connectionBadge");
const refreshBtn = document.getElementById("refreshBtn");
const searchInput = document.getElementById("searchInput");
const chapterFilter = document.getElementById("chapterFilter");
const tableBody = document.getElementById("sessionsTableBody");

function calcAccuracy(correct, wrong) {
  const total = correct + wrong;
  if (total <= 0) return 0;
  return Math.round((correct / total) * 100);
}

function setBadge(isLive) {
  connectionBadge.textContent = isLive ? "Firebase Live" : "Mode Demo";
  connectionBadge.className = isLive ? "badge badge-live" : "badge badge-demo";
}

async function fetchSessions() {
  if (!FIREBASE_DB_URL) {
    setBadge(false);
    allSessions = [...DEMO_SESSIONS];
    renderDashboard();
    return;
  }

  try {
    const cleanUrl = FIREBASE_DB_URL.replace(/\/+$/, "");
    const res = await fetch(`${cleanUrl}/sessions.json`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    setBadge(true);
    allSessions = data
      ? Object.values(data).filter(Boolean).reverse()
      : [];
  } catch (err) {
    console.error("Gagal mengambil data Firebase:", err);
    setBadge(false);
    allSessions = [...DEMO_SESSIONS];
  }

  renderDashboard();
}

function renderDashboard() {
  const totalSessions = allSessions.length;
  const uniquePlayers = new Set(allSessions.map((s) => (s.playerName || "Anonim").toLowerCase())).size;
  const totalCorrect = allSessions.reduce((sum, s) => sum + (Number(s.correct) || 0), 0);
  const totalWrong = allSessions.reduce((sum, s) => sum + (Number(s.wrong) || 0), 0);
  const totalWins = allSessions.filter((s) => s.status === "WIN").length;

  document.getElementById("statTotalSessions").textContent = totalSessions;
  document.getElementById("statTotalPlayers").textContent = uniquePlayers;
  document.getElementById("statAvgAccuracy").textContent = `${calcAccuracy(totalCorrect, totalWrong)}%`;
  document.getElementById("statWinRate").textContent = totalSessions > 0
    ? `${Math.round((totalWins / totalSessions) * 100)}%`
    : "0%";

  [1, 2, 3].forEach((ch) => {
    const rows = allSessions.filter((s) => Number(s.chapter) === ch);
    const c = rows.reduce((sum, s) => sum + (Number(s.correct) || 0), 0);
    const w = rows.reduce((sum, s) => sum + (Number(s.wrong) || 0), 0);
    const acc = calcAccuracy(c, w);
    document.getElementById(`ch${ch}AccText`).textContent = `${acc}%`;
    document.getElementById(`ch${ch}Bar`).style.width = `${acc}%`;
  });

  renderTable();
}

function renderTable() {
  const query = searchInput.value.trim().toLowerCase();
  const chFilter = chapterFilter.value;

  const filtered = allSessions.filter((s) => {
    const matchName = (s.playerName || "").toLowerCase().includes(query);
    const matchChapter = chFilter === "all" || String(s.chapter) === chFilter;
    return matchName && matchChapter;
  });

  if (filtered.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="8" class="empty-row">Belum ada data yang sesuai.</td></tr>`;
    return;
  }

  tableBody.innerHTML = filtered.map((s) => {
    const correct = Number(s.correct) || 0;
    const wrong = Number(s.wrong) || 0;
    const acc = calcAccuracy(correct, wrong);
    const isWin = s.status === "WIN";
    return `
      <tr>
        <td><strong>${escapeHtml(s.playerName || "Anonim")}</strong></td>
        <td>Bab ${Number(s.chapter) || "-"}</td>
        <td>Lv.${Number(s.level) || "-"}</td>
        <td>${correct}</td>
        <td>${wrong}</td>
        <td>${acc}%</td>
        <td><span class="status-pill ${isWin ? "status-win" : "status-lose"}">${isWin ? "WIN" : "LOSE"}</span></td>
        <td class="muted">${escapeHtml(s.timestamp || "-")}</td>
      </tr>
    `;
  }).join("");
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  }[ch]));
}

refreshBtn.addEventListener("click", fetchSessions);
searchInput.addEventListener("input", renderTable);
chapterFilter.addEventListener("change", renderTable);

fetchSessions();
