const DATA_URL = 'https://raw.githubusercontent.com/lomsadze123/audiophile-ecommerce-website/refs/heads/master/public/data.json';

let cart = JSON.parse(localStorage.getItem('cart')) || [];
let productsData = [];

const cartCountEl = document.getElementById('cart-count');

async function init() {
    initCartUI();
    initMobileMenuUI();
    try {
        const response = await fetch(DATA_URL);
        productsData = await response.json();
        
        if (window.location.pathname.includes('category.html')) {
            renderCategoryPage();
        } else if (window.location.pathname.includes('product.html')) {
            renderProductPage();
        }
    } catch (error) {
        console.error("Error fetching data:", error);
    }
}

function addToCart(product) {
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    saveCart();
    renderCartPopup();
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartQuantity(id, change) {
    const item = cart.find(item => item.id === id);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            cart = cart.filter(i => i.id !== id);
        }
        saveCart();
        renderCartPopup();
    }
}

function removeAllCart() {
    cart = [];
    saveCart();
    renderCartPopup();
}

function toggleCart(e) {
    if (e) e.preventDefault();
    const overlay = document.getElementById('cart-overlay');
    if (overlay) {
        overlay.classList.toggle('hidden');
    }
}

function initCartUI() {
    const overlayHtml = `
        <div id="cart-overlay" class="cart-overlay hidden">
            <div class="cart-popup">
                <div class="cart-header">
                    <h3 id="cart-title">Cart (0)</h3>
                    <button id="cart-remove-all" class="btn-text">Remove all</button>
                </div>
                <div id="cart-items" class="cart-items">
                    <!-- Items go here -->
                </div>
                <div class="cart-footer">
                    <div class="cart-total">
                        <span>Total</span>
                        <h3 id="cart-total-price">$0</h3>
                    </div>
                    <a href="checkout.html" class="btn btn-primary btn-full">Checkout</a>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', overlayHtml);
    
    const cartIcon = document.querySelector('.cart-btn');
    if (cartIcon) {
        cartIcon.addEventListener('click', toggleCart);
    }
    
    document.getElementById('cart-remove-all').addEventListener('click', removeAllCart);
    
    document.getElementById('cart-overlay').addEventListener('click', (e) => {
        if (e.target.id === 'cart-overlay') {
            toggleCart();
        }
    });

    renderCartPopup();
}

function renderCartPopup() {
    const itemsContainer = document.getElementById('cart-items');
    const titleEl = document.getElementById('cart-title');
    const totalEl = document.getElementById('cart-total-price');
    
    if (!itemsContainer) return;

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    titleEl.textContent = `Cart (${totalItems})`;
    totalEl.textContent = `$${totalPrice.toLocaleString()}`;
    
    if (cart.length === 0) {
        itemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
        return;
    }
    
    itemsContainer.innerHTML = cart.map(item => {
        const shortName = item.name.replace(' Headphones', '').replace(' Speaker', '').replace(' Wireless Earphones', '');
        return `
            <div class="cart-item">
                <img src="${getProductImagePath(item.name)}" alt="${item.name}" onerror="this.src='img/hero headphone.png'">
                <div class="cart-item-info">
                    <h4>${shortName}</h4>
                    <p>$${item.price.toLocaleString()}</p>
                </div>
                <div class="cart-item-qty">
                    <button onclick="updateCartQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateCartQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
        `;
    }).join('');
}

function toggleMobileMenu(e) {
    if (e) e.preventDefault();
    const overlay = document.getElementById('mobile-menu-overlay');
    if (overlay) {
        overlay.classList.toggle('hidden');
    }
}

function initMobileMenuUI() {
    const mobileMenuHtml = `
        <div id="mobile-menu-overlay" class="mobile-menu-overlay hidden">
            <div class="mobile-menu-content">
                <section class="categories container">
                    <div class="category-item">
                        <img src="img/headphones.png" alt="Headphones" class="category-img">
                        <h3>Headphones</h3>
                        <a href="category.html?category=headphones" class="btn btn-link">Shop <i class="fa-solid fa-chevron-right"></i></a>
                    </div>
                    <div class="category-item">
                        <img src="img/speakers.png" alt="Speakers" class="category-img">
                        <h3>Speakers</h3>
                        <a href="category.html?category=speakers" class="btn btn-link">Shop <i class="fa-solid fa-chevron-right"></i></a>
                    </div>
                    <div class="category-item">
                        <img src="img/earphones.png" alt="Earphones" class="category-img">
                        <h3>Earphones</h3>
                        <a href="category.html?category=earphones" class="btn btn-link">Shop <i class="fa-solid fa-chevron-right"></i></a>
                    </div>
                </section>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', mobileMenuHtml);
    
    const hamburgerBtn = document.querySelector('.hamburger-menu');
    if (hamburgerBtn) {
        hamburgerBtn.addEventListener('click', toggleMobileMenu);
    }
    
    document.getElementById('mobile-menu-overlay').addEventListener('click', (e) => {
        if (e.target.id === 'mobile-menu-overlay') {
            toggleMobileMenu();
        }
    });
}

function getProductImagePath(name) {
    if (name.includes('ZX9')) return 'img/zx9.png';
    if (name.includes('ZX7')) return 'img/ZX7SPEAKER.png';
    if (name.includes('YX1')) return 'img/YX1 WIRELESS EARPHONES.png';
    if (name.includes('XX59')) return 'img/headphones/XX59Headphones.png';
    if (name.includes('Mark I') && !name.includes('Mark II')) return 'img/headphones/XX99 Mark I Headphones.png';
    if (name.includes('Mark II')) return 'img/headphones/XX99 Mark II Headphones.png';
    return `img/${name}.png`;
}

function renderCategoryPage() {
    const params = new URLSearchParams(window.location.search);
    const category = params.get('category');
    
    document.getElementById('category-title').textContent = category;
    
    const categoryProducts = productsData.filter(p => p.category === category);
    const productListEl = document.getElementById('product-list');
    
    if (categoryProducts.length === 0) {
        productListEl.innerHTML = '<p>No products found in this category.</p>';
        return;
    }
    
    productListEl.innerHTML = categoryProducts.reverse().map((product, index) => {
        const isReversed = index % 2 !== 0 ? 'row-reverse' : '';
        const isNew = product.new ? '<p class="overline">New Product</p>' : '';
        
        const imagePath = getProductImagePath(product.name);

        return `
        <div class="category-product-row ${isReversed}">
            <div class="product-image">
                <img src="${imagePath}" alt="${product.name}" onerror="this.src='img/hero headphone.png'">
            </div>
            <div class="product-content">
                ${isNew}
                <h2>${product.name}</h2>
                <p>${product.description}</p>
                <a href="product.html?slug=${product.slug}" class="btn btn-primary">See Product</a>
            </div>
        </div>
        `;
    }).join('');
}

function renderProductPage() {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('slug');
    
    const product = productsData.find(p => p.slug === slug);
    const productDetailsEl = document.getElementById('product-details');
    
    if (!product) {
        productDetailsEl.innerHTML = '<p>Product not found.</p>';
        return;
    }
    
    const isNew = product.new ? '<p class="overline">New Product</p>' : '';
    const imagePath = getProductImagePath(product.name);

    const includesList = product.includes.map(inc => `
        <li><span class="qty">${inc.quantity}x</span> ${inc.item}</li>
    `).join('');

    productDetailsEl.innerHTML = `
        <div class="product-detail-hero">
            <div class="product-image">
                <img src="${imagePath}" alt="${product.name}" onerror="this.src='img/hero headphone.png'">
            </div>
            <div class="product-content">
                ${isNew}
                <h1>${product.name}</h1>
                <p class="desc">${product.description}</p>
                <p class="price">$${product.price.toLocaleString()}</p>
                <div class="add-cart-row">
                    <button id="add-to-cart-btn" class="btn btn-primary">Add to Cart</button>
                </div>
            </div>
        </div>
        <div class="product-detail-bottom">
            <div class="features">
                <h2>Features</h2>
                <p>${product.features.replace(/\n/g, '<br><br>')}</p>
            </div>
            <div class="in-the-box">
                <h2>In the Box</h2>
                <ul>
                    ${includesList}
                </ul>
            </div>
        </div>
        <div class="product-gallery">
            <img src="img/XX99 Mark II Headphones/Group 11.png" alt="Product Gallery">
        </div>
        
        <div class="you-may-also-like">
            <h2>You May Also Like</h2>
            <div class="others-grid">
                ${product.others.map(other => `
                    <div class="other-item">
                        <div class="other-img">
                            <img src="${getProductImagePath(other.name)}" alt="${other.name}" onerror="this.src='img/hero headphone.png'">
                        </div>
                        <h3>${other.name}</h3>
                        <a href="product.html?slug=${other.slug}" class="btn btn-primary">See Product</a>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    
    document.getElementById('add-to-cart-btn').addEventListener('click', () => {
        addToCart(product);
        alert('Added to cart!');
    });
}

document.addEventListener('DOMContentLoaded', init);

const goBackBtn = document.getElementById('go-back');
if (goBackBtn) {
    goBackBtn.addEventListener('click', (e) => {
        e.preventDefault();
        window.history.back();
    });
}
