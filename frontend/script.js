const API_URL = "http://127.0.0.1:5000/api/v1";
let revenueChart;

document.addEventListener('DOMContentLoaded', () => {
    initChart();
    fetchHistory();
    setupNavigation(); // This activates the sidebar
    document.getElementById('scanBtn').addEventListener('click', processViolation);
});

// Logic to switch between Dashboard and All Chalans
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.view-section');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetId = item.getAttribute('data-target');

            // 1. Update Sidebar UI
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // 2. Switch Visibility of Sections
            sections.forEach(sec => sec.style.display = 'none');
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                targetSection.style.display = 'block';
            }

            // 3. If "All Chalans" is clicked, load the table
            if (targetId === 'all-chalans-view') {
                renderAllChalans();
            }
        });
    });
}

// Function to build the table in the "All Chalans" view
async function renderAllChalans() {
    const container = document.getElementById('fullLogTable');
    container.innerHTML = '<div style="padding:40px; text-align:center;">Loading Records...</div>';
    
    try {
        const res = await fetch(`${API_URL}/recent-violations`);
        const logs = await res.json();
        
        let tableHTML = `
            <table class="chalan-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Plate Number</th>
                        <th>Owner Name</th>
                        <th>Time Captured</th>
                        <th>Fine Amount</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
        `;

        // We reverse it so the newest appear at the top
        logs.reverse().forEach(log => {
            tableHTML += `
                <tr>
                    <td>#${log.chalan_id}</td>
                    <td><span class="plate-mini">${log.plate_number}</span></td>
                    <td>${log.owner_name}</td>
                    <td>${log.timestamp}</td>
                    <td style="color:var(--ruby); font-weight:bold;">₹${log.amount}</td>
                    <td><span class="status-tag">PENDING</span></td>
                </tr>
            `;
        });

        tableHTML += `</tbody></table>`;
        container.innerHTML = tableHTML;
    } catch (e) {
        container.innerHTML = '<div style="padding:40px; color: red;">Error: Cannot connect to Python Backend.</div>';
    }
}

// Chart initialization
function initChart() {
    const ctx = document.getElementById('revenueChart').getContext('2d');
    revenueChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Collected', 'Pending'],
            datasets: [{
                data: [30, 70],
                backgroundColor: ['#00f2ff', '#ff0055'],
                borderWidth: 0,
                hoverOffset: 15
            }]
        },
        options: {
            cutout: '80%',
            plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 20 } } }
        }
    });
}

// Generate new Chalan
async function processViolation() {
    const btn = document.getElementById('scanBtn');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> SCANNING...';
    
    try {
        const response = await fetch(`${API_URL}/process-violation`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({})
        });
        const result = await response.json();
        
        if (result.success) {
            renderCard(result.data, true);
            updateStats();
        }
    } catch (e) {
        console.error("Backend Error:", e);
    } finally {
        btn.innerHTML = '<i class="fas fa-bolt"></i> GENERATE CHALAN';
    }
}

function renderCard(data, isNew = false) {
    const feed = document.getElementById('chalanFeed');
    const html = `
        <div class="glass-card chalan-card">
            <div style="display:flex; justify-content:space-between; font-size:0.75rem; color:#64748b">
                <span>#${data.chalan_id}</span>
                <span>${data.timestamp}</span>
            </div>
            <div class="plate-number">${data.plate_number}</div>
            <h4 style="margin:5px 0">${data.owner_name}</h4>
            <p style="color:#94a3b8; font-size:0.85rem">Reason: Emergency Lane Block</p>
            <div style="margin-top:15px; color:var(--ruby); font-weight:bold">
                FINE: ₹${data.amount}
            </div>
        </div>
    `;
    if (isNew) feed.insertAdjacentHTML('afterbegin', html);
    else feed.innerHTML += html;
}

async function updateStats() {
    const response = await fetch(`${API_URL}/recent-violations`);
    const logs = await response.json();
    document.getElementById('totalAmount').innerText = `₹ ${logs.length * 500}`;
    document.getElementById('unpaidCount').innerText = logs.length;
    revenueChart.data.datasets[0].data = [logs.length * 1.5, logs.length];
    revenueChart.update();
}

async function fetchHistory() {
    try {
        const res = await fetch(`${API_URL}/recent-violations`);
        const data = await res.json();
        data.forEach(log => renderCard(log));
        updateStats();
    } catch (e) { console.log("History fetch failed"); }
}