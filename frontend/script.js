const API_URL = "http://127.0.0.1:5000/api/v1";

document.addEventListener('DOMContentLoaded', () => {
    initChart();
    loadDashboardData();
    
    document.getElementById('scanBtn').addEventListener('click', triggerDetection);
});

let chalanChart;

function initChart() {
    const ctx = document.getElementById('revenueChart').getContext('2d');
    chalanChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Paid', 'Unpaid'],
            datasets: [{
                data: [0, 0],
                backgroundColor: ['#10b981', '#ef4444'],
                hoverOffset: 10,
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { color: '#fff' } } }
        }
    });
}

async function triggerDetection() {
    const btn = document.getElementById('scanBtn');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
    
    try {
        const response = await fetch(`${API_URL}/process-violation`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({}) 
        });
        const result = await response.json();
        
        if (result.success) {
            renderCard(result.data, true);
            updateSummaryMetrics();
        }
    } catch (error) {
        console.error("Connection failed:", error);
    } finally {
        btn.innerHTML = '<i class="fas fa-camera"></i> Scan Live Feed';
    }
}

function renderCard(data, isNew = false) {
    const feed = document.getElementById('chalanFeed');
    const cardHTML = `
        <div class="glass-card chalan-card">
            <div style="display:flex; justify-content:space-between; color:#94a3b8; font-size:0.8rem">
                <span>#${data.chalan_id}</span>
                <span>${data.timestamp}</span>
            </div>
            <div class="plate-badge">${data.plate_number}</div>
            <p><strong>Owner:</strong> ${data.owner_name}</p>
            <p><strong>Fine:</strong> <span style="color:#f87171">₹${data.amount}</span></p>
            <div style="margin-top:10px; font-size:0.8rem; padding:5px; border-radius:4px; background:rgba(239, 68, 68, 0.1); color:#ef4444; text-align:center">
                UNPAID - SMS SENT
            </div>
        </div>
    `;
    
    if (isNew) {
        feed.insertAdjacentHTML('afterbegin', cardHTML);
    } else {
        feed.innerHTML += cardHTML;
    }
}

async function updateSummaryMetrics() {
    const response = await fetch(`${API_URL}/recent-violations`);
    const logs = await response.json();
    
    const total = logs.reduce((sum, item) => sum + item.amount, 0);
    document.getElementById('totalAmount').innerText = `₹ ${total}`;
    document.getElementById('unpaidCount').innerText = logs.length;

    // Update Graph
    chalanChart.data.datasets[0].data = [10, logs.length]; // Example ratio
    chalanChart.update();
}

async function loadDashboardData() {
    const response = await fetch(`${API_URL}/recent-violations`);
    const logs = await response.json();
    logs.forEach(log => renderCard(log));
    updateSummaryMetrics();
}