const cameras = [
  {id:"CAM_01", name:"North Gate", online:true},
  {id:"CAM_02", name:"Main Entrance", online:true},
  {id:"CAM_03", name:"Parking Area", online:false},
  {id:"CAM_04", name:"East Corridor", online:true}
];

const incidents = [
  {id:"INC-001", title:"Restricted-zone entry alert", location:"North Gate", status:"Pending"},
  {id:"INC-002", title:"Unattended object alert", location:"Parking Area", status:"Review"},
  {id:"INC-003", title:"Motion detection alert", location:"East Corridor", status:"Pending"}
];

const records = [
  {id:"DEMO-001", name:"Sample Person A", status:"Under Review"},
  {id:"DEMO-002", name:"Sample Person B", status:"Cleared"},
  {id:"DEMO-003", name:"Sample Person C", status:"Pending Verification"}
];

const evidence = [];
const audit = [];

let currentPage = "overview";
let toastTimer;

const content = document.getElementById("pageContent");

function logActivity(message) {
  audit.unshift({
    message,
    time: new Date().toLocaleString()
  });
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

function updateStats() {
  document.getElementById("cameraCount").textContent =
    String(cameras.filter(c => c.online).length).padStart(2, "0");

  document.getElementById("incidentCount").textContent =
    String(incidents.filter(i => i.status !== "Acknowledged").length).padStart(2, "0");

  document.getElementById("reviewCount").textContent =
    String(records.filter(r => r.status !== "Cleared").length).padStart(2, "0");
}

function badge(status) {
  let cls = "pill";

  if (status === "Cleared" || status === "Acknowledged" || status === "Online") {
    cls += " success";
  } else if (status === "Pending" || status === "Review" || status === "Under Review") {
    cls += " warning";
  } else {
    cls += " danger";
  }

  return `<span class="${cls}">${status}</span>`;
}

function renderOverview() {
  content.innerHTML = `
    <h2 class="page-title">Operational Overview</h2>

    <div class="panel">
      <h3>System Overview</h3>
      <div class="data-row">
        <span>Monitoring service</span>
        ${badge("Online")}
      </div>
      <div class="data-row">
        <span>AI detection engine</span>
        ${badge("Demo Only")}
      </div>
      <div class="data-row">
        <span>Database connection</span>
        ${badge("Local Demo")}
      </div>
    </div>

    <div class="panel">
      <h3>Recent Incidents</h3>
      ${incidents.slice(0,3).map(i => `
        <div class="data-row">
          <div>
            <strong>${i.id}</strong><br>
            <span>${i.title}</span><br>
            <small class="muted">${i.location}</small>
          </div>
          ${badge(i.status)}
        </div>
      `).join("")}
      <button class="action-btn primary" onclick="navigate('incidents')">
        View all incidents
      </button>
    </div>

    <div class="panel">
      <h3>Operational Principles</h3>
      <p class="muted">
        AI-generated alerts are unverified signals.
        Authorized human reviewers must assess evidence,
        verify context and record decisions.
      </p>
    </div>
  `;
}

function renderCameras() {
  content.innerHTML = `
    <h2 class="page-title">Camera Hub</h2>
    <p class="muted">Simulated camera sources – no live CCTV connection.</p>

    <div class="camera-grid">
      ${cameras.map(c => `
        <div class="panel">
          <div class="camera-screen">
            ${c.online ? "SIMULATED FEED" : "SOURCE OFFLINE"}
          </div>
          <h3>${c.id}</h3>
          <p class="muted">${c.name}</p>
          ${badge(c.online ? "Online" : "Offline")}
          <br><br>
          <button class="action-btn" onclick="toggleCamera('${c.id}')">
            Toggle demo status
          </button>
        </div>
      `).join("")}
    </div>
  `;
}

function renderIncidents() {
  content.innerHTML = `
    <h2 class="page-title">Incident Management</h2>
    <p class="muted">Review and acknowledge simulated alerts.</p>

    ${incidents.map(i => `
      <div class="panel">
        <div class="data-row">
          <strong>${i.id}</strong>
          ${badge(i.status)}
        </div>
        <p>${i.title}</p>
        <p class="muted">${i.location}</p>
        <button
          class="action-btn primary"
          onclick="acknowledgeIncident('${i.id}')"
          ${i.status === "Acknowledged" ? "disabled" : ""}>
          ${i.status === "Acknowledged" ? "Acknowledged" : "Acknowledge"}
        </button>
      </div>
    `).join("")}
  `;
}

function renderRecords() {
  content.innerHTML = `
    <h2 class="page-title">Records Management</h2>
    <p class="muted">
      Fictional demo records only. No real criminal identity data.
    </p>

    <input
      class="search"
      id="recordSearch"
      placeholder="Search demo records..."
      oninput="filterRecords()"
    />

    <div id="recordList"></div>
  `;

  filterRecords();
}

function filterRecords() {
  const search = document.getElementById("recordSearch").value.toLowerCase();

  const filtered = records.filter(r =>
    r.id.toLowerCase().includes(search) ||
    r.name.toLowerCase().includes(search) ||
    r.status.toLowerCase().includes(search)
  );

  document.getElementById("recordList").innerHTML =
    filtered.length ? filtered.map(r => `
      <div class="panel">
        <strong>${r.id}</strong>
        <p>${r.name}</p>
        ${badge(r.status)}
        <br><br>
        <button class="action-btn" onclick="clearRecord('${r.id}')">
          Mark reviewed
        </button>
      </div>
    `).join("") : "<p class='muted'>No matching records.</p>";
}

function renderEvidence() {
  content.innerHTML = `
    <h2 class="page-title">Evidence Vault</h2>

    <div class="panel">
      <h3>Select a demonstration evidence file</h3>
      <p class="muted">
        Files are listed locally in this browser session.
        They are not uploaded to a server.
      </p>

      <input type="file" id="evidenceFile" class="search"
        accept="image/*,video/*,audio/*">

      <button class="action-btn primary" onclick="addEvidence()">
        Add evidence record
      </button>
    </div>

    <div class="panel">
      <h3>Evidence Register</h3>
      <div id="evidenceList">
        ${evidence.length ? evidence.map(e => `
          <div class="data-row">
            <span>${e.name}</span>
            ${badge("Demo File")}
          </div>
        `).join("") : "<p class='muted'>No evidence files added.</p>"}
      </div>
    </div>
  `;
}

function renderAudit() {
  content.innerHTML = `
    <h2 class="page-title">System Audit Logs</h2>
    <div class="panel">
      <h3>Recent Activity</h3>
      ${audit.length ? audit.map(a => `
        <div class="data-row">
          <div>
            ${a.message}<br>
            <small class="muted">${a.time}</small>
          </div>
        </div>
      `).join("") : "<p class='muted'>No activity recorded yet.</p>"}
    </div>
  `;
}

function navigate(page) {
  currentPage = page;

  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.page === page);
  });

  const pages = {
    overview: renderOverview,
    cameras: renderCameras,
    incidents: renderIncidents,
    records: renderRecords,
    evidence: renderEvidence,
    audit: renderAudit
  };

  pages[page]();
}

function toggleCamera(id) {
  const camera = cameras.find(c => c.id === id);
  if (!camera) return;

  camera.online = !camera.online;
  logActivity(`${id} demo status changed.`);
  updateStats();
  navigate("cameras");
  showToast("Demo camera status updated.");
}

function acknowledgeIncident(id) {
  const incident = incidents.find(i => i.id === id);
  if (!incident || incident.status === "Acknowledged") return;

  incident.status = "Acknowledged";
  logActivity(`${id} acknowledged by demo operator.`);
  updateStats();
  navigate("incidents");
  showToast("Incident acknowledged.");
}

function clearRecord(id) {
  const record = records.find(r => r.id === id);
  if (!record) return;

  record.status = "Cleared";
  logActivity(`${id} marked reviewed in demo records.`);
  updateStats();
  navigate("records");
  showToast("Demo record updated.");
}

function addEvidence() {
  const input = document.getElementById("evidenceFile");
  const file = input.files[0];

  if (!file) {
    showToast("Please select a file first.");
    return;
  }

  evidence.push({
    name: file.name,
    type: file.type
  });

  logActivity("Evidence file registered in local demo.");
  renderEvidence();
  showToast("Demo evidence record added.");
}

function updateClock() {
  document.getElementById("clock").textContent =
    new Date().toLocaleTimeString();
}

document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.addEventListener("click", () => navigate(btn.dataset.page));
});

logActivity("SENTINEL AI demo session initialized.");
updateStats();
updateClock();
setInterval(updateClock, 1000);
navigate("overview");
    
