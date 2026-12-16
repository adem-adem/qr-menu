// قاموس الترجمات للواجهات الثابتة ورسائل واتساب
const I18N = {
  ar: {
    allCategories: "الكل",
    searchPlaceholder: "ابحث عن منتج...",
    addBtn: "+ إضافة",
    viewCart: "عرض السلة",
    cartTitle: "سلة المشتريات",
    emptyCart: "السلة فارغة حالياً",
    subtotal: "المجموع الفرعي",
    deliveryFee: "رسوم التوصيل",
    total: "المجموع الإجمالي",
    customerName: "الاسم الكامل *",
    customerNamePlaceholder: "أدخل اسمك",
    orderType: "نوع الطلب",
    deliveryAddress: "عنوان التوصيل *",
    deliveryAddressPlaceholder: "الحي، الشارع، رقم المنزل أو معلم قريب",
    notes: "ملاحظات إضافية",
    notesPlaceholder: "بدون بصل، صوص إضافي، رقم الطاولة...",
    sendWhatsapp: "إرسال الطلب عبر WhatsApp",
    storeNotFound: "عذراً، لم يتم العثور على قائمة هذا المتجر.",
    noProductsFound: "لا توجد منتجات مطابقة لبحثك.",
    alertNameRequired: "يرجى إدخال الاسم الكامل.",
    alertAddressRequired: "يرجى إدخال عنوان التوصيل.",
    // نصوص رسالة واتساب
    waHeader: "🛎️ *طلب جديد من القائمة الإلكترونية*",
    waCustomer: "👤 *الزبون:*",
    waOrderType: "📦 *نوع الطلب:*",
    waAddress: "📍 *العنوان:*",
    waItems: "🛒 *المنتجات المطلوبة:*",
    waSubtotal: "💵 *المجموع الفرعي:*",
    waDelivery: "🚚 *التوصيل:*",
    waTotal: "💰 *المجموع الإجمالي:*",
    waNotes: "📝 *ملاحظات:*"
  },
  fr: {
    allCategories: "Tout",
    searchPlaceholder: "Rechercher un produit...",
    addBtn: "+ Ajouter",
    viewCart: "Voir le panier",
    cartTitle: "Votre Panier",
    emptyCart: "Votre panier est vide",
    subtotal: "Sous-total",
    deliveryFee: "Frais de livraison",
    total: "Total à payer",
    customerName: "Nom complet *",
    customerNamePlaceholder: "Entrez votre nom",
    orderType: "Type de commande",
    deliveryAddress: "Adresse de livraison *",
    deliveryAddressPlaceholder: "Quartier, rue, repère...",
    notes: "Notes supplémentaires",
    notesPlaceholder: "Sans oignon, sauce à part, N° de table...",
    sendWhatsapp: "Commander sur WhatsApp",
    storeNotFound: "Désolé, ce menu est introuvable.",
    noProductsFound: "Aucun produit trouvé.",
    alertNameRequired: "Veuillez entrer votre nom.",
    alertAddressRequired: "Veuillez entrer votre adresse de livraison.",
    // نصوص رسالة واتساب
    waHeader: "🛎️ *Nouvelle commande (Menu QR)*",
    waCustomer: "👤 *Client :*",
    waOrderType: "📦 *Type :*",
    waAddress: "📍 *Adresse :*",
    waItems: "🛒 *Articles commandés :*",
    waSubtotal: "💵 *Sous-total :*",
    waDelivery: "🚚 *Livraison :*",
    waTotal: "💰 *Total :*",
    waNotes: "📝 *Notes :*"
  }
};

// حالة التطبيق
let storeConfig = null;
let lang = "ar";
let t = I18N.ar;
let cart = {}; // { productId: quantity }
let activeCategory = "all";
let searchQuery = "";

// استخراج معرف العميل من الرابط (?store=...)
function getStoreIdFromURL() {
  const params = new URLSearchParams(window.location.search);
  const rawId = params.get("store") || "default";
  // تنظيف المعرف لمنع أي مسارات غير صالحة
  return rawId.replace(/[^a-zA-Z0-9_-]/g, "");
}

// تحميل بيانات العميل
async function initApp() {
  const storeId = getStoreIdFromURL();
  try {
    const response = await fetch(`data/${storeId}.json`);
    if (!response.ok) throw new Error("Store file not found");
    storeConfig = await response.json();

    setupStoreEnvironment();
    loadCartFromStorage();
    renderCategories();
    renderProducts();
    setupCheckoutForm();
    updateCartUI();

    document.getElementById("status-screen").classList.add("hidden");
    document.getElementById("app").classList.remove("hidden");
  } catch (error) {
    console.error(error);
    document.getElementById("loader").classList.add("hidden");
    document.getElementById("status-message").textContent = I18N.ar.storeNotFound;
  }
}

// تهيئة اللغة، الاتجاه، الألوان، ومعلومات المتجر
function setupStoreEnvironment() {
  lang = storeConfig.language === "fr" ? "fr" : "ar";
  t = I18N[lang];

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = storeConfig.business.name;

  // تطبيق ألوان العميل
  const root = document.documentElement;
  if (storeConfig.theme) {
    if (storeConfig.theme.primaryColor) root.style.setProperty("--primary", storeConfig.theme.primaryColor);
    if (storeConfig.theme.secondaryColor) root.style.setProperty("--secondary", storeConfig.theme.secondaryColor);
    if (storeConfig.theme.backgroundColor) root.style.setProperty("--bg", storeConfig.theme.backgroundColor);
  }

  // تعبئة الهيدر
  document.getElementById("store-logo").src = storeConfig.business.logo;
  document.getElementById("store-name").textContent = storeConfig.business.name;
  document.getElementById("store-desc").textContent = storeConfig.business.description;
  document.getElementById("search-input").placeholder = t.searchPlaceholder;

  // ترجمة النصوص الثابتة
  document.getElementById("view-cart-label").textContent = t.viewCart;
  document.getElementById("cart-modal-title").textContent = t.cartTitle;
  document.getElementById("subtotal-label").textContent = t.subtotal;
  document.getElementById("delivery-label").textContent = t.deliveryFee;
  document.getElementById("total-label").textContent = t.total;
  document.getElementById("submit-btn-text").textContent = t.sendWhatsapp;
}

// تنسيق السعر والعملة
function formatPrice(amount) {
  return `${Number(amount).toLocaleString()} ${storeConfig.currency}`;
}

// إدارة LocalStorage (مفصولة لكل عميل حتى لا تتداخل السلات)
function getStorageKey() {
  return `qr_menu_cart_${storeConfig.id}`;
}

function saveCartToStorage() {
  localStorage.setItem(getStorageKey(), JSON.stringify(cart));
}

function loadCartFromStorage() {
  try {
    const saved = localStorage.getItem(getStorageKey());
    if (saved) {
      const parsed = JSON.parse(saved);
      // التحقق من أن المنتجات المحفوظة ما زالت متوفرة في قائمة العميل
      const validIds = new Set(storeConfig.products.filter(p => p.available !== false).map(p => p.id));
      cart = {};
      for (const [id, qty] of Object.entries(parsed)) {
        if (validIds.has(id) && qty > 0) {
          cart[id] = qty;
        }
      }
    }
  } catch {
    cart = {};
  }
}

// عرض التصنيفات
function renderCategories() {
  const nav = document.getElementById("categories-nav");
  nav.innerHTML = "";

  const allBtn = createCategoryPill("all", t.allCategories);
  nav.appendChild(allBtn);

  storeConfig.categories.forEach(cat => {
    nav.appendChild(createCategoryPill(cat.id, cat.name));
  });
}

function createCategoryPill(id, label) {
  const btn = document.createElement("button");
  btn.className = `cat-pill ${activeCategory === id ? "active" : ""}`;
  btn.textContent = label;
  btn.onclick = () => {
    activeCategory = id;
    document.querySelectorAll(".cat-pill").forEach(el => el.classList.remove("active"));
    btn.classList.add("active");
    renderProducts();
  };
  return btn;
}

// عرض المنتجات
function renderProducts() {
  const container = document.getElementById("products-container");
  container.innerHTML = "";

  const filtered = storeConfig.products.filter(product => {
    if (product.available === false) return false;
    const matchCat = activeCategory === "all" || product.categoryId === activeCategory;
    const matchSearch =
      product.name.toLowerCase().includes(searchQuery) ||
      (product.description && product.description.toLowerCase().includes(searchQuery));
    return matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    container.innerHTML = `<p style="grid-column: 1/-1; text-align:center; color:var(--text-muted); padding: 30px 0;">${t.noProductsFound}</p>`;
    return;
  }

  filtered.forEach(product => {
    const qty = cart[product.id] || 0;
    const card = document.createElement("div");
    card.className = "product-card";

    card.innerHTML = `
      <img src="${product.image}" alt="${product.name}" class="product-img" loading="lazy" onerror="this.src='https://via.placeholder.com/150?text=Food'" />
      <div class="product-details">
        <div>
          <h3 class="product-title">${product.name}</h3>
          <p class="product-desc">${product.description || ""}</p>
        </div>
        <div class="product-footer">
          <span class="product-price">${formatPrice(product.price)}</span>
          <div id="action-${product.id}">
            ${qty === 0 ? `
              <button class="add-btn" onclick="updateQty('${product.id}', 1)">${t.addBtn}</button>
            ` : `
              <div class="qty-control">
                <button class="qty-btn" onclick="updateQty('${product.id}', -1)">-</button>
                <span class="qty-val">${qty}</span>
                <button class="qty-btn" onclick="updateQty('${product.id}', 1)">+</button>
              </div>
            `}
          </div>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

// تحديث الكميات
window.updateQty = function(productId, delta) {
  const current = cart[productId] || 0;
  const next = current + delta;

  if (next <= 0) {
    delete cart[productId];
  } else {
    cart[productId] = next;
  }

  saveCartToStorage();
  renderProducts();
  updateCartUI();
};

// حساب المجاميع وتحديث واجهة السلة
function calculateTotals() {
  let subtotal = 0;
  let totalItems = 0;

  for (const [id, qty] of Object.entries(cart)) {
    const product = storeConfig.products.find(p => p.id === id);
    if (product) {
      subtotal += product.price * qty;
      totalItems += qty;
    }
  }

  // التحقق مما إذا كان التوصيل مفعلاً وتم اختياره
  const settings = storeConfig.orderSettings || {};
  const orderTypeSelect = document.getElementById("order-type");
  const selectedType = orderTypeSelect ? orderTypeSelect.value : "";
  const isDelivery = selectedType.includes("توصيل") || selectedType.toLowerCase().includes("livraison") || selectedType.toLowerCase().includes("delivery");

  const deliveryFee = (settings.enableDeliveryAddress && isDelivery && settings.deliveryFee) ? Number(settings.deliveryFee) : 0;
  const grandTotal = subtotal + deliveryFee;

  return { subtotal, deliveryFee, grandTotal, totalItems, isDelivery };
}

function updateCartUI() {
  const { subtotal, deliveryFee, grandTotal, totalItems, isDelivery } = calculateTotals();
  const floatingBar = document.getElementById("floating-cart-bar");

  if (totalItems === 0) {
    floatingBar.classList.add("hidden");
    document.getElementById("cart-modal").classList.add("hidden");
    return;
  }

  floatingBar.classList.remove("hidden");
  document.getElementById("cart-count-badge").textContent = totalItems;
  document.getElementById("floating-total").textContent = formatPrice(grandTotal);

  // تحديث قائمة السلة داخل النافذة
  const itemsList = document.getElementById("cart-items-list");
  itemsList.innerHTML = "";

  for (const [id, qty] of Object.entries(cart)) {
    const product = storeConfig.products.find(p => p.id === id);
    if (!product) continue;

    const itemRow = document.createElement("div");
    itemRow.className = "cart-item";
    itemRow.innerHTML = `
      <div class="cart-item-info">
        <div class="cart-item-title">${product.name}</div>
        <div class="cart-item-price">${formatPrice(product.price)} × ${qty} = <strong>${formatPrice(product.price * qty)}</strong></div>
      </div>
      <div class="qty-control">
        <button type="button" class="qty-btn" onclick="updateQty('${id}', -1)">-</button>
        <span class="qty-val">${qty}</span>
        <button type="button" class="qty-btn" onclick="updateQty('${id}', 1)">+</button>
      </div>
      <button type="button" class="remove-item-btn" onclick="updateQty('${id}', -${qty})" title="Delete">🗑️</button>
    `;
    itemsList.appendChild(itemRow);
  }

  // تحديث الفاتورة
  document.getElementById("subtotal-val").textContent = formatPrice(subtotal);
  const feeRow = document.getElementById("delivery-fee-row");
  if (deliveryFee > 0) {
    feeRow.classList.remove("hidden");
    document.getElementById("delivery-val").textContent = formatPrice(deliveryFee);
  } else {
    feeRow.classList.add("hidden");
  }
  document.getElementById("total-val").textContent = formatPrice(grandTotal);

  // إظهار/إخفاء حقل العنوان بناءً على نوع الطلب
  const addressGroup = document.getElementById("group-address");
  if (storeConfig.orderSettings?.enableDeliveryAddress && isDelivery) {
    addressGroup.classList.remove("hidden");
  } else {
    addressGroup.classList.add("hidden");
  }
}

// إعداد حقول نموذج الطلب حسب إعدادات العميل
function setupCheckoutForm() {
  const s = storeConfig.orderSettings || {};

  if (s.enableCustomerName) {
    document.getElementById("group-name").classList.remove("hidden");
    document.getElementById("label-name").textContent = t.customerName;
    document.getElementById("customer-name").placeholder = t.customerNamePlaceholder;
  }

  if (s.enableOrderType && Array.isArray(s.orderTypes) && s.orderTypes.length > 0) {
    document.getElementById("group-order-type").classList.remove("hidden");
    document.getElementById("label-order-type").textContent = t.orderType;
    const select = document.getElementById("order-type");
    select.innerHTML = s.orderTypes.map(type => `<option value="${type}">${type}</option>`).join("");
    select.addEventListener("change", updateCartUI);
  }

  if (s.enableDeliveryAddress) {
    document.getElementById("label-address").textContent = t.deliveryAddress;
    document.getElementById("customer-address").placeholder = t.deliveryAddressPlaceholder;
  }

  if (s.enableNotes) {
    document.getElementById("group-notes").classList.remove("hidden");
    document.getElementById("label-notes").textContent = t.notes;
    document.getElementById("customer-notes").placeholder = t.notesPlaceholder;
  }
}

// بناء رسالة واتساب وإرسالها
document.getElementById("checkout-form").addEventListener("submit", function(e) {
  e.preventDefault();

  const s = storeConfig.orderSettings || {};
  const { subtotal, deliveryFee, grandTotal, totalItems, isDelivery } = calculateTotals();
  if (totalItems === 0) return;

  const customerName = document.getElementById("customer-name").value.trim();
  const orderType = document.getElementById("order-type").value;
  const address = document.getElementById("customer-address").value.trim();
  const notes = document.getElementById("customer-notes").value.trim();

  // التحقق من الحقول الإلزامية
  if (s.enableCustomerName && !customerName) {
    alert(t.alertNameRequired);
    document.getElementById("customer-name").focus();
    return;
  }

  if (s.enableDeliveryAddress && isDelivery && !address) {
    alert(t.alertAddressRequired);
    document.getElementById("customer-address").focus();
    return;
  }

  // صياغة الرسالة
  let lines = [];
  lines.push(t.waHeader);
  lines.push(`🏪 *${storeConfig.business.name}*`);
  lines.push("------------------------");

  if (s.enableCustomerName && customerName) {
    lines.push(`${t.waCustomer} ${customerName}`);
  }
  if (s.enableOrderType && orderType) {
    lines.push(`${t.waOrderType} ${orderType}`);
  }
  if (s.enableDeliveryAddress && isDelivery && address) {
    lines.push(`${t.waAddress} ${address}`);
  }

  lines.push("------------------------");
  lines.push(t.waItems);

  for (const [id, qty] of Object.entries(cart)) {
    const product = storeConfig.products.find(p => p.id === id);
    if (product) {
      lines.push(`▪ ${qty}x ${product.name} — ${formatPrice(product.price * qty)}`);
    }
  }

  lines.push("------------------------");
  lines.push(`${t.waSubtotal} ${formatPrice(subtotal)}`);
  if (deliveryFee > 0) {
    lines.push(`${t.waDelivery} ${formatPrice(deliveryFee)}`);
  }
  lines.push(`${t.waTotal} ${formatPrice(grandTotal)}`);

  if (s.enableNotes && notes) {
    lines.push("------------------------");
    lines.push(`${t.waNotes} ${notes}`);
  }

  const message = encodeURIComponent(lines.join("\n"));
  const cleanPhone = storeConfig.business.whatsapp.replace(/\D/g, "");
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${message}`;

  // فتح واتساب
  window.open(whatsappUrl, "_blank");
});

// أحداث البحث وفتح/إغلاق السلة
document.getElementById("search-input").addEventListener("input", (e) => {
  searchQuery = e.target.value.trim().toLowerCase();
  renderProducts();
});

document.getElementById("open-cart-btn").addEventListener("click", () => {
  updateCartUI();
  document.getElementById("cart-modal").classList.remove("hidden");
});

document.getElementById("close-cart-btn").addEventListener("click", () => {
  document.getElementById("cart-modal").classList.add("hidden");
});

document.getElementById("cart-modal").addEventListener("click", (e) => {
  if (e.target.id === "cart-modal") {
    document.getElementById("cart-modal").classList.add("hidden");
  }
});

// تشغيل التطبيق
initApp();