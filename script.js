const store = {
  theme: localStorage.getItem("theme") || "dark",
  page: "dashboard",
  searchQ: "",
  statusFilter: "",
  regionFilter: "",
  sortCol: "name",
  sortDir: 1,
  currentPage: 1,
  rowsPerPage: 8,
};

// ── THEME ──
document.documentElement.setAttribute("data-theme", store.theme);
updateThemeUI();
function toggleTheme() {
  store.theme = store.theme === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", store.theme);
  localStorage.setItem("theme", store.theme);
  updateThemeUI();
  refreshChartColors();
}
function updateThemeUI() {
  document.getElementById("thIco").textContent =
    store.theme === "dark" ? "☀️" : "🌙";
  document.getElementById("thLbl").textContent =
    store.theme === "dark" ? "Light" : "Dark";
}

// ── PAGE NAV ──
const pages = {
  dashboard: "Dashboard Overview",
  analytics: "Analytics",
  reports: "Reports",
  customers: "Customers",
  orders: "Orders",
  products: "Products",
  logistics: "Logistics",
  settings: "Settings",
  help: "Help & Support",
};
document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => {
    const pg = item.dataset.page;
    navigateTo(pg);
  });
});
function navigateTo(pg) {
  store.page = pg;

  // 1. Sidebar active
  document.querySelectorAll(".nav-item").forEach((n) => {
    n.classList.toggle("active", n.dataset.page === pg);
  });

  // 2. Force show/hide with inline style — most reliable cross-browser
  document.querySelectorAll(".page-section").forEach((s) => {
    if (s.id === "pg-" + pg) {
      s.style.cssText =
        "display:flex !important;flex-direction:column;gap:20px";
    } else {
      s.style.cssText = "display:none !important";
    }
  });

  // 3. Header title
  document.getElementById("hTitle").textContent = pages[pg] || pg;

  // 4. Lazy build charts
  if (pg === "analytics" && !analyticsChart) buildAnalyticsChart();
  if (pg === "customers") renderCustTable();

  // 5. Scroll top
  window.scrollTo(0, 0);

  // 6. Mobile close
  closeMob();
}

// ── DATA ──
const customers = [
  {
    name: "Sarah Mitchell",
    revenue: 84200,
    orders: 142,
    status: "Active",
    region: "North America",
  },
  {
    name: "James Thornton",
    revenue: 71500,
    orders: 98,
    status: "Active",
    region: "Europe",
  },
  {
    name: "Aisha Rahman",
    revenue: 63800,
    orders: 87,
    status: "Pending",
    region: "Middle East",
  },
  {
    name: "Carlos Mendez",
    revenue: 58400,
    orders: 76,
    status: "Active",
    region: "North America",
  },
  {
    name: "Emma Schmidt",
    revenue: 52100,
    orders: 65,
    status: "Active",
    region: "Europe",
  },
  {
    name: "Yuki Tanaka",
    revenue: 49700,
    orders: 112,
    status: "Inactive",
    region: "Asia Pacific",
  },
  {
    name: "Oliver Bennett",
    revenue: 47300,
    orders: 58,
    status: "Active",
    region: "Europe",
  },
  {
    name: "Priya Sharma",
    revenue: 44800,
    orders: 93,
    status: "Active",
    region: "Asia Pacific",
  },
  {
    name: "Michael Hayes",
    revenue: 41200,
    orders: 47,
    status: "Pending",
    region: "North America",
  },
  {
    name: "Fatima Al-Hassan",
    revenue: 39600,
    orders: 84,
    status: "Active",
    region: "Middle East",
  },
  {
    name: "Lucas Petit",
    revenue: 37100,
    orders: 62,
    status: "Active",
    region: "Europe",
  },
  {
    name: "Diana Foster",
    revenue: 35800,
    orders: 51,
    status: "Inactive",
    region: "North America",
  },
  {
    name: "Ravi Kumar",
    revenue: 33400,
    orders: 78,
    status: "Active",
    region: "Asia Pacific",
  },
  {
    name: "Sofia Rossi",
    revenue: 31200,
    orders: 44,
    status: "Active",
    region: "Europe",
  },
  {
    name: "Ahmed Khalid",
    revenue: 29800,
    orders: 66,
    status: "Pending",
    region: "Middle East",
  },
  {
    name: "Chen Wei",
    revenue: 28400,
    orders: 55,
    status: "Active",
    region: "Asia Pacific",
  },
  {
    name: "Isabella Torres",
    revenue: 26700,
    orders: 39,
    status: "Active",
    region: "North America",
  },
  {
    name: "Henrik Larsson",
    revenue: 24900,
    orders: 48,
    status: "Inactive",
    region: "Europe",
  },
  {
    name: "Zara Ahmed",
    revenue: 23400,
    orders: 71,
    status: "Active",
    region: "Middle East",
  },
  {
    name: "Nathan Brooks",
    revenue: 21800,
    orders: 36,
    status: "Active",
    region: "North America",
  },
];
function getFiltered() {
  return customers
    .filter((r) => {
      const mS =
        !store.searchQ ||
        r.name.toLowerCase().includes(store.searchQ.toLowerCase()) ||
        r.region.toLowerCase().includes(store.searchQ.toLowerCase());
      const mSt = !store.statusFilter || r.status === store.statusFilter;
      const mR = !store.regionFilter || r.region === store.regionFilter;
      return mS && mSt && mR;
    })
    .sort((a, b) => {
      const av = a[store.sortCol],
        bv = b[store.sortCol];
      return (av < bv ? -1 : av > bv ? 1 : 0) * store.sortDir;
    });
}
function renderTable(bodyId, pagInfoId, pagBtnsId) {
  const data = getFiltered();
  const total = data.length;
  const start = (store.currentPage - 1) * store.rowsPerPage;
  const slice = data.slice(start, start + store.rowsPerPage);
  const body = document.getElementById(bodyId);
  if (!body) return;
  body.innerHTML = slice.length
    ? slice
        .map(
          (r) => `
    <tr><td class="td-name">${
      r.name
    }</td><td class="td-rev">$${r.revenue.toLocaleString()}</td><td>${
            r.orders
          }</td>
    <td><span class="badge-status s-${r.status.toLowerCase()}">${
            r.status === "Active" ? "●" : "○"
          } ${r.status}</span></td>
    <td><span class="badge-region">${r.region}</span></td></tr>`
        )
        .join("")
    : '<tr><td colspan="5" style="text-align:center;padding:28px;color:var(--text3)">No records found</td></tr>';
  const pages = Math.ceil(total / store.rowsPerPage) || 1;
  document.getElementById(pagInfoId).textContent = `Showing ${
    start + 1
  }–${Math.min(start + store.rowsPerPage, total)} of ${total}`;
  const pag = document.getElementById(pagBtnsId);
  pag.innerHTML = "";
  const mk = (lbl, pg, dis, act) => {
    const b = document.createElement("button");
    b.className = "pag-btn" + (act ? " active" : "");
    b.textContent = lbl;
    b.disabled = dis;
    b.onclick = () => {
      store.currentPage = pg;
      renderAll();
    };
    pag.appendChild(b);
  };
  mk("‹", store.currentPage - 1, store.currentPage === 1, false);
  for (let i = 1; i <= pages; i++)
    if (i === 1 || i === pages || Math.abs(i - store.currentPage) <= 1)
      mk(i, i, false, i === store.currentPage);
  mk("›", store.currentPage + 1, store.currentPage >= pages, false);
}
function renderAll() {
  renderTable("tblBody", "pagInfo", "pagBtns");
}
function renderCustTable() {
  renderTable("custTblBody", "custPagInfo", "custPagBtns");
}

function sortTbl(col) {
  if (store.sortCol === col) store.sortDir *= -1;
  else {
    store.sortCol = col;
    store.sortDir = 1;
  }
  store.currentPage = 1;
  renderAll();
  renderCustTable();
}
function onSearch(q) {
  store.searchQ = q;
  store.currentPage = 1;
  renderAll();
  renderCustTable();
}
function onStatusFilter(v) {
  store.statusFilter = v;
  store.currentPage = 1;
  renderAll();
}
function onRegionFilter(v) {
  store.regionFilter = v;
  store.currentPage = 1;
  renderAll();
}
function exportCSV() {
  const d = getFiltered();
  const csv = [
    ["Customer Name", "Revenue", "Orders", "Status", "Region"],
    ...d.map((r) => [r.name, r.revenue, r.orders, r.status, r.region]),
  ]
    .map((r) => r.join(","))
    .join("\n");
  const a = document.createElement("a");
  a.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
  a.download = "analytics-export.csv";
  a.click();
}

// ── CHARTS ──
let revChart, donutChart, salesChart, custChart, analyticsChart;
const gc = () =>
  store.theme === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)";
const tc = () => (store.theme === "dark" ? "#9ba3b8" : "#5a6080");

const revD = {
  "7d": {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    t: [42, 50, 38, 64, 52, 76, 58],
    l: [35, 43, 40, 51, 44, 55, 48],
  },
  "30d": {
    labels: ["W1", "W2", "W3", "W4"],
    t: [180, 220, 195, 260],
    l: [155, 190, 175, 210],
  },
  "90d": {
    labels: ["Jan", "Feb", "Mar"],
    t: [620, 740, 855],
    l: [510, 620, 680],
  },
};

function buildCharts() {
  const cx = (id) => document.getElementById(id).getContext("2d");

  revChart = new Chart(cx("revChart"), {
    type: "line",
    data: {
      labels: revD["7d"].labels,
      datasets: [
        {
          label: "This period",
          data: revD["7d"].t,
          borderColor: "#5b6ef5",
          backgroundColor: "rgba(91,110,245,0.08)",
          borderWidth: 2.5,
          fill: true,
          tension: 0.45,
          pointRadius: 4,
          pointBackgroundColor: "#5b6ef5",
        },
        {
          label: "Last period",
          data: revD["7d"].l,
          borderColor: "#22c55e",
          backgroundColor: "transparent",
          borderWidth: 2,
          borderDash: [6, 4],
          fill: false,
          tension: 0.45,
          pointRadius: 3,
          pointBackgroundColor: "#22c55e",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          mode: "index",
          intersect: false,
          backgroundColor: "rgba(20,25,40,0.95)",
          titleColor: "#e8eaf0",
          bodyColor: "#9ba3b8",
          borderColor: "rgba(91,110,245,0.3)",
          borderWidth: 1,
        },
      },
      scales: {
        x: {
          grid: { color: gc() },
          ticks: { color: tc(), font: { size: 11 } },
        },
        y: {
          grid: { color: gc() },
          ticks: {
            color: tc(),
            font: { size: 11 },
            callback: (v) => "$" + v + "k",
          },
        },
      },
    },
  });
    
  donutChart = new Chart(cx("donutChart"), {
    type: "doughnut",
    data: {
      labels: ["Software", "Services", "Hardware", "Consulting", "Other"],
      datasets: [
        {
          data: [35, 29, 19, 12, 5],
          backgroundColor: [
            "#5b6ef5",
            "#22c55e",
            "#f59e0b",
            "#ef4444",
            "#06b6d4",
          ],
          borderWidth: 0,
          hoverOffset: 6,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      cutout: "65%",
      plugins: { legend: { display: false } },
    },
  });

  salesChart = new Chart(cx("salesChart"), {
    type: "bar",
    data: {
      labels: [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ],
      datasets: [
        {
          label: "2025",
          data: [65, 72, 58, 81, 76, 90, 85, 92, 78, 88, 94, 102],
          backgroundColor: "rgba(91,110,245,0.78)",
          borderRadius: 4,
          borderSkipped: false,
        },
        {
          label: "2024",
          data: [52, 60, 48, 68, 62, 75, 70, 78, 65, 72, 80, 88],
          backgroundColor: "rgba(155,163,184,0.32)",
          borderRadius: 4,
          borderSkipped: false,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          mode: "index",
          intersect: false,
          backgroundColor: "rgba(20,25,40,0.95)",
          titleColor: "#e8eaf0",
          bodyColor: "#9ba3b8",
          borderColor: "rgba(91,110,245,0.3)",
          borderWidth: 1,
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: tc(), font: { size: 11 } },
        },
        y: {
          grid: { color: gc() },
          ticks: { color: tc(), font: { size: 11 } },
        },
      },
    },
  });

  custChart = new Chart(cx("custChart"), {
    type: "line",
    data: {
      labels: [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ],
      datasets: [
        {
          label: "Customers",
          data: [
            820, 880, 940, 990, 1050, 1100, 1140, 1180, 1220, 1250, 1270, 1284,
          ],
          borderColor: "#5b6ef5",
          backgroundColor: (c) => {
            const g = c.chart.ctx.createLinearGradient(0, 0, 0, 200);
            g.addColorStop(0, "rgba(91,110,245,0.25)");
            g.addColorStop(1, "rgba(91,110,245,0)");
            return g;
          },
          borderWidth: 2.5,
          fill: true,
          tension: 0.4,
          pointRadius: 3,
          pointBackgroundColor: "#5b6ef5",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: {
          grid: { color: gc() },
          ticks: { color: tc(), font: { size: 11 } },
        },
        y: {
          grid: { color: gc() },
          ticks: { color: tc(), font: { size: 11 } },
          min: 700,
        },
      },
    },
  });
}

function buildAnalyticsChart() {
  const cx = document.getElementById("analyticsChart").getContext("2d");
  analyticsChart = new Chart(cx, {
    type: "bar",
    data: {
      labels: [
        "Organic Search",
        "Direct",
        "Social Media",
        "Email",
        "Paid Ads",
        "Referral",
      ],
      datasets: [
        {
          label: "Sessions",
          data: [42000, 28000, 19000, 14000, 11000, 8000],
          backgroundColor: [
            "#5b6ef5",
            "#22c55e",
            "#f59e0b",
            "#a855f7",
            "#ef4444",
            "#06b6d4",
          ],
          borderRadius: 6,
          borderSkipped: false,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: tc(), font: { size: 11 } },
        },
        y: {
          grid: { color: gc() },
          ticks: {
            color: tc(),
            font: { size: 11 },
            callback: (v) => (v >= 1000 ? v / 1000 + "k" : v),
          },
        },
      },
    },
  });
}

function revTab(btn, tab) {
  btn
    .closest(".tabs")
    .querySelectorAll(".tab")
    .forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  revChart.data.labels = revD[tab].labels;
  revChart.data.datasets[0].data = revD[tab].t;
  revChart.data.datasets[1].data = revD[tab].l;
  revChart.update();
}

function salesTab(btn, mode) {
  btn
    .closest(".tabs")
    .querySelectorAll(".tab")
    .forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  if (mode === "q") {
    salesChart.data.labels = ["Q1", "Q2", "Q3", "Q4"];
    salesChart.data.datasets[0].data = [195, 247, 255, 284];
    salesChart.data.datasets[1].data = [160, 205, 213, 240];
  } else {
    salesChart.data.labels = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    salesChart.data.datasets[0].data = [
      65, 72, 58, 81, 76, 90, 85, 92, 78, 88, 94, 102,
    ];
    salesChart.data.datasets[1].data = [
      52, 60, 48, 68, 62, 75, 70, 78, 65, 72, 80, 88,
    ];
  }
  salesChart.update();
}

function refreshChartColors() {
  [revChart, salesChart, custChart, analyticsChart].forEach((c) => {
    if (!c) return;
    if (c.options.scales?.x) {
      c.options.scales.x.grid.color = gc();
      c.options.scales.x.ticks.color = tc();
      c.options.scales.y.grid.color = gc();
      c.options.scales.y.ticks.color = tc();
    }
    c.update();
  });
}

// ── MOBILE ──
function openMob() {
  document.getElementById("sidebar").classList.add("mob-open");
  document.getElementById("sbOverlay").classList.add("on");
}
function closeMob() {
  document.getElementById("sidebar").classList.remove("mob-open");
  document.getElementById("sbOverlay").classList.remove("on");
}

// ── REFRESH ──
function onRefresh() {
  const b = document.querySelector(".btn-ref");
  b.textContent = "↻ Loading...";
  b.disabled = true;
  setTimeout(() => {
    b.textContent = "↻ Refresh";
    b.disabled = false;
    renderAll();
  }, 700);
}

// ── INIT ──
window.addEventListener("load", () => {
  setTimeout(() => {
    const l = document.getElementById("loader");
    l.style.opacity = "0";
    setTimeout(() => (l.style.display = "none"), 400);
    buildCharts();
    renderAll();
  }, 700);
});
