/* ================================
   SIDEBAR HOVER SHOW/HIDE
================================ */
const sidebar = document.querySelector(".sidebar");
const main = document.querySelector(".main");

if (sidebar && main) {
    document.addEventListener("mousemove", (e) => {
        if (e.clientX <= 40) {
            sidebar.classList.add("show");
            main.classList.add("shift");
        }
    });

    sidebar.addEventListener("mouseenter", () => {
        sidebar.classList.add("show");
        main.classList.add("shift");
    });

    sidebar.addEventListener("mouseleave", () => {
        sidebar.classList.remove("show");
        main.classList.remove("shift");
    });
}

/* ================================
   CHARTS (Chart.js)
================================ */
let userChart, salesChart;
function initCharts() {
    const userCtx = document.getElementById("userChart");
    const salesCtx = document.getElementById("salesChart");

    if (userCtx) {
        userChart = new Chart(userCtx, {
            type: "line",
            data: {
                labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
                datasets: [{
                    label: "Users",
                    data: [200, 400, 600, 800, 1200, 1500],
                    borderColor: "#3b82f6",
                    backgroundColor: "rgba(59,130,246,0.2)",
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } },
                maintainAspectRatio: false
            }
        });
    }

    if (salesCtx) {
        salesChart = new Chart(salesCtx, {
            type: "bar",
            data: {
                labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
                datasets: [{
                    label: "Sales (₱)",
                    data: [5000, 7000, 8000, 10000, 12000, 12400],
                    backgroundColor: "#22c55e"
                }]
            },
            options: {
                responsive: true,
                plugins: { legend: { display: false } },
                maintainAspectRatio: false
            }
        });
    }
}

/* ================================
   DYNAMIC OVERVIEW
================================ */
async function updateOverview() {
    const customers = await Database.getCustomers();
    const totalSales = await Database.getTotalSales();

    const countEl = document.getElementById("totalCustomersCount");
    const salesEl = document.getElementById("totalSalesAmount");

    if (countEl) countEl.textContent = customers.length.toLocaleString();
    if (salesEl) salesEl.textContent = "₱" + (parseFloat(totalSales) || 0).toLocaleString(undefined, { minimumFractionDigits: 2 });
}

/* ================================
   USER SEARCH
================================ */
function searchByName() {
    const input = document.getElementById("searchInput").value.toUpperCase();
    const table = document.getElementById("usersTable");
    const rows = table.getElementsByTagName("tr");

    for (let i = 1; i < rows.length; i++) {
        const cell = rows[i].getElementsByTagName("td")[0]; // Name column
        if (cell) {
            rows[i].style.display =
                cell.textContent.toUpperCase().includes(input) ? "" : "none";
        }
    }
}

/* ================================
   USER EDIT / DELETE
================================ */
document.getElementById("usersTable").addEventListener("click", async (e) => {
    const btn = e.target;
    const row = btn.closest("tr");
    const userId = row?.getAttribute("data-id"); // Retrieve hidden ID
    const userName = row?.children[0]?.textContent; 

    if (btn.classList.contains("delete-btn")) {
        if (confirm("Are you sure you want to delete this user?")) {
            await Database.deleteCustomer(userId);
            row.remove();
            updateOverview();
        }
    }

    if (btn.classList.contains("transaction-btn")) {
        showCustomerHistory(userName);
    }

    if (btn.classList.contains("edit-btn")) {
        const isSave = btn.textContent === "Save";
        const cells = row.querySelectorAll("td");

        if (!isSave) {
            cells[0].innerHTML = `<input value="${cells[0].textContent}">`;
            cells[1].innerHTML = `<input value="${cells[1].textContent}">`;
            cells[2].innerHTML = `<input value="${cells[2].textContent}">`;
            btn.textContent = "Save";
            btn.style.background = "#10b981";
        } else {
            const inputs = row.querySelectorAll("input");
            const updatedData = {
                name: inputs[0].value,
                email: inputs[1].value,
                contact: inputs[2].value
            };
            await Database.updateCustomer(userId, updatedData);
            cells[0].textContent = updatedData.name;
            cells[1].textContent = updatedData.email;
            cells[2].textContent = updatedData.contact;
            btn.textContent = "Edit";
            btn.style.background = "#3b82f6";
        }
    }
});

async function showCustomerHistory(name) {
    // Switch to Orders tab
    const ordersTab = document.querySelector('.sidebar li[onclick*="orders"]');
    showContent('orders', ordersTab);
    
    // Wait for orders to load or load them filtered
    const tbody = document.getElementById("ordersTableBody");
    tbody.innerHTML = "<tr><td colspan='5'>Loading history for " + name + "...</td></tr>";
    
    const orders = await Database.getOrders();
    const filtered = orders.filter(o => o.customer_name === name || o.customerName === name);
    
    tbody.innerHTML = "";
    
    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan='5'>No orders found for <strong>${name}</strong>.</td></tr>`;
        return;
    }

    filtered.forEach(order => {
        const row = tbody.insertRow();
        const itemsJson = JSON.stringify(order.items || "");
        row.innerHTML = `
            <td><strong>${order.customerName || order.customer_name || "Guest"}</strong></td>
            <td>${order.order_date}</td>
            <td><span style="color:#22c55e; font-weight:bold">${order.total}</span></td>
            <td>
                <button class="view-items-btn" onclick='openItemsModal(${itemsJson})' style="background:#3b82f6; color:white; border:none; padding:6px 12px; border-radius:6px; cursor:pointer; font-size:13px;">View Items</button>
            </td>
        `;
    });
}

function openItemsModal(itemsString) {
    const modal = document.getElementById("orderItemsModal");
    const list = document.getElementById("modalItemsList");
    
    list.innerHTML = "";
    if (!itemsString) {
        list.innerHTML = "<em>No items recorded.</em>";
    } else {
        const items = itemsString.split('\n').filter(i => i.trim());
        items.forEach(item => {
            const div = document.createElement("div");
            div.style.padding = "8px 0";
            div.style.borderBottom = "1px solid #f1f5f9";
            div.innerHTML = `• ${item}`;
            list.appendChild(div);
        });
    }
    
    modal.style.display = "flex";
}

/* ================================
   LOAD DATA FUNCTIONS
================================ */
async function loadCustomers() {
    const table = document.getElementById("usersTable");
    if (!table) return;

    // Clear existing rows (except header)
    while (table.rows.length > 1) table.deleteRow(1);

    const customers = await Database.getCustomers();
    customers.forEach(customer => {
        const row = table.insertRow();
        row.setAttribute("data-id", customer.id); // Hidden ID storage
        row.innerHTML = `
            <td>${customer.name}</td>
            <td>${customer.email}</td>
            <td>${customer.contact}</td>
            <td>
                <button class="action-btn transaction-btn">History</button>
                <button class="action-btn edit-btn">Edit</button>
                <button class="action-btn delete-btn">Delete</button>
            </td>
        `;
    });
}

async function loadOrders() {
    const tbody = document.getElementById("ordersTableBody");
    if (!tbody) return;
    tbody.innerHTML = "<tr><td colspan='5'>Loading orders...</td></tr>";

    try {
        const response = await fetch("../api/orders.php");
        const orders = await response.json();
        
        if (orders.status === "error") {
             tbody.innerHTML = `<tr><td colspan='6' style="color:#ef4444; font-weight:bold;">⚠️ Database Error: ${orders.message}</td></tr>`;
             return;
        }

        tbody.innerHTML = "";
        if (orders.length === 0) {
            tbody.innerHTML = "<tr><td colspan='6'>No orders yet.</td></tr>";
            return;
        }

        orders.forEach(order => {
            const row = tbody.insertRow();
            const itemsJson = JSON.stringify(order.items || "");
            row.innerHTML = `
                <td><strong>${order.customer_name || "Guest"}</strong></td>
                <td>${order.order_date}</td>
                <td><span style="color:#22c55e; font-weight:bold">${order.total}</span></td>
                <td>
                    <button class="view-items-btn" onclick='openItemsModal(${itemsJson})' style="background:#3b82f6; color:white; border:none; padding:6px 12px; border-radius:6px; cursor:pointer; font-size:13px;">View Items</button>
                </td>
                <td>
                    <button onclick="markOrderDone(${order.order_id})" style="background:#10b981; color:white; border:none; padding:6px 12px; border-radius:6px; cursor:pointer; font-size:13px; font-weight:bold;">Done</button>
                </td>
            `;
        });
    } catch (e) {
        tbody.innerHTML = "<tr><td colspan='6'>Failed to load orders.</td></tr>";
    }
}

async function markOrderDone(id) {
    if (!confirm("Is this order completed? This will remove it from the list.")) return;
    try {
        const response = await fetch(`../api/orders.php?id=${id}`, { method: 'DELETE' });
        const result = await response.json();
        if (result.status === "success") {
            loadOrders();
        }
    } catch (e) {
        alert("Action failed.");
    }
}

function toggleDetails(header) {
    const details = header.nextElementSibling;
    details.style.display = details.style.display === "block" ? "none" : "block";
}

async function loadMemberships() {
    const table = document.querySelector("#memberships table");
    if (!table) return;

    // Clear existing rows (except header)
    while (table.rows.length > 1) table.deleteRow(1);

    const memberships = await Database.getMemberships();
    
    memberships.forEach(member => {
        const row = table.insertRow();
        row.innerHTML = `
            <td>${member.id}</td>
            <td>${member.name}</td>
            <td>${member.membership_type}</td>
            <td>${member.status}</td>
            <td>
                <button class="action-btn edit-btn">Edit</button>
                <button class="action-btn delete-btn">Remove</button>
            </td>
        `;
    });
}

/* ================================
   INITIALIZATION
================================ */
document.addEventListener("DOMContentLoaded", async () => {
    initCharts();
    await updateOverview();
    await loadCustomers();
    await loadMemberships();
    await loadAdmins();
    // Orders loaded only when tab shown
});

async function showContent(tabId, element) {
    document.querySelectorAll(".tab-content").forEach(tab => tab.style.display = "none");
    document.getElementById(tabId).style.display = "block";
    document.querySelectorAll(".sidebar li").forEach(li => li.classList.remove("active"));
    element.classList.add("active");

    if (tabId === "orders") await loadOrders();
    if (tabId === "users") await loadCustomers();
    if (tabId === "memberships") await loadMemberships();
    if (tabId === "admin-mgt") await loadAdmins();
}/* ================================
   ADMIN MANAGEMENT
================================ */
async function loadAdmins() {
    const tbody = document.getElementById("adminsTableBody");
    if (!tbody) return;

    try {
        const response = await fetch("../api/admins.php");
        const admins = await response.json();
        
        tbody.innerHTML = "";
        admins.forEach(admin => {
            const row = tbody.insertRow();
            row.innerHTML = `
                <td>${admin.username} ${admin.username === 'admin' ? '(System)' : ''}</td>
                <td>${admin.role}</td>
                <td>${new Date(admin.created_at).toLocaleDateString()}</td>
                <td>
                    ${admin.username !== 'admin' ? `<button onclick="deleteAdmin(${admin.id})" style="background:#ef4444; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer;">Delete</button>` : '<em>Fixed</em>'}
                </td>
            `;
        });
    } catch (e) {
        console.error("Error loading admins:", e);
    }
}

async function createAdminAccount() {
    const user = document.getElementById("newAdminUser").value.trim();
    const pass = document.getElementById("newAdminPass").value.trim();

    if (!user || !pass) return alert("Username and Password are required!");

    try {
        const response = await fetch("../api/admins.php", {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: user, password: pass })
        });
        const result = await response.json();
        
        if (result.success) {
            alert("Admin account created!");
            document.getElementById("newAdminUser").value = "";
            document.getElementById("newAdminPass").value = "";
            loadAdmins();
        } else {
            alert("Error: " + result.message);
        }
    } catch (e) {
        alert("Failed to connect to server.");
    }
}

async function deleteAdmin(id) {
    if (!confirm("Remove this administrator?")) return;
    try {
        const response = await fetch(`../api/admins.php?id=${id}`, { method: 'DELETE' });
        const result = await response.json();
        if (result.success) loadAdmins();
    } catch (e) {
        alert("Delete failed.");
    }
}

/* ================================
   AUTO-RESTORE DATA (LOCALSTORAGE TO SQL)
================================ */
async function autoSyncLocalData() {
    const localOrders = JSON.parse(localStorage.getItem("pos_orders") || "[]");
    if (localOrders.length === 0) return;

    console.log(`Auto-restoring ${localOrders.length} orders to database...`);

    for (const order of localOrders) {
        try {
            await fetch("../api/orders.php", {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    customerName: order.customerName || order.customer_name || 'Guest',
                    total: order.total || '₱0.00',
                    items: order.items || '',
                    order_date: order.order_date
                })
            });
        } catch (e) {
            console.error("Auto-sync failed for an order:", e);
        }
    }

    localStorage.removeItem("pos_orders");
    loadOrders(); // Refresh table with restored data
}

// Perform auto-sync 2 seconds after dashboard loads
setTimeout(autoSyncLocalData, 2000);
