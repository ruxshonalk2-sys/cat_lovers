// ELEMENTS
const cartBtn = document.getElementById("cartBtn");
const wishlistBtn = document.getElementById("wishlistBtn");
const cartPanel = document.getElementById("cartPanel");
const wishlistPanel = document.getElementById("wishlistPanel");
const overlay = document.getElementById("overlay");

const cartItems = document.getElementById("cartItems");
const wishlistItems = document.getElementById("wishlistItems");

const cartCount = document.getElementById("cartCount");
const wishCount = document.getElementById("wishCount");
const totalPrice = document.getElementById("totalPrice");

const toast = document.getElementById("toast");
const toastMessage = document.getElementById("toastMessage");

const productModal = document.getElementById("productModal");


// LOCAL STORAGE
function loadData(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
        return [];
    }
}

let cart = loadData("furnishop-cart");
let wishlist = loadData("furnishop-wishlist");


// TOAST NOTIFICATION
let toastTimer;

function showToast(message) {
    toastMessage.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


// SAVE DATA
function saveData() {
    localStorage.setItem("furnishop-cart", JSON.stringify(cart));
    localStorage.setItem("furnishop-wishlist", JSON.stringify(wishlist));
}


// PRODUCT DATA
function getProduct(card) {
    return {
        name: card.dataset.name,
        price: Number(card.dataset.price),
        old: Number(card.dataset.old),
        category: card.dataset.category,
        image: card.querySelector(".product-image img").getAttribute("src")
    };
}


// ICONS
function refreshIcons() {
    if (window.lucide) {
        lucide.createIcons();
    }
}


// PANELS
function closePanels() {
    cartPanel.classList.remove("open");
    wishlistPanel.classList.remove("open");
    overlay.classList.remove("show");
}

function openPanel(panel) {
    closePanels();
    panel.classList.add("open");
    overlay.classList.add("show");
}

cartBtn.addEventListener("click", () => {
    renderCart();
    openPanel(cartPanel);
});

wishlistBtn.addEventListener("click", () => {
    renderWishlist();
    openPanel(wishlistPanel);
});

document.getElementById("closeCart").addEventListener("click", closePanels);
document.getElementById("closeWishlist").addEventListener("click", closePanels);
overlay.addEventListener("click", closePanels);


// CART
function addToCart(product) {
    const existing = cart.find(item => item.name === product.name);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    saveData();
    updateCart();
    showToast(product.name + " added to cart!");
}

function updateCart() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);

    cartCount.textContent = count;

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    totalPrice.textContent = "$" + total.toFixed(2);

    renderCart();
}

function renderCart() {
    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML = "<p class='empty-message' style='display:block'>Your cart is empty.</p>";
        totalPrice.textContent = "$0.00";
        return;
    }

    cart.forEach((item, index) => {
        const element = document.createElement("div");
        element.className = "cart-item";

        const image = document.createElement("img");
        image.src = item.image;
        image.alt = item.name;

        const info = document.createElement("div");
        info.className = "cart-item-info";

        const name = document.createElement("h4");
        name.textContent = item.name;

        const price = document.createElement("p");
        price.textContent = "$" + (item.price * item.quantity).toFixed(2);

        const quantity = document.createElement("div");
        quantity.className = "quantity";

        const minus = document.createElement("button");
        minus.type = "button";
        minus.dataset.action = "minus";
        minus.dataset.index = index;
        minus.innerHTML = '<i data-lucide="minus"></i>';

        const number = document.createElement("span");
        number.textContent = item.quantity;

        const plus = document.createElement("button");
        plus.type = "button";
        plus.dataset.action = "plus";
        plus.dataset.index = index;
        plus.innerHTML = '<i data-lucide="plus"></i>';

        quantity.append(minus, number, plus);
        info.append(name, price, quantity);

        const remove = document.createElement("button");
        remove.className = "remove-item";
        remove.type = "button";
        remove.dataset.action = "remove";
        remove.dataset.index = index;
        remove.setAttribute("aria-label", "Remove item");
        remove.innerHTML = '<i data-lucide="trash-2"></i>';

        element.append(image, info, remove);
        cartItems.appendChild(element);
    });

    refreshIcons();
}

cartItems.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const index = Number(button.dataset.index);
    const action = button.dataset.action;

    if (!cart[index]) return;

    if (action === "plus") {
        cart[index].quantity++;
    }

    if (action === "minus") {
        cart[index].quantity--;

        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
    }

    if (action === "remove") {
        cart.splice(index, 1);
        showToast("Product removed from cart.");
    }

    saveData();
    updateCart();
});

document.getElementById("clearCart").addEventListener("click", () => {
    if (cart.length === 0) {
        showToast("Your cart is already empty.");
        return;
    }

    cart = [];
    saveData();
    updateCart();
    showToast("Cart cleared!");
});


// WISHLIST
function updateWishlist() {
    wishCount.textContent = wishlist.length;

    document.querySelectorAll(".product-card").forEach(card => {
        const product = getProduct(card);
        const button = card.querySelector(".wish-btn");

        const exists = wishlist.some(item => item.name === product.name);

        button.classList.toggle("active", exists);
        button.setAttribute(
            "aria-label",
            exists ? "Remove from wishlist" : "Add to wishlist"
        );
    });

    renderWishlist();
}

function toggleWishlist(product) {
    const index = wishlist.findIndex(item => item.name === product.name);

    if (index >= 0) {
        wishlist.splice(index, 1);
        showToast("Removed from wishlist.");
    } else {
        wishlist.push(product);
        showToast("Added to wishlist!");
    }

    saveData();
    updateWishlist();
}

function renderWishlist() {
    wishlistItems.innerHTML = "";

    if (wishlist.length === 0) {
        wishlistItems.innerHTML = "<p class='empty-message' style='display:block'>Your wishlist is empty.</p>";
        return;
    }

    wishlist.forEach((item, index) => {
        const element = document.createElement("div");
        element.className = "wishlist-item";

        const image = document.createElement("img");
        image.src = item.image;
        image.alt = item.name;

        const info = document.createElement("div");

        const name = document.createElement("h4");
        name.textContent = item.name;

        const price = document.createElement("p");
        price.textContent = "$" + item.price;

        info.append(name, price);

        const remove = document.createElement("button");
        remove.type = "button";
        remove.dataset.index = index;
        remove.setAttribute("aria-label", "Remove from wishlist");
        remove.innerHTML = '<i data-lucide="trash-2"></i>';

        element.append(image, info, remove);
        wishlistItems.appendChild(element);
    });

    refreshIcons();
}

wishlistItems.addEventListener("click", event => {
    const button = event.target.closest("button[data-index]");

    if (!button) return;

    const index = Number(button.dataset.index);

    wishlist.splice(index, 1);
    saveData();
    updateWishlist();
    showToast("Removed from wishlist.");
});


// PRODUCT BUTTONS
document.getElementById("productGrid").addEventListener("click", event => {
    const card = event.target.closest(".product-card");

    if (!card) return;

    const product = getProduct(card);

    if (event.target.closest(".add-btn")) {
        addToCart(product);
    }

    if (event.target.closest(".wish-btn")) {
        toggleWishlist(product);
    }

    if (event.target.closest(".details-btn")) {
        openProductModal(product);
    }
});


// PRODUCT DETAILS MODAL
let selectedProduct = null;

function openProductModal(product) {
    selectedProduct = product;

    document.getElementById("detailImg").src = product.image;
    document.getElementById("detailImg").alt = product.name;
    document.getElementById("detailName").textContent = product.name;
    document.getElementById("detailCategory").textContent = product.category;
    document.getElementById("detailPrice").textContent = "$" + product.price;

    productModal.classList.add("show");
}

function closeModal() {
    productModal.classList.remove("show");
}

document.getElementById("closeModal").addEventListener("click", closeModal);

productModal.addEventListener("click", event => {
    if (event.target === productModal) {
        closeModal();
    }
});

document.getElementById("detailAdd").addEventListener("click", () => {
    if (!selectedProduct) return;

    addToCart(selectedProduct);
    closeModal();
});


// SEARCH AND FILTER
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortFilter = document.getElementById("sortFilter");
const productGrid = document.getElementById("productGrid");
const emptyMessage = document.getElementById("emptyMessage");

function filterProducts() {
    const search = searchInput.value.toLowerCase().trim();
    const category = categoryFilter.value;
    const sort = sortFilter.value;

    const cards = [...productGrid.querySelectorAll(".product-card")];

    let visibleCards = cards.filter(card => {
        const name = card.dataset.name.toLowerCase();
        const matchesName = name.includes(search);
        const matchesCategory =
            category === "all" || card.dataset.category === category;

        return matchesName && matchesCategory;
    });

    visibleCards.sort((a, b) => {
        const priceA = Number(a.dataset.price);
        const priceB = Number(b.dataset.price);

        if (sort === "low") return priceA - priceB;
        if (sort === "high") return priceB - priceA;

        if (sort === "name") {
            return a.dataset.name.localeCompare(b.dataset.name);
        }

        return 0;
    });

    cards.forEach(card => {
        card.style.display = "none";
    });

    visibleCards.forEach(card => {
        card.style.display = "";
        productGrid.appendChild(card);
    });

    emptyMessage.style.display =
        visibleCards.length === 0 ? "block" : "none";
}

searchInput.addEventListener("input", filterProducts);
categoryFilter.addEventListener("change", filterProducts);
sortFilter.addEventListener("change", filterProducts);


// DARK MODE
const themeBtn = document.getElementById("themeBtn");

function setTheme(theme) {
    const isDark = theme === "dark";

    document.body.classList.toggle("dark", isDark);

    themeBtn.innerHTML = isDark
        ? '<i data-lucide="sun"></i>'
        : '<i data-lucide="moon"></i>';

    localStorage.setItem("furnishop-theme", theme);
    refreshIcons();
}

const savedTheme = localStorage.getItem("furnishop-theme") || "light";
setTheme(savedTheme);

themeBtn.addEventListener("click", () => {
    const nextTheme = document.body.classList.contains("dark")
        ? "light"
        : "dark";

    setTheme(nextTheme);
});


// MOBILE MENU
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.querySelector(".nav-links");

menuBtn.addEventListener("click", () => {
    navLinks.classList.toggle("open");

    menuBtn.innerHTML = navLinks.classList.contains("open")
        ? '<i data-lucide="x"></i>'
        : '<i data-lucide="menu"></i>';

    refreshIcons();
});

navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuBtn.innerHTML = '<i data-lucide="menu"></i>';
        refreshIcons();
    });
});


// BACK TO TOP
const backTop = document.getElementById("backTop");

window.addEventListener("scroll", () => {
    backTop.classList.toggle("show", window.scrollY > 400);
});

backTop.addEventListener("click", () => {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});


// SUBSCRIBE
document.getElementById("subscribeForm").addEventListener("submit", event => {
    event.preventDefault();

    const email = document.getElementById("emailInput").value.trim();

    if (!email) return;

    showToast("Thank you for subscribing!");
    event.target.reset();
});


// ESC KEY
document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closePanels();
        closeModal();
        navLinks.classList.remove("open");
        menuBtn.innerHTML = '<i data-lucide="menu"></i>';
        refreshIcons();
    }
});


// SCROLL ANIMATION
const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.12
});

document.querySelectorAll(".reveal").forEach(element => {
    observer.observe(element);
});


// INITIALIZE
updateCart();
updateWishlist();
refreshIcons();