/*====================== IDENTIFIER ==================*/
const quantity = document.getElementById("calcDisplay"); 
const SubmitOrderButton = document.getElementById("submitbtn"); 
const servicefee = document.getElementById("Fee");
const discountpercent = document.getElementById("discount"); 
const taxpercentage = document.getElementById("tax"); 
const overTotal = document.getElementById("overalltotal"); 
const ChangeSubtotal = document.getElementById("subtotal");
const orderTableBody = document.querySelector("#OrderItem tbody");
const logoutBtn = document.getElementById("logoutbtn");

// Global State Variable for Order
let orderType = "";      
let productType = "";    
let TypeOfProductType = ""; 
let ProductSize = "";    
let ProductColor = "";   

/* ===================== CHOICE FUNCTIONS ===================== */
window.selectProduct = function(type) {
    orderType = type;
    document.getElementById("productOptions").style.display = "block";
    document.querySelectorAll(".shirt-field").forEach(f => f.style.display = "none");
    document.querySelectorAll(".products button").forEach(b => b.classList.remove("active"));
    const btnId = type.replace(/\s+/g, '');
    const btn = document.getElementById(btnId);
    if (btn) btn.classList.add("active");

    const maps = {
        "Screen Print": "screenPrintingSize",
        "Corporate Item": "corporateitem",
        "Digital Printing": "digitalPrintingOptions",
        "Shirt": "ShirtsOptions",
        "FullSublimation": "FullSublimationOptions"
    };
    if (maps[type]) document.getElementById(maps[type]).style.display = "block";
}

window.selectScreenSize = function(size) {
    productType = size.toUpperCase(); // LOGO, A4, etc.
    document.getElementById("screenPrintingColor").style.display = "block";
    document.getElementById("screenPrintingSize").style.display = "none"; // Hide parent
}

window.selectScreenColor = function(color) {
    ProductColor = color.toUpperCase(); // 1 COLOR, etc.
    RetrievePrice();
}

window.selectCorporate = function(item) {
    productType = item.toUpperCase(); 
    const subs = {
        "MUGS": "mugOptions", "TOTE BAGS": "TotebagsOptions", "ECO BAGS": "EcobagsOptions",
        "LANYARD": "lanyardoptions", "UMBRELLA": "UmbrellaOptions", "TUMBLER": "tumblerBagOptionsOptions"
    };
    Object.values(subs).forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = "none";
    });
    if (subs[item]) {
        document.getElementById(subs[item]).style.display = "block";
        document.getElementById("corporateitem").style.display = "none"; // Hide parent menu
    }
    else RetrievePrice(); 
}

window.selectDigital = function(type) {
    if (type === 'Sublimation') {
        document.getElementById("SublimationOptions").style.display = "block";
        document.getElementById("digitalPrintingOptions").style.display = "none"; // Hide parent
        document.getElementById("DTFitem").style.display = "none";
    } else {
        productType = "SUBLIMATION";
        ProductSize = type.replace("(Sub)", "").trim().toUpperCase();
        if (ProductSize.includes("FACE MASK")) ProductSize = "FACEMASK";
        RetrievePrice();
    }
}

window.selectDTF = function(size) {
    if (size === 'DTF') {
        document.getElementById("DTFitem").style.display = "block";
        document.getElementById("digitalPrintingOptions").style.display = "none"; // Hide parent
        document.getElementById("SublimationOptions").style.display = "none";
    } else {
        productType = "DIRECTTOFILM";
        ProductSize = size.toUpperCase();
        RetrievePrice();
    }
}

window.selectShirt = function(type) {
    if (type === 'Plain Shirt') {
        document.getElementById("PlainShirtOptions").style.display = "block";
        document.getElementById("ColoredShirtOptions").style.display = "none";
        document.getElementById("ShirtsOptions").style.display = "none"; // Hide parent
    } else if (type === 'Colored Shirt') {
        document.getElementById("ColoredShirtOptions").style.display = "block";
        document.getElementById("PlainShirtOptions").style.display = "none";
        document.getElementById("ShirtsOptions").style.display = "none"; // Hide parent
    } else {
        productType = "ITEMS-SHIRT";
        ProductColor = type.toLowerCase().includes("white") ? "WHITE" : "COLORED";
        
        const cleanType = type.toLowerCase();
        if (cleanType.includes("round neck")) TypeOfProductType = "ROUNDNECKSHIRT";
        else if (cleanType.includes("vneck")) TypeOfProductType = "VNECKSHIRT";
        else if (cleanType.includes("longsleeve")) TypeOfProductType = "LONGSLEEVESHIRT";
        else if (cleanType.includes("gransler")) TypeOfProductType = "POLOSHIRTGRANSLER";
        else if (cleanType.includes("line")) TypeOfProductType = "POLOSHIRTLINE";
        else if (cleanType.includes("dri fit") || cleanType.includes("drifit r neck")) TypeOfProductType = "DRIFITRNECK";
        else if (cleanType.includes("drifit polo")) TypeOfProductType = "DRIFITPOLO";
        else if (cleanType.includes("activdri")) TypeOfProductType = "ACTIVDRI";
        
        RetrievePrice();
    }
}

window.selectOption = function(option) { TypeOfProductType = option.toUpperCase(); RetrievePrice(); }
window.selectLanyardType = function(type) { productType = "LANYARD"; ProductSize = type.split(" ")[0].toUpperCase(); RetrievePrice(); }
window.selectUmbrellaType = function(type) { productType = "UMBRELLA"; TypeOfProductType = type.replace(" UMBRELLA", "").toUpperCase(); RetrievePrice(); }

window.selectFullSub = function(type) {
    productType = "Full Sublimation";
    const cleanType = type.toLowerCase();
    if (cleanType.includes("sleeveless")) TypeOfProductType = "Sleeveless";
    else if (cleanType.includes("t-shirt") || cleanType.includes("tshirt")) TypeOfProductType = "TShirt";
    else if (cleanType.includes("long sleeve") || cleanType.includes("longsleeve")) TypeOfProductType = "LongSleeve";
    else if (cleanType.includes("polo zipper")) TypeOfProductType = "PoloShirtZipper";
    else if (cleanType.includes("polo button")) TypeOfProductType = "PoloShirtButton";
    else if (cleanType.includes("shorts")) TypeOfProductType = "Short";
    else if (cleanType.includes("hoodie plain")) TypeOfProductType = "HoodiePlain";
    else if (cleanType.includes("hoodie zipper")) TypeOfProductType = "HoodieZipper";
    else if (cleanType.includes("unix jacket") || cleanType.includes("unixjacket")) TypeOfProductType = "UnixJacket";
    RetrievePrice();
}

window.goBackTo = function(parentTableId, currentTableId) {
    document.getElementById(currentTableId).style.display = "none";
    document.getElementById(parentTableId).style.display = "block";
}

window.goBack = function() {
    const corporateSubMenus = ["mugOptions", "TotebagsOptions", "EcobagsOptions", "lanyardoptions", "UmbrellaOptions", "tumblerBagOptionsOptions"];
    const digitalSubMenus = ["DTFitem", "SublimationOptions"];
    const shirtSubMenus = ["PlainShirtOptions", "ColoredShirtOptions"];

    // Check if a corporate sub-menu is open
    for (let id of corporateSubMenus) {
        const el = document.getElementById(id);
        if (el && el.style.display === "block") {
            el.style.display = "none";
            document.getElementById("corporateitem").style.display = "block";
            return;
        }
    }

    // Check if a digital sub-menu is open
    for (let id of digitalSubMenus) {
        const el = document.getElementById(id);
        if (el && el.style.display === "block") {
            el.style.display = "none";
            document.getElementById("digitalPrintingOptions").style.display = "block";
            return;
        }
    }

    // Check if a shirt sub-menu is open
    for (let id of shirtSubMenus) {
        const el = document.getElementById(id);
        if (el && el.style.display === "block") {
            el.style.display = "none";
            document.getElementById("ShirtsOptions").style.display = "block";
            return;
        }
    }

    // Check if Screen Printing color is open
    const spColor = document.getElementById("screenPrintingColor");
    if (spColor && spColor.style.display === "block") {
        spColor.style.display = "none";
        document.getElementById("screenPrintingSize").style.display = "block";
        return;
    }

    // If a main category menu is open, go back to main products
    const mainCategories = ["screenPrintingSize", "corporateitem", "digitalPrintingOptions", "ShirtsOptions", "FullSublimationOptions"];
    for (let id of mainCategories) {
        const el = document.getElementById(id);
        if (el && el.style.display === "block") {
            el.style.display = "none";
            document.getElementById("productOptions").style.display = "none";
            orderType = "";
            document.querySelectorAll(".products button").forEach(b => b.classList.remove("active"));
            return;
        }
    }
}

/* ===================== PRICING LOGIC ===================== */
async function RetrievePrice() {
    try {
        const response = await fetch("Product.json");
        const data = await response.json();
        let qty = parseInt(quantity.value) || 0;

        // Enforce 12pcs Minimum across all items
        if (qty < 12) {
            alert("Minimum Order Quantity (MOQ) for all items is 12 pieces. Please update your quantity.");
            return;
        }

        let price = 0;
        let finalName = "";

        // Standardize searching
        const pType = productType.toUpperCase();
        const subType = TypeOfProductType.toUpperCase();
        const pSize = ProductSize.toUpperCase();
        const pColor = ProductColor.toUpperCase();

        if (orderType === "Screen Print") {
            const list = data.find(o => o.ScreenPrinting)?.ScreenPrinting || [];
            const match = list.find(p => p.name.toUpperCase() === pType && p.color.toUpperCase() === pColor && qty >= p.min && qty <= p.max) || (qty >= 12 && list.find(p => p.name.toUpperCase() === pType && p.color.toUpperCase() === pColor));
            if (match) { price = match.price; finalName = `SP ${match.name} (${match.color})`; }
        } 
        else if (orderType === "Corporate Item") {
            const list = data.find(o => o.CorporateItems)?.CorporateItems || [];
            const match = list.find(p => p.name.toUpperCase() === pType && (!p.type || p.type.toUpperCase() === subType) && qty >= p.min && qty <= p.max) || (qty >= 12 && list.find(p => p.name.toUpperCase() === pType && (!p.type || p.type.toUpperCase() === subType)));
            if (match) { price = match.price; finalName = `${match.name} ${match.type || ''}`; }
        } 
        else if (orderType === "Digital Printing") {
            const list = data.find(o => o.DigitalPrinting)?.DigitalPrinting || [];
            const match = list.find(p => p.name.toUpperCase() === pType && p.size.toUpperCase() === pSize && qty >= p.min && qty <= p.max) || (qty >= 12 && list.find(p => p.name.toUpperCase() === pType && p.size.toUpperCase() === pSize));
            if (match) { price = match.price; finalName = `Digital ${match.name} ${match.size}`; }
        } 
        else if (orderType === "Shirt") {
            const list = data.find(o => o.Shirt)?.Shirt || [];
            const match = list.find(p => p.color.toUpperCase() === pColor && p.type.toUpperCase() === subType && qty >= p.min && qty <= p.max) || (qty >= 12 && list.find(p => p.color.toUpperCase() === pColor && p.type.toUpperCase() === subType));
            if (match) { price = match.price; finalName = `${match.color} ${match.type}`; }
        }
        else if (orderType === "FullSublimation") {
            const list = data.find(o => o.FullSublimation)?.FullSublimation || [];
            const match = list.find(p => p.type.toUpperCase() === subType && qty >= p.min && qty <= p.max) || (qty >= 12 && list.find(p => p.type.toUpperCase() === subType));
            if (match) { price = match.price; finalName = `Full Sub ${match.type}`; }
        }

        if (price > 0) {
            addToCart(finalName, qty, price);
        } else {
            // Check if it's a minimum issue
            alert(`Minimum order quantity for this item might be higher than ${qty}. Please check the price list.`);
        }
    } catch (e) {
        console.error("Pricing Error:", e);
    }
}

function addToCart(name, qty, price) {
    const total = price * qty;
    const row = orderTableBody.insertRow();
    row.innerHTML = `<td>${name}</td><td>${qty}</td><td>₱${price.toFixed(2)}</td><td>₱${total.toFixed(2)}</td><td onclick="this.parentElement.remove(); updateTotals();" style="cursor:pointer">🗑️</td>`;
    updateTotals();
}

function updateTotals() {
    let sub = 0;
    Array.from(orderTableBody.rows).forEach(r => sub += parseFloat(r.cells[3].innerText.replace("₱", "").replace(/,/g, "")) || 0);
    ChangeSubtotal.value = "₱" + sub.toLocaleString(undefined, {minimumFractionDigits:2});
    servicefee.value = "₱" + (sub * 0.10).toLocaleString(undefined, {minimumFractionDigits:2});
    taxpercentage.value = "₱" + (sub * 0.03).toLocaleString(undefined, {minimumFractionDigits:2});
    overTotal.value = "₱" + (sub * 1.13).toLocaleString(undefined, {minimumFractionDigits:2});
}

// Session/Logout stub
let currentCustomer = { name: "Guest" };
try { const s = localStorage.getItem("loggedInMember"); if (s) currentCustomer = JSON.parse(s); } catch (e) {}

if (SubmitOrderButton) SubmitOrderButton.onclick = async () => {
    if (!orderTableBody.rows.length) return alert("Select items first!");
    
    // Gather all items from the table
    let itemsText = "";
    Array.from(orderTableBody.rows).forEach(row => {
        itemsText += `${row.cells[0].innerText} (x${row.cells[1].innerText}) - ${row.cells[3].innerText}\n`;
    });

    const orderData = {
        customerName: currentCustomer.name,
        email: currentCustomer.email || '',
        contact: currentCustomer.contact || '',
        subtotal: ChangeSubtotal.value,
        serviceFee: servicefee.value,
        tax: taxpercentage.value,
        total: overTotal.value,
        items: itemsText
    };

    try {
        const response = await fetch("../api/orders.php", {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });
        
        if (!response.ok) throw new Error("HTTP error " + response.status);
        
        const result = await response.json();
        
        if (result.status === "success") {
            // Hide all POS sections for a clean modal view
            const sections = [".totals-display", ".products", ".action-buttons", "main", ".back", "#productOptions"];
            sections.forEach(s => {
                const el = document.querySelector(s);
                if (el) el.style.visibility = "hidden";
            });
            document.getElementById("thanksModal").style.display = "flex";
        } else {
            console.error("API Error:", result.message);
            alert("Order failed: " + result.message);
        }
    } catch (e) {
        console.error("Connection Failure:", e);
        alert("Server connection failed. Your order has been saved LOCALLY for now. Please Sync when server is back.");
        
        // Local Fallback
        const local = JSON.parse(localStorage.getItem("pos_orders") || "[]");
        local.push({...orderData, order_date: new Date().toLocaleString()});
        localStorage.setItem("pos_orders", JSON.stringify(local));

        // Still show thanks modal
        document.getElementById("thanksModal").style.display = "flex";
    }
}

// Clear cart and restore UI when clicking OK
const closeThanksBtn = document.getElementById("closeThanksBtn");
if (closeThanksBtn) {
    closeThanksBtn.onclick = () => {
        document.getElementById("thanksModal").style.display = "none";
        
        // Restore POS sections
        const sections = [".totals-display", ".products", ".action-buttons", "main", ".back", "#productOptions"];
        sections.forEach(s => {
            const el = document.querySelector(s);
            if (el) el.style.visibility = "visible";
        });

        orderTableBody.innerHTML = ""; 
        updateTotals();
        quantity.value = "0"; 
    };
}

window.appendCalc = v => quantity.value = quantity.value === "0" ? v : quantity.value + v;
window.clearCalc = () => quantity.value = "0";
window.removeOne = () => quantity.value = quantity.value.length > 1 ? quantity.value.slice(0, -1) : "0";
if (logoutBtn) logoutBtn.onclick = () => window.location.href = "../choices/login.html";