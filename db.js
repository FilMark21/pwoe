const Database = {
    // STORAGE KEYS
    KEYS: {
        CUSTOMERS: "pos_customers",
        ORDERS: "pos_orders",
        MEMBERSHIPS: "pos_memberships",
        LAST_GUEST_ID: "lastGuestId",
        LAST_MEMBER_ID: "lastMemberId"
    },

    // HELPER: GET DATA
    _get(key) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : [];
    },

    // HELPER: SAVE DATA
    _save(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    },

    // CUSTOMER METHODS
    async addCustomer(customer) {
        const customers = this._get(this.KEYS.CUSTOMERS);
        const newId = customers.length > 0 ? Math.max(...customers.map(c => c.id)) + 1 : 1;
        
        const customerWithId = { 
            id: newId, 
            ...customer,
            created_at: new Date().toISOString() 
        };
        
        customers.push(customerWithId);
        this._save(this.KEYS.CUSTOMERS, customers);
        
        localStorage.setItem(this.KEYS.LAST_GUEST_ID, newId);
        return { status: "success", id: newId };
    },

    async getCustomers() {
        return this._get(this.KEYS.CUSTOMERS);
    },

    async updateCustomer(id, updatedData) {
        let customers = this._get(this.KEYS.CUSTOMERS);
        customers = customers.map(c => c.id == id ? { ...c, ...updatedData } : c);
        this._save(this.KEYS.CUSTOMERS, customers);
        return { status: "success" };
    },

    async deleteCustomer(id) {
        let customers = this._get(this.KEYS.CUSTOMERS);
        customers = customers.filter(c => c.id != id);
        this._save(this.KEYS.CUSTOMERS, customers);
        return { status: "success" };
    },

    // ORDER METHODS
    async saveOrder(order) {
        const orders = this._get(this.KEYS.ORDERS);
        const newId = orders.length > 0 ? Math.max(...orders.map(o => o.order_id || 0)) + 1 : 1;
        
        const orderWithId = {
            order_id: newId,
            ...order,
            order_date: new Date().toLocaleString()
        };
        
        orders.push(orderWithId);
        this._save(this.KEYS.ORDERS, orders);
        return { status: "success", orderId: newId };
    },

    async getOrders() {
        try {
            const response = await fetch("../api/orders.php");
            const data = await response.json();
            if (Array.isArray(data)) return data;
            return [];
        } catch (e) {
            console.warn("API Fetch failed, falling back to local storage:", e);
            return this._get(this.KEYS.ORDERS);
        }
    },

    async getTotalSales() {
        const orders = await this.getOrders();
        return orders.reduce((sum, order) => {
            const total = parseFloat(String(order.total).replace(/[^\d.]/g, "")) || 0;
            return sum + total;
        }, 0);
    },

    // MEMBERSHIP METHODS
    generateMemberId() {
        let lastId = parseInt(localStorage.getItem(this.KEYS.LAST_MEMBER_ID)) || 2000;
        lastId += 1;
        localStorage.setItem(this.KEYS.LAST_MEMBER_ID, lastId);
        return `23-${lastId}`;
    },

    async addMembership(member) {
        const members = this._get(this.KEYS.MEMBERSHIPS);
        members.push({
            ...member,
            membership_type: member.membership,
            created_at: new Date().toISOString()
        });
        this._save(this.KEYS.MEMBERSHIPS, members);
        return { status: "success" };
    },

    async getMemberships() {
        return this._get(this.KEYS.MEMBERSHIPS);
    },

    async getMemberById(id) {
        const members = this._get(this.KEYS.MEMBERSHIPS);
        return members.find(m => m.id == id) || null;
    },

    // SESSION METHODS
    getCurrentUser() {
        const loggedIn = JSON.parse(localStorage.getItem("loggedInMember"));
        if (loggedIn) return loggedIn;

        const lastId = localStorage.getItem(this.KEYS.LAST_GUEST_ID);
        const customers = this._get(this.KEYS.CUSTOMERS);
        const lastGuest = customers.find(c => c.id == lastId);
        
        return lastGuest || { name: "Guest", email: "N/A", contact: "N/A" };
    }
};

window.Database = Database;
