"use strict";

/* =====================================
   SMART FOOD RESCUE PLATFORM
   ===================================== */

const STORAGE = {
    foods: "sfr_foods",
    cart: "sfr_cart",
    orders: "sfr_orders",
    theme: "sfr_theme"
};

const GST_RATE = 0.05;
const DELIVERY_CHARGE = 30;


/* =====================================
   DEFAULT FOOD DATA
   ===================================== */

const defaultFoods = [

    {
        id: 1,
        name: "Cheese Pizza",
        category: "Pizza",
        shop: "Food Corner",
        originalPrice: 250,
        discount: 30,
        quantity: 10,
        preparationTime: "15 minutes",
        storageDetails: "Keep properly covered and follow safe storage conditions.",
        deliveryRadius: 5,
        image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700"
    },

    {
        id: 2,
        name: "Chicken Burger",
        category: "Burger",
        shop: "Burger House",
        originalPrice: 180,
        discount: 25,
        quantity: 8,
        preparationTime: "20 minutes",
        storageDetails: "Keep appropriately packed and temperature controlled.",
        deliveryRadius: 4,
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700"
    },

    {
        id: 3,
        name: "South Indian Meals",
        category: "Meals",
        shop: "Annapoorna",
        originalPrice: 150,
        discount: 20,
        quantity: 12,
        preparationTime: "10 minutes",
        storageDetails: "Consume within the safe holding period.",
        deliveryRadius: 6,
        image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=700"
    },

    {
        id: 4,
        name: "French Fries",
        category: "Snacks",
        shop: "Snack Spot",
        originalPrice: 100,
        discount: 20,
        quantity: 15,
        preparationTime: "10 minutes",
        storageDetails: "Store and handle hygienically.",
        deliveryRadius: 3,
        image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=700"
    },

    {
        id: 5,
        name: "Chocolate Cake",
        category: "Dessert",
        shop: "Sweet Treats",
        originalPrice: 300,
        discount: 35,
        quantity: 6,
        preparationTime: "Ready to serve",
        storageDetails: "Keep refrigerated when required.",
        deliveryRadius: 5,
        image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=700"
    },

    {
        id: 6,
        name: "Fresh Juice",
        category: "Drinks",
        shop: "Juice World",
        originalPrice: 90,
        discount: 15,
        quantity: 10,
        preparationTime: "5 minutes",
        storageDetails: "Keep chilled and consume promptly.",
        deliveryRadius: 3,
        image: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=700"
    }

];


function readStorage(key, fallback) {

    try {
        const value = JSON.parse(localStorage.getItem(key));

        return value === null ? fallback : value;

    } catch (error) {

        console.error("Storage read error:", error);

        return fallback;
    }
}


let foods = readStorage(STORAGE.foods, null);

if (!Array.isArray(foods)) {
    foods = [...defaultFoods];
}

let cart = readStorage(STORAGE.cart, []);
let orders = readStorage(STORAGE.orders, []);

if (!Array.isArray(cart)) cart = [];
if (!Array.isArray(orders)) orders = [];


function saveFoods() {
    localStorage.setItem(STORAGE.foods, JSON.stringify(foods));
}

function saveCart() {
    localStorage.setItem(STORAGE.cart, JSON.stringify(cart));
}

function saveOrders() {
    localStorage.setItem(STORAGE.orders, JSON.stringify(orders));
}


/* =====================================
   COMMON FUNCTIONS
   ===================================== */

function money(value) {
    return "₹" + Number(value || 0).toFixed(2);
}

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, function(character) {

        const map = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return map[character];
    });
}

function discountedPrice(food) {

    return Number(food.originalPrice) *
        (1 - Number(food.discount) / 100);
}

function findFood(id) {
    return foods.find(food => Number(food.id) === Number(id));
}


/* =====================================
   NOTIFICATIONS
   ===================================== */

let toastTimer;

function notify(message) {

    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2800);
}


/* =====================================
   THEME
   ===================================== */

function applyTheme(theme) {

    const night = theme === "night";

    document.body.classList.toggle("night-mode", night);

    document.getElementById("themeToggle").textContent =
        night ? "☀️ Day" : "🌙 Night";

    localStorage.setItem(STORAGE.theme, theme);
}

function toggleTheme() {

    const current = localStorage.getItem(STORAGE.theme) || "day";

    applyTheme(current === "day" ? "night" : "day");
}


/* =====================================
   PORTAL SWITCHING
   ===================================== */

function showPortal(portalName) {

    document.querySelectorAll(".portal").forEach(portal => {
        portal.classList.add("hidden");
    });

    const selected = document.getElementById(portalName);

    if (!selected) return;

    selected.classList.remove("hidden");

    if (portalName === "customer") {

        displayFoods();
        displayOrders();
        updateCartCount();

    }

    if (portalName === "owner") {

        displayOwnerFoods();
        displayOwnerOrders();
        updateOwnerStats();

    }

    if (portalName === "admin") {

        displayAdmin();
    }

    window.scrollTo({
        top: selected.offsetTop - 70,
        behavior: "smooth"
    });

    refreshReveal();
}


/* =====================================
   FOOD DISPLAY
   ===================================== */

function displayFoods() {

    const container = document.getElementById("foodContainer");

    if (!container) return;

    const search = document.getElementById("searchInput").value
        .trim().toLowerCase();

    const category = document.getElementById("categoryFilter").value;

    const sort = document.getElementById("sortFilter").value;

    let filtered = foods.filter(food => {

        const matchesSearch =
            food.name.toLowerCase().includes(search) ||
            food.shop.toLowerCase().includes(search);

        const matchesCategory =
            category === "all" || food.category === category;

        return matchesSearch && matchesCategory && Number(food.quantity) > 0;

    });

    if (sort === "low") {
        filtered.sort((a, b) => discountedPrice(a) - discountedPrice(b));
    }

    if (sort === "high") {
        filtered.sort((a, b) => discountedPrice(b) - discountedPrice(a));
    }

    if (filtered.length === 0) {

        container.innerHTML = "<p>No food items available.</p>";

        return;
    }

    container.innerHTML = filtered.map(food => {

        const price = discountedPrice(food);

        return `

        <article class="food-card reveal">

            <div class="food-image-wrap">

                <img
                    class="food-image"
                    src="${escapeHTML(food.image)}"
                    alt="${escapeHTML(food.name)}"
                    loading="lazy"
                >

                <span class="discount-badge">
                    ${Number(food.discount)}% OFF
                </span>

            </div>

            <div class="food-info">

                <h3>${escapeHTML(food.name)}</h3>

                <p class="food-shop">
                    🏪 ${escapeHTML(food.shop)}
                </p>

                <div class="price-row">

                    <span class="old-price">
                        ${money(food.originalPrice)}
                    </span>

                    <span class="new-price">
                        ${money(price)}
                    </span>

                </div>

                <p class="food-details">
                    🍽 ${escapeHTML(food.category)}
                </p>

                <p class="food-details">
                    📦 Available: ${Number(food.quantity)}
                </p>

                <p class="food-details">
                    ⏱ ${escapeHTML(food.preparationTime)}
                </p>

                <p class="food-details">
                    🚚 Delivery radius: ${Number(food.deliveryRadius)} KM
                </p>

                <button
                    class="primary-button full-button"
                    onclick="addToCart(${Number(food.id)})"
                >
                    Add to Cart
                </button>

            </div>

        </article>

        `;

    }).join("");

    refreshReveal();
}


/* =====================================
   CART FUNCTIONS
   ===================================== */

function addToCart(id) {

    const food = findFood(id);

    if (!food || Number(food.quantity) <= 0) {

        notify("Food is unavailable.");

        return;
    }

    const existing = cart.find(item => Number(item.id) === Number(id));

    if (existing) {

        if (existing.quantity >= Number(food.quantity)) {

            notify("Maximum available quantity reached.");

            return;
        }

        existing.quantity++;

    } else {

        cart.push({
            id: food.id,
            name: food.name,
            image: food.image,
            price: discountedPrice(food),
            quantity: 1
        });

    }

    saveCart();
    updateCartCount();

    notify("Added to cart successfully!");
}


function updateCartCount() {

    const count = cart.reduce((sum, item) => sum + Number(item.quantity), 0);

    document.getElementById("cartCount").textContent = count;
}


function showCart() {

    const section = document.getElementById("cartSection");

    document.getElementById("checkoutSection").classList.add("hidden");

    section.classList.remove("hidden");

    displayCart();

    section.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


function closeCart() {

    document.getElementById("cartSection").classList.add("hidden");
}


function displayCart() {

    const container = document.getElementById("cartItems");

    if (cart.length === 0) {

        container.innerHTML = "<p>Your cart is empty.</p>";

        document.getElementById("cartSubtotal").textContent = money(0);

        return;
    }

    let subtotal = 0;

    container.innerHTML = cart.map(item => {

        const itemTotal = Number(item.price) * Number(item.quantity);

        subtotal += itemTotal;

                return `

        <div class="cart-item">

            <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}">

            <div class="cart-item-info">

                <h3>${escapeHTML(item.name)}</h3>

                <p>${money(item.price)} each</p>

                <strong>${money(itemTotal)}</strong>

            </div>

            <div class="quantity-controls">

                <button onclick="changeCartQuantity(${Number(item.id)}, -1)">−</button>

                <span>${Number(item.quantity)}</span>

                <button onclick="changeCartQuantity(${Number(item.id)}, 1)">+</button>

            </div>

            <button class="remove-button" onclick="removeFromCart(${Number(item.id)})">
                ✕
            </button>

        </div>

        `;

    }).join("");

    document.getElementById("cartSubtotal").textContent = money(subtotal);
}


function changeCartQuantity(id, change) {

    const item = cart.find(product => Number(product.id) === Number(id));

    const food = findFood(id);

    if (!item || !food) return;

    const newQuantity = Number(item.quantity) + change;

    if (newQuantity <= 0) {

        removeFromCart(id);

        return;
    }

    if (newQuantity > Number(food.quantity)) {

        notify("Available quantity limit reached.");

        return;
    }

    item.quantity = newQuantity;

    saveCart();

    displayCart();

    updateCartCount();
}


function removeFromCart(id) {

    cart = cart.filter(item => Number(item.id) !== Number(id));

    saveCart();

    displayCart();

    updateCartCount();

    notify("Item removed from cart.");
}


/* =====================================
   CHECKOUT
   ===================================== */

function openCheckout() {

    if (cart.length === 0) {

        notify("Your cart is empty.");

        return;
    }

    document.getElementById("cartSection").classList.add("hidden");

    const section = document.getElementById("checkoutSection");

    section.classList.remove("hidden");

    calculateCheckout();

    section.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


function closeCheckout() {

    document.getElementById("checkoutSection").classList.add("hidden");
}


function calculateCheckout() {

    let subtotal = 0;
    let totalQuantity = 0;

    const container = document.getElementById("checkoutItems");

    container.innerHTML = cart.map(item => {

        const itemTotal = Number(item.price) * Number(item.quantity);

        subtotal += itemTotal;

        totalQuantity += Number(item.quantity);

        return `

        <div class="checkout-product">

            <span>
                ${escapeHTML(item.name)} × ${Number(item.quantity)}
            </span>

            <strong>${money(itemTotal)}</strong>

        </div>

        `;

    }).join("");

    const gst = subtotal * GST_RATE;

    const delivery =
        document.getElementById("deliveryOption").value === "delivery"
            ? DELIVERY_CHARGE
            : 0;

    const total = subtotal + gst + delivery;

    document.getElementById("totalProducts").textContent = cart.length;

    document.getElementById("totalQuantity").textContent = totalQuantity;

    document.getElementById("subtotal").textContent = money(subtotal);

    document.getElementById("gstAmount").textContent = money(gst);

    document.getElementById("deliveryCharge").textContent = money(delivery);

    document.getElementById("grandTotal").textContent = money(total);

    document.getElementById("estimatedTime").textContent =
        delivery > 0
            ? "Estimated delivery: 30–45 minutes"
            : "Pickup time: Confirm with the shop";

    return {
        subtotal,
        gst,
        delivery,
        total,
        totalQuantity
    };
}


/* =====================================
   PLACE ORDER
   ===================================== */

function placeOrder(event) {

    event.preventDefault();

    if (cart.length === 0) {

        notify("Your cart is empty.");

        return;
    }

    // Recheck stock before confirming.

    for (const item of cart) {

        const food = findFood(item.id);

        if (!food || Number(food.quantity) < Number(item.quantity)) {

            notify("Some food quantities are no longer available.");

            return;
        }
    }

    const customerName = document.getElementById("customerName").value.trim();

    const mobile = document.getElementById("mobile").value.trim();

    const door = document.getElementById("door").value.trim();

    const street = document.getElementById("street").value.trim();

    const area = document.getElementById("area").value.trim();

    const city = document.getElementById("city").value.trim();

    const pincode = document.getElementById("pincode").value.trim();

    const deliveryOption = document.getElementById("deliveryOption").value;

    const bill = calculateCheckout();

    const order = {

        orderID: "SFR" + Date.now(),

        customerName,
        mobile,

        address: [door, street, area, city, pincode].join(", "),

        deliveryOption,

        products: cart.map(item => ({ ...item })),

        totalProducts: cart.length,

        totalQuantity: bill.totalQuantity,

        subtotal: bill.subtotal,

        gst: bill.gst,

        deliveryCharge: bill.delivery,

        grandTotal: bill.total,

        estimatedTime:
            deliveryOption === "delivery"
                ? "30–45 Minutes"
                : "Confirm with shop",

        status: "Order Confirmed",

        orderDate: new Date().toLocaleString()

    };


    // Reduce available stock.

    cart.forEach(item => {

        const food = findFood(item.id);

        if (food) {
            food.quantity = Number(food.quantity) - Number(item.quantity);
        }

    });

    orders.push(order);

    cart = [];

    saveFoods();
    saveOrders();
    saveCart();

    updateCartCount();

    displayFoods();
    displayOrders();
    displayOwnerFoods();
    displayOwnerOrders();
    displayAdmin();

    document.getElementById("checkoutForm").reset();

    document.getElementById("checkoutSection").classList.add("hidden");

    document.getElementById("cartSection").classList.add("hidden");

    document.getElementById("confirmationOrderID").textContent =
        order.orderID;

    document.getElementById("confirmationAmount").textContent =
        money(order.grandTotal);

    document.getElementById("successPopup").classList.remove("hidden");

    notify("Your order has been placed!");

}


function closeSuccessPopup() {

    document.getElementById("successPopup").classList.add("hidden");

    showPortal("customer");
}


/* =====================================
   CUSTOMER ORDER HISTORY
   ===================================== */

function displayOrders() {

    const container = document.getElementById("orderContainer");

    if (!container) return;

    if (orders.length === 0) {

        container.innerHTML = "<p>No orders placed yet.</p>";

        return;
    }

    container.innerHTML = orders.slice().reverse().map(order => `

        <div class="order-card">

            <h3>Order ${escapeHTML(order.orderID)}</h3>

            <p>Products: ${Number(order.totalProducts)}</p>

            <p>Quantity: ${Number(order.totalQuantity)}</p>

            <p>Total: ${money(order.grandTotal)}</p>

            <p>Order Date: ${escapeHTML(order.orderDate)}</p>

            <p>Status: <span class="status">${escapeHTML(order.status)}</span></p>

        </div>

    `).join("");
}


/* =====================================
   SHOP OWNER - ADD FOOD
   ===================================== */

function addFood(event) {

    event.preventDefault();

    const name = document.getElementById("foodName").value.trim();

    const category = document.getElementById("foodCategory").value;

    const shop = document.getElementById("shopName").value.trim();

    const image = document.getElementById("foodImage").value.trim();

    const originalPrice = Number(document.getElementById("originalPrice").value);

    const discount = Number(document.getElementById("discount").value);

    const quantity = Number(document.getElementById("quantity").value);

    const preparationTime = document.getElementById("preparationTime").value.trim();

    const deliveryRadius = Number(document.getElementById("deliveryRadius").value);

    const storageDetails = document.getElementById("storageDetails").value.trim();


    if (!name || !shop || !preparationTime || !storageDetails) {

        notify("Please complete all required fields.");

        return;
    }

    if (
        originalPrice <= 0 ||
        quantity <= 0 ||
        discount < 0 ||
        discount > 90 ||
        deliveryRadius < 0
    ) {

        notify("Please enter valid food details.");

        return;
    }


    const newFood = {

        id: Date.now(),

        name,
        category,
        shop,

        originalPrice,
        discount,
        quantity,

        preparationTime,
        storageDetails,
        deliveryRadius,

        image: image ||
            "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=700"

    };

    foods.push(newFood);

    saveFoods();

    document.getElementById("foodForm").reset();

    displayOwnerFoods();
    displayFoods();
    displayAdmin();

    updateOwnerStats();

    notify("Food listing added successfully!");

}


function deleteFood(id) {

    foods = foods.filter(food => Number(food.id) !== Number(id));

    // Remove deleted food from cart.

    cart = cart.filter(item => Number(item.id) !== Number(id));

    saveFoods();
    saveCart();

    displayFoods();
    displayOwnerFoods();
    displayAdmin();

    updateCartCount();

    notify("Food listing deleted.");
}


/* =====================================
   OWNER LISTINGS
   ===================================== */

function displayOwnerFoods() {

    const container = document.getElementById("ownerFoodContainer");

    if (!container) return;

    if (foods.length === 0) {

        container.innerHTML = "<p>No food listings available.</p>";

        return;
    }

    container.innerHTML = foods.map(food => `

        <div class="owner-listing">

            <img src="${escapeHTML(food.image)}" alt="${escapeHTML(food.name)}">

            <h3>${escapeHTML(food.name)}</h3>

            <p>Shop: ${escapeHTML(food.shop)}</p>

            <p>Original Price: ${money(food.originalPrice)}</p>

            <p>Discount: ${Number(food.discount)}%</p>

            <p>Available Quantity: ${Number(food.quantity)}</p>

            <p>Preparation: ${escapeHTML(food.preparationTime)}</p>

            <p>Storage: ${escapeHTML(food.storageDetails)}</p>

            <p>Delivery Radius: ${Number(food.deliveryRadius)} KM</p>

            <button class="remove-button" onclick="deleteFood(${Number(food.id)})">
                Delete Listing
            </button>

        </div>

    `).join("");

    updateOwnerStats();
}


function updateOwnerStats() {

    document.getElementById("ownerListings").textContent = foods.length;

    document.getElementById("ownerOrders").textContent = orders.length;
}


/* =====================================
   OWNER ORDERS
   ===================================== */

function displayOwnerOrders() {

    const container = document.getElementById("ownerOrderContainer");

    if (!container) return;

    if (orders.length === 0) {

        container.innerHTML = "<p>No customer orders yet.</p>";

        return;
    }

    container.innerHTML = orders.slice().reverse().map(order => `

        <div class="order-card">

            <h3>${escapeHTML(order.orderID)}</h3>

            <p>Customer: ${escapeHTML(order.customerName)}</p>

            <p>Mobile: ${escapeHTML(order.mobile)}</p>

            <p>Address: ${escapeHTML(order.address)}</p>

            <p>Order Type: ${escapeHTML(order.deliveryOption)}</p>

            <p>Total: ${money(order.grandTotal)}</p>

            <h4>Ordered Products</h4>

            ${order.products.map(item => `

                <p>
                    ${escapeHTML(item.name)}
                    × ${Number(item.quantity)}
                </p>

            `).join("")}

            <p>Status: ${escapeHTML(order.status)}</p>

            <select
                class="status-select"
                onchange="updateOrderStatus('${escapeHTML(order.orderID)}', this.value)"
            >

                <option ${order.status === "Order Confirmed" ? "selected" : ""}>
                    Order Confirmed
                </option>

                <option ${order.status === "Preparing" ? "selected" : ""}>
                    Preparing
                </option>

                <option ${order.status === "Ready for Pickup" ? "selected" : ""}>
                    Ready for Pickup
                </option>

                <option ${order.status === "Out for Delivery" ? "selected" : ""}>
                    Out for Delivery
                </option>

                <option ${order.status === "Delivered" ? "selected" : ""}>
                    Delivered
                </option>

                <option ${order.status === "Cancelled" ? "selected" : ""}>
                    Cancelled
                </option>

            </select>

        </div>

    `).join("");

}


/* =====================================
   UPDATE ORDER STATUS
   ===================================== */

function updateOrderStatus(orderID, status) {

    const order = orders.find(item => item.orderID === orderID);

    if (!order) return;

    order.status = status;

    saveOrders();

    displayOrders();
    displayOwnerOrders();
    displayAdmin();

    notify("Order status updated.");
}


/* =====================================
   ADMIN DASHBOARD
   ===================================== */

function displayAdmin() {

    document.getElementById("totalUsers").textContent = "Demo";

    const shops = new Set(foods.map(food => food.shop));

    document.getElementById("totalShops").textContent = shops.size;

    document.getElementById("totalListings").textContent = foods.length;

    document.getElementById("totalOrders").textContent = orders.length;


    const foodContainer = document.getElementById("adminFoodContainer");

    foodContainer.innerHTML = foods.map(food => `

        <div class="admin-item">

            <h3>${escapeHTML(food.name)}</h3>

            <p>Shop: ${escapeHTML(food.shop)}</p>

            <p>Price: ${money(discountedPrice(food))}</p>

            <p>Quantity: ${Number(food.quantity)}</p>

        </div>

    `).join("");


    const orderContainer = document.getElementById("adminOrdersContainer");

    orderContainer.innerHTML = orders.length
        ? orders.map(order => `

            <div class="admin-item">

                <h3>${escapeHTML(order.orderID)}</h3>

                <p>Customer: ${escapeHTML(order.customerName)}</p>

                <p>Total: ${money(order.grandTotal)}</p>

                <p>Status: ${escapeHTML(order.status)}</p>

            </div>

        `).join("")
        : "<p>No orders available.</p>";


    document.getElementById("reportsContainer").innerHTML = `

        <p>Total Food Listings: ${foods.length}</p>

        <p>Total Orders: ${orders.length}</p>

        <p>Available Food Quantity:
            ${foods.reduce((sum, food) => sum + Number(food.quantity), 0)}
        </p>

        <p>Completed Orders:
            ${orders.filter(order => order.status === "Delivered").length}
        </p>

    `;


    document.getElementById("adminNotifications").innerHTML = `

        <p class="danger">
            ⚠ Demo mode: Verify shop owners and food safety before enabling real sales.
        </p>

        <p>🔔 Total orders: ${orders.length}</p>

    `;

}


/* =====================================
   SCROLL REVEAL ANIMATION
   ===================================== */

let revealObserver;

function refreshReveal() {

    const elements = document.querySelectorAll(".reveal:not(.visible)");

    if (!("IntersectionObserver" in window)) {

        elements.forEach(element => element.classList.add("visible"));

        return;
    }

    if (revealObserver) {
        revealObserver.disconnect();
    }

    revealObserver = new IntersectionObserver((entries, observer) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.classList.add("visible");

                observer.unobserve(entry.target);
            }

        });

    }, {
        threshold: 0.12
    });

    elements.forEach(element => revealObserver.observe(element));
}


/* =====================================
   SEARCH AND FILTER EVENTS
   ===================================== */

document.getElementById("searchInput").addEventListener("input", displayFoods);

document.getElementById("categoryFilter").addEventListener("change", displayFoods);

document.getElementById("sortFilter").addEventListener("change", displayFoods);

document.getElementById("deliveryOption").addEventListener("change", calculateCheckout);

document.getElementById("foodForm").addEventListener("submit", addFood);

document.getElementById("checkoutForm").addEventListener("submit", placeOrder);


/* =====================================
   INITIALIZE WEBSITE
   ===================================== */

document.addEventListener("DOMContentLoaded", function() {

    const savedTheme = localStorage.getItem(STORAGE.theme) || "day";

    applyTheme(savedTheme);

    saveFoods();
    saveCart();
    saveOrders();

    displayFoods();

    updateCartCount();

    displayOrders();

    displayOwnerFoods();

    displayOwnerOrders();

    displayAdmin();

    updateOwnerStats();

    showPortal("customer");

    refreshReveal();

});
/* ==========================================
   MYSQL DATABASE INTEGRATION
   Smart Food Rescue Platform
   Add this code at the END of script.js
   ========================================== */

const API_BASE = "";

// Send requests to the Express backend.
async function apiRequest(url, options = {}) {
    const response = await fetch(API_BASE + url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || "Server request failed.");
    }

    return data;
}


// Load foods and orders from MySQL.
async function refreshServerData() {
    try {
        const [serverFoods, serverOrders] = await Promise.all([
            apiRequest("/api/foods"),
            apiRequest("/api/orders")
        ]);

        foods = serverFoods;
        orders = serverOrders;

        displayFoods();
        displayOrders();
        displayOwnerFoods();
        displayOwnerOrders();
        displayAdmin();
        updateOwnerStats();
        updateCartCount();

    } catch (error) {
        console.error("Database loading error:", error);
        notify("Could not connect to the database.");
    }
}


// ADD FOOD TO MYSQL.
window.addFood = async function(event) {
    event.preventDefault();

    const newFood = {
        name: document.getElementById("foodName").value.trim(),
        category: document.getElementById("foodCategory").value,
        shop: document.getElementById("shopName").value.trim(),
        image: document.getElementById("foodImage").value.trim(),
        originalPrice: Number(
            document.getElementById("originalPrice").value
        ),
        discount: Number(
            document.getElementById("discount").value
        ),
        quantity: Number(
            document.getElementById("quantity").value
        ),
        preparationTime: document.getElementById("preparationTime").value.trim(),
        deliveryRadius: Number(
            document.getElementById("deliveryRadius").value
        ),
        storageDetails: document.getElementById("storageDetails").value.trim()
    };

    try {
        await apiRequest("/api/foods", {
            method: "POST",
            body: JSON.stringify(newFood)
        });

        document.getElementById("foodForm").reset();

        await refreshServerData();

        notify("Food listing saved to MySQL!");

    } catch (error) {
        console.error(error);
        notify(error.message);
    }
};


// DELETE FOOD FROM MYSQL.
window.deleteFood = async function(id) {
    try {
        await apiRequest("/api/foods/" + id, {
            method: "DELETE"
        });

        cart = cart.filter(
            item => Number(item.id) !== Number(id)
        );

        saveCart();

        await refreshServerData();

        notify("Food listing deleted.");

    } catch (error) {
        console.error(error);
        notify(error.message);
    }
};


// PLACE ORDER IN MYSQL.
window.placeOrder = async function(event) {
    event.preventDefault();

    if (cart.length === 0) {
        notify("Your cart is empty.");
        return;
    }

    const customerName =
        document.getElementById("customerName").value.trim();

    const mobile =
        document.getElementById("mobile").value.trim();

    const door =
        document.getElementById("door").value.trim();

    const street =
        document.getElementById("street").value.trim();

    const area =
        document.getElementById("area").value.trim();

    const city =
        document.getElementById("city").value.trim();

    const pincode =
        document.getElementById("pincode").value.trim();

    const deliveryOption =
        document.getElementById("deliveryOption").value;

    const address = [
        door, street, area, city, pincode
    ].join(", ");

    // Send only food IDs and quantities.
    // The server calculates the actual price and checks stock.
    const items = cart.map(item => ({
        id: Number(item.id),
        quantity: Number(item.quantity)
    }));

    try {
        const result = await apiRequest("/api/orders", {
            method: "POST",
            body: JSON.stringify({
                customerName,
                mobile,
                address,
                deliveryOption,
                items
            })
        });

        const order = result.order;

        cart = [];
        saveCart();

        await refreshServerData();

        document.getElementById("checkoutForm").reset();

        document.getElementById("checkoutSection")
            .classList.add("hidden");

        document.getElementById("cartSection")
            .classList.add("hidden");

        document.getElementById("confirmationOrderID")
            .textContent = order.orderID;

        document.getElementById("confirmationAmount")
            .textContent = money(order.grandTotal);

        document.getElementById("successPopup")
            .classList.remove("hidden");

        notify("Your order has been saved to MySQL!");

    } catch (error) {
        console.error(error);
        notify(error.message);
    }
};


// UPDATE ORDER STATUS IN MYSQL.
window.updateOrderStatus = async function(orderID, status) {
    try {
        await apiRequest(
            "/api/orders/" + encodeURIComponent(orderID) + "/status",
            {
                method: "PATCH",
                body: JSON.stringify({ status })
            }
        );

        await refreshServerData();

        notify("Order status updated successfully.");

    } catch (error) {
        console.error(error);
        notify(error.message);
    }
};


// LOAD DATABASE DATA WHEN WEBSITE OPENS.
document.addEventListener("DOMContentLoaded", async function() {
    await refreshServerData();
});
