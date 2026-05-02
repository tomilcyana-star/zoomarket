// script.js — полная логика каталога, корзины, авторизации и личного кабинета

// Данные товаров
const productsData = [
    { id: 1, name: "Черные ночи Контроль веса", brand: "Черные ночи", desc: "Способствует снижению веса", weight: "1.5 кг", price: 81.90, oldPrice: 90.09, inStock: true, popular: 95, imageIcon: "🍗" },
    { id: 2, name: "Черные ночи Контроль веса", brand: "Черные ночи", desc: "Для снижения веса, большая упаковка", weight: "3 кг", price: 145.90, oldPrice: 160.49, inStock: true, popular: 90, imageIcon: "🍖" },
    { id: 3, name: "Черные ночи С ягненком", brand: "Черные ночи", desc: "Беззерновой, ягненок+черника", weight: "1.5 кг", price: 81.52, oldPrice: null, inStock: false, popular: 70, imageIcon: "🐑" },
    { id: 4, name: "Черные ночи Для стареющих 15+", brand: "Черные ночи", desc: "Поддержка пожилых кошек", weight: "400 г", price: 17.21, oldPrice: null, inStock: true, popular: 82, imageIcon: "🧓🐱" },
    { id: 5, name: "Черные ночи Привередливые кошки", brand: "Черные ночи", desc: "Для изысканных вкусов", weight: "400 г", price: 15.64, oldPrice: null, inStock: true, popular: 78, imageIcon: "🐟" },
    { id: 6, name: "Черные ночи Для крупных кошек", brand: "Черные ночи", desc: "Укрепление суставов", weight: "400 г", price: 10.17, oldPrice: 13.09, discount: true, inStock: true, popular: 88, imageIcon: "🐆" },
    { id: 7, name: "Черные ночи Диета+камни", brand: "Черные ночи", desc: "Растворение струвитов", weight: "400 г", price: 27.11, oldPrice: 37.29, inStock: true, popular: 75, imageIcon: "💊" },
    { id: 8, name: "Черные ночи Кишечная поддержка", brand: "Черные ночи", desc: "Чувствительное пищеварение", weight: "400 г", price: 33.90, oldPrice: 37.29, inStock: true, popular: 68, imageIcon: "🌿" },
    { id: 9, name: "Черные ночи Печеночная недостат.", brand: "Черные ночи", desc: "Ветеринарная диета", weight: "2 кг", price: 90.44, oldPrice: 124.74, inStock: true, popular: 72, imageIcon: "🏥" },
    { id: 10, name: "Монопротеин индейка", brand: "Черные ночи", desc: "Гипоаллергенный", weight: "400 г", price: 28.30, oldPrice: 31.35, inStock: true, popular: 84, imageIcon: "🦃" },
    { id: 11, name: "Черные ночи Для котят с курицей", brand: "Черные ночи", desc: "Рост и энергия", weight: "600 г", price: 11.40, oldPrice: 12.65, inStock: true, popular: 96, imageIcon: "🐣" },
    { id: 12, name: "Холистик с тунцом", brand: "Премиум Холистик", desc: "85% тунца, без зерна", weight: "400 г", price: 13.03, oldPrice: 24.31, inStock: true, popular: 98, imageIcon: "🐟" }
];

let cart = [];
let currentProducts = [...productsData];
let currentUser = null;
let users = JSON.parse(localStorage.getItem('users')) || [];
let orders = JSON.parse(localStorage.getItem('orders')) || [];

// Загрузка сохраненного пользователя
function loadUserFromLocal() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateUserUI();
    }
}

// Сохранение пользователя
function saveUserToLocal() {
    if (currentUser) {
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
    } else {
        localStorage.removeItem('currentUser');
    }
}

// Обновление UI при авторизации
function updateUserUI() {
    const userNameSpan = document.getElementById('userNameDisplay');
    if (userNameSpan) {
        if (currentUser) {
            userNameSpan.textContent = currentUser.name;
        } else {
            userNameSpan.textContent = '';
        }
    }
}

// Рендер товаров
function renderProducts(products) {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;
    if (products.length === 0) {
        grid.innerHTML = '<div class="loading">😿 Ничего не найдено. Попробуйте другой запрос.</div>';
        return;
    }
    grid.innerHTML = products.map(product => {
        const discountPercent = product.oldPrice ? Math.round(((product.oldPrice - product.price)/product.oldPrice)*100) : 0;
        const stockBadge = !product.inStock ? '<div class="out-of-stock">Нет в наличии</div>' : 
            `<button class="btn-cart" data-id="${product.id}"><i class="fas fa-cart-plus"></i> В корзину</button>`;
        const oldPriceHtml = product.oldPrice ? `<span class="old-price">${product.oldPrice.toFixed(2)} руб.</span>` : '';
        const discountTag = discountPercent > 0 ? `<span class="discount-badge">-${discountPercent}%</span>` : '';
        return `
            <div class="product-card" data-id="${product.id}">
                <div class="product-img">${product.imageIcon || '🍲'}</div>
                <div class="product-info">
                    <div class="product-brand">${product.brand}</div>
                    <div class="product-title">${product.name}</div>
                    <div class="product-desc">${product.desc}</div>
                    <div class="weight-option">
                        <span>📦 ${product.weight}</span>
                        ${discountTag}
                    </div>
                    <div class="price">${product.price.toFixed(2)} руб. ${oldPriceHtml}</div>
                    <div class="product-actions">
                        ${stockBadge}
                    </div>
                </div>
            </div>
        `;
    }).join('');

    document.querySelectorAll('.btn-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(btn.getAttribute('data-id'));
            addToCart(id);
        });
    });
}

// Добавление в корзину
function addToCart(productId) {
    if (!currentUser) {
        showAuthModal();
        alert('Пожалуйста, авторизуйтесь для добавления товаров в корзину');
        return;
    }
    const product = currentProducts.find(p => p.id === productId);
    if (!product || !product.inStock) return;
    
    const existing = cart.find(item => item.id === productId && item.weight === product.weight);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            weight: product.weight,
            price: product.price,
            quantity: 1,
            brand: product.brand
        });
    }
    updateCartUI();
    showCartNotification();
}

// Обновление корзины
function updateCartUI() {
    const cartCountSpan = document.getElementById('cartCount');
    const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);
    if (cartCountSpan) cartCountSpan.innerText = totalItems;
    
    const cartItemsDiv = document.getElementById('cartItemsList');
    if (cartItemsDiv && window.cartModalVisible) {
        renderCartModal();
    }
    saveCartToLocal();
}

function renderCartModal() {
    const container = document.getElementById('cartItemsList');
    const totalSpan = document.getElementById('cartTotalPrice');
    if (!container) return;
    if (cart.length === 0) {
        container.innerHTML = '<p>Корзина пуста, добавьте вкусный корм 🐈</p>';
        if(totalSpan) totalSpan.innerText = '0.00';
        return;
    }
    let total = 0;
    container.innerHTML = cart.map(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        return `
            <div class="cart-item">
                <div><strong>${item.name}</strong> (${item.weight})<br>${item.price.toFixed(2)} руб. x ${item.quantity}</div>
                <div>${itemTotal.toFixed(2)} руб. <button class="remove-item" data-id="${item.id}" data-weight="${item.weight}"><i class="fas fa-trash-alt"></i></button></div>
            </div>
        `;
    }).join('');
    if(totalSpan) totalSpan.innerText = total.toFixed(2);
    
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(btn.getAttribute('data-id'));
            const weight = btn.getAttribute('data-weight');
            removeFromCart(id, weight);
        });
    });
}

function removeFromCart(id, weight) {
    const index = cart.findIndex(i => i.id === id && i.weight === weight);
    if (index !== -1) {
        cart.splice(index, 1);
    }
    updateCartUI();
    if (window.cartModalVisible) renderCartModal();
}

function saveCartToLocal() {
    if (currentUser) {
        localStorage.setItem(`cart_${currentUser.email}`, JSON.stringify(cart));
    }
}

function loadCartFromLocal() {
    if (currentUser) {
        const saved = localStorage.getItem(`cart_${currentUser.email}`);
        if(saved) {
            try {
                cart = JSON.parse(saved);
                updateCartUI();
            } catch(e) {}
        } else {
            cart = [];
            updateCartUI();
        }
    } else {
        cart = [];
        updateCartUI();
    }
}

function showCartNotification() {
    const icon = document.getElementById('cartIcon');
    if(icon) {
        icon.style.transform = 'scale(1.1)';
        setTimeout(() => { if(icon) icon.style.transform = ''; }, 200);
    }
}

// Сортировка
function sortProducts(sortType) {
    let sorted = [...currentProducts];
    if(sortType === 'popular') sorted.sort((a,b) => (b.popular || 0) - (a.popular || 0));
    else if(sortType === 'priceAsc') sorted.sort((a,b) => a.price - b.price);
    else if(sortType === 'priceDesc') sorted.sort((a,b) => b.price - a.price);
    else if(sortType === 'name') sorted.sort((a,b) => a.name.localeCompare(b.name));
    renderProducts(sorted);
}

// Поиск
function searchProducts(query) {
    const lowerQuery = query.toLowerCase();
    if(!query.trim()) {
        currentProducts = [...productsData];
    } else {
        currentProducts = productsData.filter(p => p.name.toLowerCase().includes(lowerQuery) || p.brand.toLowerCase().includes(lowerQuery) || p.desc.toLowerCase().includes(lowerQuery));
    }
    const sortSelect = document.getElementById('sortSelect');
    const currentSort = sortSelect ? sortSelect.value : 'popular';
    sortProducts(currentSort);
}

// Авторизация
function showAuthModal() {
    const modal = document.getElementById('authModal');
    if (modal) modal.style.display = 'flex';
}

function hideAuthModal() {
    const modal = document.getElementById('authModal');
    if (modal) modal.style.display = 'none';
}

function showProfileModal() {
    const modal = document.getElementById('profileModal');
    if (modal && currentUser) {
        document.getElementById('profileInfo').innerHTML = `
            <p><strong>Имя:</strong> ${currentUser.name}</p>
            <p><strong>Email:</strong> ${currentUser.email}</p>
            <p><strong>Телефон:</strong> ${currentUser.phone || 'не указан'}</p>
            <p><strong>Дата регистрации:</strong> ${new Date(currentUser.registeredAt).toLocaleDateString()}</p>
        `;
        modal.style.display = 'flex';
    } else if (!currentUser) {
        showAuthModal();
    }
}

function login(email, password) {
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
        currentUser = user;
        saveUserToLocal();
        updateUserUI();
        loadCartFromLocal();
        hideAuthModal();
        alert(`Добро пожаловать, ${user.name}!`);
        return true;
    } else {
        alert('Неверный email или пароль');
        return false;
    }
}

function register(name, email, password, phone) {
    if (users.find(u => u.email === email)) {
        alert('Пользователь с таким email уже существует');
        return false;
    }
    if (password.length < 6) {
        alert('Пароль должен быть не менее 6 символов');
        return false;
    }
    const newUser = {
        name: name,
        email: email,
        password: password,
        phone: phone || '',
        registeredAt: Date.now()
    };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    currentUser = newUser;
    saveUserToLocal();
    updateUserUI();
    hideAuthModal();
    alert(`Регистрация успешна! Добро пожаловать, ${name}!`);
    return true;
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    cart = [];
    updateCartUI();
    updateUserUI();
    alert('Вы вышли из аккаунта');
}

// Оформление заказа
function checkout() {
    if (!currentUser) {
        showAuthModal();
        alert('Авторизуйтесь для оформления заказа');
        return;
    }
    if (cart.length === 0) {
        alert('Корзина пуста');
        return;
    }
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const order = {
        id: Date.now(),
        userId: currentUser.email,
        date: new Date().toISOString(),
        items: [...cart],
        total: total,
        status: 'новый'
    };
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
    cart = [];
    updateCartUI();
    document.getElementById('cartModal').style.display = 'none';
    alert(`Заказ №${order.id} оформлен! Сумма: ${total.toFixed(2)} руб. Наш менеджер свяжется с вами.`);
}

// Инициализация событий
document.addEventListener('DOMContentLoaded', () => {
    loadUserFromLocal();
    loadCartFromLocal();
    currentProducts = [...productsData];
    renderProducts(currentProducts);
    
    // Сортировка
    const sortSelect = document.getElementById('sortSelect');
    if(sortSelect) {
        sortSelect.addEventListener('change', (e) => sortProducts(e.target.value));
    }
    
    // Поиск
    const searchBtn = document.getElementById('searchBtn');
    const searchInput = document.getElementById('searchInput');
    if(searchBtn && searchInput) {
        searchBtn.addEventListener('click', () => searchProducts(searchInput.value));
        searchInput.addEventListener('keyup', (e) => { if(e.key === 'Enter') searchProducts(searchInput.value); });
    }
    
    // Мобильное меню
    const toggleBtn = document.getElementById('mobileMenuToggle');
    const navMenu = document.querySelector('.nav-menu');
    if(toggleBtn && navMenu) {
        toggleBtn.addEventListener('click', () => navMenu.classList.toggle('active'));
    }
    
    // Корзина
    const modal = document.getElementById('cartModal');
    const cartIconElem = document.getElementById('cartIcon');
    const closeModal = document.querySelector('.close-cart');
    const checkoutBtn = document.getElementById('checkoutBtn');
    if(cartIconElem && modal) {
        cartIconElem.addEventListener('click', () => {
            modal.style.display = 'flex';
            window.cartModalVisible = true;
            renderCartModal();
        });
        if(closeModal) closeModal.addEventListener('click', () => { modal.style.display = 'none'; window.cartModalVisible = false; });
        window.addEventListener('click', (e) => { if(e.target === modal) { modal.style.display = 'none'; window.cartModalVisible = false; } });
    }
    if(checkoutBtn) checkoutBtn.addEventListener('click', checkout);
    
    // Авторизация
    const userIcon = document.getElementById('userIcon');
    const authModal = document.getElementById('authModal');
    const closeAuth = document.querySelector('.close-auth');
    const profileModal = document.getElementById('profileModal');
    const closeProfile = document.querySelector('.close-profile');
    const logoutBtn = document.getElementById('logoutBtn');
    
    if(userIcon) {
        userIcon.addEventListener('click', () => {
            if (currentUser) {
                showProfileModal();
            } else {
                showAuthModal();
            }
        });
    }
    if(closeAuth) closeAuth.addEventListener('click', () => hideAuthModal());
    if(closeProfile && profileModal) closeProfile.addEventListener('click', () => profileModal.style.display = 'none');
    if(logoutBtn) logoutBtn.addEventListener('click', () => { logout(); if(profileModal) profileModal.style.display = 'none'; });
    
    // Вкладки авторизации
    const tabBtns = document.querySelectorAll('.tab-btn');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    if(tabBtns.length) {
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                tabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const tab = btn.getAttribute('data-tab');
                if(tab === 'login') {
                    loginForm.classList.add('active');
                    registerForm.classList.remove('active');
                } else {
                    loginForm.classList.remove('active');
                    registerForm.classList.add('active');
                }
            });
        });
    }
    
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    if(loginBtn) loginBtn.addEventListener('click', () => {
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        if(email && password) login(email, password);
    });
    if(registerBtn) registerBtn.addEventListener('click', () => {
        const name = document.getElementById('regName').value;
        const email = document.getElementById('regEmail').value;
        const password = document.getElementById('regPassword').value;
        const phone = document.getElementById('regPhone') ? document.getElementById('regPhone').value : '';
        if(name && email && password) register(name, email, password, phone);
    });
    
    // Клик по брендам для фильтрации
    document.querySelectorAll('.brands-list span').forEach(brandSpan => {
        brandSpan.addEventListener('click', () => {
            const brandName = brandSpan.textContent;
            currentProducts = productsData.filter(p => p.brand === brandName);
            sortProducts(sortSelect ? sortSelect.value : 'popular');
        });
    });
});