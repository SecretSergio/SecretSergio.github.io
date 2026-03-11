// Datos de los productos
const products = [
    {
        id: 1,
        name: "Crepa Nutella & Fresa",
        price: 85,
        category: "dulce",
        img: "img/creppa1.jpg"
    },
    {
        id: 2,
        name: "Crepa Cajeta & Nuez",
        price: 90,
        category: "dulce",
        img: "img/cajeta.jpg"
    },
    {
        id: 3,
        name: "Crepa Jamón, Queso & Piña",
        price: 95,
        category: "salada",
        img: "img/jamonqueso.jpg"
    },
    {
        id: 4,
        name: "Pepperoni — Salsa de tomate, Queso & Pepperoni",
        price: 110,
        category: "salada",
        img: "img/pepperoni.jpeg"
    },
    {
        id: 5,
        name: "Crepa Plátano & Lechera",
        price: 80,
        category: "dulce",
        img: "img/lechera.jpg"
    }
];

let cart = [];

// Inicializar la página
document.addEventListener('DOMContentLoaded', () => {
    displayProducts('todos');
    checkBusinessStatus();
});

// Mostrar productos en la tienda
function displayProducts(filter) {
    const container = document.getElementById('products-container');
    if (!container) return;
    container.innerHTML = '';

    const filteredProducts = filter === 'todos' 
        ? products 
        : products.filter(p => p.category === filter);

    filteredProducts.forEach(product => {
        const div = document.createElement('div');
        div.classList.add('product-card');
        div.innerHTML = `
            <img src="${product.img}" alt="${product.name}">
            <div class="product-info">
                <h3>${product.name}</h3>
                <p>Deliciosa crepa hecha con amor.</p>
                <span class="price">$${product.price} MXN</span>
                <button class="add-btn" onclick="addToCart(${product.id})">Agregar <i class="fas fa-plus"></i></button>
            </div>
        `;
        container.appendChild(div);
    });

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if(btn.innerText.toLowerCase().includes(filter) || (filter === 'todos' && btn.innerText === 'Todos')) {
            btn.classList.add('active');
        }
    });
}

function filterMenu(category) {
    displayProducts(category);
}

// Carrito: Abrir y Cerrar
function toggleCart() {
    document.getElementById('cart-overlay').classList.toggle('open');
}

// Agregar productos normales al carrito
function addToCart(id) {
    const product = products.find(p => p.id === id);
    const itemInCart = cart.find(i => i.id === id);

    if (itemInCart) {
        itemInCart.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    showNotification(`¡${product.name} agregada!`);
    updateCart();
}

// Notificación visual
function showNotification(message) {
    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.innerHTML = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 2000);
    }, 100);
}

// Eliminar del carrito
function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCart();
}

// Cambiar cantidad en el carrito
function changeQuantity(id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;

    item.quantity += delta;

    if (item.quantity <= 0) {
        cart = cart.filter(i => i.id !== id);
    }

    updateCart();
}

// ACTUALIZACIÓN CORREGIDA (Sin errores de InnerText)
function updateCart() {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count'); // El de arriba
    const mobileCartCount = document.getElementById('mobile-cart-count'); // El de abajo (barra rosa)
    const cartTotal = document.getElementById('cart-total');
    
    if ("vibrate" in navigator) navigator.vibrate(50);

    cartItemsContainer.innerHTML = '';
    let total = 0;
    let count = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-msg">Tu carrito está vacío 😢</p>';
    } else {
        cart.forEach(item => {
            total += item.price * item.quantity;
            count += item.quantity;
            
            const div = document.createElement('div');
            div.classList.add('cart-item');
            div.innerHTML = `
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p class="cart-item-price">$${item.price * item.quantity} MXN</p>
                </div>
                <div class="cart-item-controls">
                    <button class="qty-btn" onclick="changeQuantity(${item.id}, -1)">−</button>
                    <span class="qty-number">${item.quantity}</span>
                    <button class="qty-btn" onclick="changeQuantity(${item.id}, 1)">+</button>
                    <i class="fas fa-trash trash-btn" onclick="removeFromCart(${item.id})"></i>
                </div>
            `;
            cartItemsContainer.appendChild(div);
        });
    }

    // CORRECCIÓN: Solo actualiza si el elemento existe en el HTML
    if (cartCount) {
        cartCount.innerText = count;
    }

    if (mobileCartCount) {
        mobileCartCount.innerText = count;
        mobileCartCount.style.display = count === 0 ? 'none' : 'flex';
    }

    if (cartTotal) {
        cartTotal.innerText = total;
    }
}

// Envío a WhatsApp
function checkoutWhatsapp() {
    if (cart.length === 0) return showNotification("Agrega crepas primero 😊");

    let message = "*¡Hola! Quisiera hacer un pedido en Dulces Creppas:* \n\n";
    let total = 0;

    cart.forEach(item => {
        message += ` *${item.quantity}x* ${item.name} - $${item.price * item.quantity}\n`;
        total += item.price * item.quantity;
    });

    message += `\n *Total a pagar: $${total} MXN* \n\n📍 *Dirección de entrega:* [Escribe aquí]`;

    const phoneNumber = "525645670674"; 
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
}

// Horarios
function checkBusinessStatus() {
    const statusDiv = document.getElementById('shop-status');
    if (!statusDiv) return;

    const now = new Date();
    const hour = now.getHours();
    const day = now.getDay(); // 0=Dom, 1=Lun, 2=Mar, 3=Mié, 4=Jue, 5=Vie, 6=Sáb

    const openHour = 16;  // 4:00 PM
    const closeHour = 23; // 11:00 PM

    // Abierto Jueves(4), Viernes(5), Sábado(6), Domingo(0)
    const isOpenDay = [0, 4, 5, 6].includes(day);
    const isOpenHour = hour >= openHour && hour < closeHour;
    const isOpen = isOpenDay && isOpenHour;

    const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

    if (isOpen) {
        statusDiv.innerText = "🟢 Abierto ahora";
        statusDiv.className = 'status-badge status-open';
    } else if (isOpenDay && hour < openHour) {
        // Es día hábil pero aún no abre
        statusDiv.innerText = "🔴 Abre hoy a las 4:00 PM";
        statusDiv.className = 'status-badge status-closed';
    } else {
        // Es día no hábil o ya cerró
        // Calcular cuántos días faltan para el próximo jueves
        const daysUntilOpen = [4, 5, 6, 0].find(d => {
            const diff = (d - day + 7) % 7;
            return diff > 0;
        });
        const daysLeft = (daysUntilOpen - day + 7) % 7;
        const nextDayName = dayNames[daysUntilOpen];

        statusDiv.innerText = daysLeft === 1
            ? `🔴 Cerrado · Abre mañana 4PM`
            : `🔴 Cerrado · Abre el ${nextDayName}`;
        statusDiv.className = 'status-badge status-closed';
    }
}

// Lógica de "Arma tu Crepa"
const basePrice = 40; 

function calculateCustomPrice() {
    let total = basePrice;
    const summaryList = document.getElementById('custom-summary-list');
    if (!summaryList) return;

    summaryList.innerHTML = '<li>Base de Crepa: $40</li>';

    const checkboxes = document.querySelectorAll('.builder-options input:checked');
    
    checkboxes.forEach(chk => {
        const price = parseInt(chk.getAttribute('data-price'));
        const name = chk.value; 
        total += price;
        
        const li = document.createElement('li');
        li.innerText = `+ ${name} ($${price})`;
        summaryList.appendChild(li);
    });

    const totalElement = document.getElementById('custom-total');
    if (totalElement) totalElement.innerText = total;
}

function addCustomCrepeToCart() {
    const checkboxes = document.querySelectorAll('.builder-options input:checked');
    
    if (checkboxes.length === 0) {
        showNotification("¡Elige al menos un ingrediente!");
        return;
    }

    let ingredients = [];
    let totalPrice = basePrice;

    checkboxes.forEach(chk => {
        ingredients.push(chk.value);
        totalPrice += parseInt(chk.getAttribute('data-price'));
    });

    const customProduct = {
        id: Date.now(), 
        name: `Personalizada (${ingredients.join(', ')})`,
        price: totalPrice,
        category: 'custom',
        quantity: 1
    };

    cart.push(customProduct);
    updateCart();
    toggleCart();
    
    checkboxes.forEach(chk => chk.checked = false);
    calculateCustomPrice();
    showNotification("¡Tu creación fue añadida!");
}

// MODAL DE PERFIL
function toggleProfileModal() {
    const modal = document.getElementById('profile-modal');
    if (modal) modal.classList.toggle('open');
}

// Cerrar al hacer clic fuera
window.onclick = function(event) {
    const profileModal = document.getElementById('profile-modal');
    const cartOverlay = document.getElementById('cart-overlay');
    
    if (event.target == profileModal) {
        profileModal.classList.remove('open');
    }
    if (event.target == cartOverlay) {
        cartOverlay.classList.remove('open');
    }
}