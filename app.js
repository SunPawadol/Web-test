/**
 * ZubaruZBRShop — Main Storefront & Admin Application (100% Free, Zero-Backend Ready)
 */

(function () {
  const STORAGE_KEY = "zubaruzbrshop_state_v1";
  const SESSION_KEY = "zubaruzbrshop_session_v1";

  let state = loadState();
  let currentUserId = localStorage.getItem(SESSION_KEY) || null;
  let selectedCategory = "all";
  let currentAdminTab = "topups";
  let uploadedSlipDataUrl = "";

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.settings && Array.isArray(parsed.products)) {
          return parsed;
        }
      }
    } catch (err) {
      console.warn("Failed to read state, using defaults:", err);
    }
    const fresh = clone(window.DEFAULT_SHOP_DATA);
    saveState(fresh);
    return fresh;
  }

  function saveState(nextState = state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch (err) {
      showToast("พื้นที่จัดเก็บในเบราว์เซอร์เต็ม (ลองใช้รูปสลิปขนาดเล็กลง)", "error");
    }
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatMoney(num) {
    return Number(num || 0).toLocaleString("th-TH", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  }

  function formatDate(iso) {
    try {
      return new Date(iso).toLocaleString("th-TH", {
        dateStyle: "medium",
        timeStyle: "short",
      });
    } catch {
      return iso;
    }
  }

  function getCurrentUser() {
    if (!currentUserId) return null;
    return state.users.find((u) => u.id === currentUserId) || null;
  }

  function getCategory(catId) {
    return (
      state.categories.find((c) => c.id === catId) || {
        id: "other",
        name: "เกมอื่นๆ",
        shortName: "อื่นๆ",
        gradient: "linear-gradient(135deg, #475569 0%, #0f172a 100%)",
        icon: "🎮",
      }
    );
  }

  function getAvailableStock(productId) {
    return state.stockItems.filter(
      (s) => s.productId === productId && s.status === "available"
    );
  }

  function showToast(message, type = "info") {
    const container = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.25s ease";
      setTimeout(() => el.remove(), 260);
    }, 3200);
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add("open");
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove("open");
  }

  function renderAll() {
    renderShopMeta();
    renderNavbar();
    renderStats();
    renderCategories();
    renderProducts();
  }

  function renderShopMeta() {
    const s = state.settings;
    document.title = `${s.shopName} — ${s.tagline}`;
    document.getElementById("announcementBar").textContent = s.announcement;
    document.getElementById("navShopName").textContent = s.shopName;
    document.getElementById("heroShopName").textContent = s.shopName;
    document.getElementById("heroTagline").textContent = s.tagline;
    document.getElementById("footerShopName").textContent = s.shopName;

    const footerLinks = document.getElementById("footerLinks");
    footerLinks.innerHTML = `
      ${
        s.discordUrl
          ? `<a href="${escapeHtml(s.discordUrl)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">💬 Discord</a>`
          : ""
      }
      ${
        s.facebookUrl
          ? `<a href="${escapeHtml(s.facebookUrl)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">📘 Facebook</a>`
          : ""
      }
      ${
        s.lineId
          ? `<span class="btn btn-secondary btn-sm" style="cursor:default;">💚 Line: ${escapeHtml(s.lineId)}</span>`
          : ""
      }
    `;
  }

  function renderNavbar() {
    const user = getCurrentUser();
    const wrap = document.getElementById("navActions");

    if (!user) {
      wrap.innerHTML = `
        <button type="button" class="btn btn-secondary btn-sm" id="openLoginBtn">เข้าสู่ระบบ</button>
        <button type="button" class="btn btn-primary btn-sm" id="openRegisterBtn">สมัครสมาชิก</button>
      `;
      document.getElementById("openLoginBtn").onclick = () => openAuthModal("login");
      document.getElementById("openRegisterBtn").onclick = () => openAuthModal("register");
      return;
    }

    const pendingCount = state.topups.filter((t) => t.status === "pending").length;
    wrap.innerHTML = `
      <button type="button" class="wallet-pill" id="walletPillBtn" title="คลิกเพื่อเติมเครดิต">
        💰 ${formatMoney(user.balance)} ฿
      </button>
      ${
        user.role === "admin"
          ? `<button type="button" class="btn btn-cyan btn-sm" id="openAdminBtn">🛠️ แอดมิน${
              pendingCount > 0 ? ` (${pendingCount})` : ""
            }</button>`
          : ""
      }
      <button type="button" class="btn btn-secondary btn-sm" id="logoutBtn" title="ออกจากระบบ">
        👤 ${escapeHtml(user.username)} • ออก
      </button>
    `;

    document.getElementById("walletPillBtn").onclick = openTopupModal;
    if (user.role === "admin") {
      document.getElementById("openAdminBtn").onclick = openAdminModal;
    }
    document.getElementById("logoutBtn").onclick = () => {
      currentUserId = null;
      localStorage.removeItem(SESSION_KEY);
      showToast("ออกจากระบบเรียบร้อยแล้ว");
      renderAll();
    };
  }

  function renderStats() {
    const totalStock = state.stockItems.filter((s) => s.status === "available").length;
    document.getElementById("statProducts").textContent = state.products.length;
    document.getElementById("statStock").textContent = totalStock;
    document.getElementById("statOrders").textContent = state.orders.length;
  }

  function renderCategories() {
    const grid = document.getElementById("categoriesGrid");
    grid.innerHTML = state.categories
      .map((cat) => {
        const productsInCat = state.products.filter((p) => p.categoryId === cat.id);
        const stockCount = productsInCat.reduce(
          (sum, p) => sum + getAvailableStock(p.id).length,
          0
        );
        const activeClass = selectedCategory === cat.id ? "active" : "";
        return `
          <button type="button" class="category-card ${activeClass}" data-cat-id="${escapeHtml(
            cat.id
          )}">
            <div class="category-top">
              <div class="category-icon" style="background:${cat.gradient}">${cat.icon}</div>
              <span class="category-count">พร้อมส่ง ${stockCount}</span>
            </div>
            <div class="category-name">${escapeHtml(cat.shortName)}</div>
            <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(
              cat.badge || ""
            )}</div>
          </button>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-cat-id]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute("data-cat-id");
        selectedCategory = selectedCategory === id ? "all" : id;
        renderCategories();
        renderProducts();
        document.getElementById("products").scrollIntoView({ behavior: "smooth" });
      };
    });
  }

  function renderProducts() {
    const query = (document.getElementById("searchInput").value || "").trim().toLowerCase();
    const sortBy = document.getElementById("sortSelect").value;
    const inStockOnly = document.getElementById("inStockOnly").checked;

    let list = state.products.filter((p) => {
      if (selectedCategory !== "all" && p.categoryId !== selectedCategory) return false;
      if (inStockOnly && getAvailableStock(p.id).length === 0) return false;
      if (query) {
        const cat = getCategory(p.categoryId);
        const hay = `${p.title} ${p.description} ${cat.name} ${(p.highlights || []).join(" ")}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    if (sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
    if (sortBy === "stock-desc") {
      list.sort(
        (a, b) => getAvailableStock(b.id).length - getAvailableStock(a.id).length
      );
    }

    const heading = document.getElementById("productsHeading");
    const countLabel = document.getElementById("productsCountLabel");
    if (selectedCategory === "all") {
      heading.textContent = "ไอดีเกมทั้งหมด";
    } else {
      heading.textContent = `ไอดีเกมหมวด ${getCategory(selectedCategory).name}`;
    }
    countLabel.textContent = `พบทั้งหมด ${list.length} รายการ`;

    const grid = document.getElementById("productsGrid");
    if (list.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <div style="font-size:2rem;margin-bottom:8px;">🎮</div>
          <div style="font-weight:600;color:#fff;margin-bottom:4px;">ไม่พบสินค้าที่ตรงกับเงื่อนไข</div>
          <div>ลองเปลี่ยนคำค้นหา หรือเลือกดูหมวดหมู่เกมอื่น</div>
        </div>
      `;
      return;
    }

    grid.innerHTML = list
      .map((p) => {
        const cat = getCategory(p.categoryId);
        const stockCount = getAvailableStock(p.id).length;
        const coverStyle = p.imageUrl
          ? `background-image: linear-gradient(180deg, rgba(7,9,19,0.25), rgba(7,9,19,0.82)), url('${escapeHtml(
              p.imageUrl
            )}');`
          : `background: ${cat.gradient};`;

        return `
          <article class="product-card">
            <div class="product-cover" style="${coverStyle}">
              <div class="product-cover-top">
                ${p.badge ? `<span class="badge badge-hot">🔥 ${escapeHtml(p.badge)}</span>` : "<span></span>"}
                ${
                  stockCount > 0
                    ? `<span class="badge badge-stock">พร้อมส่ง ${stockCount} ไอดี</span>`
                    : `<span class="badge badge-out">สินค้าหมด</span>`
                }
              </div>
              <div class="product-game-tag">${cat.icon} ${escapeHtml(cat.shortName)}</div>
            </div>
            <div class="product-body">
              <h3 class="product-title">${escapeHtml(p.title)}</h3>
              <ul class="product-highlights">
                ${(p.highlights || [])
                  .slice(0, 3)
                  .map((h) => `<li>${escapeHtml(h)}</li>`)
                  .join("")}
              </ul>
              <div class="product-footer">
                <div class="price-group">
                  ${
                    p.originalPrice && p.originalPrice > p.price
                      ? `<span class="price-old">${formatMoney(p.originalPrice)} ฿</span>`
                      : ""
                  }
                  <span class="price-now">${formatMoney(p.price)} ฿</span>
                </div>
                <button
                  type="button"
                  class="btn ${stockCount > 0 ? "btn-primary" : "btn-secondary"} btn-sm"
                  data-view-product="${escapeHtml(p.id)}"
                >
                  ${stockCount > 0 ? "ดูรายละเอียด / ซื้อ" : "ดูรายละเอียด"}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-view-product]").forEach((btn) => {
      btn.onclick = () => openProductModal(btn.getAttribute("data-view-product"));
    });
  }

  function openProductModal(productId) {
    const p = state.products.find((item) => item.id === productId);
    if (!p) return;
    const cat = getCategory(p.categoryId);
    const stockCount = getAvailableStock(p.id).length;
    const user = getCurrentUser();

    document.getElementById("pmTitle").textContent = p.title;
    const coverStyle = p.imageUrl
      ? `background-image: linear-gradient(180deg, rgba(7,9,19,0.2), rgba(7,9,19,0.8)), url('${escapeHtml(
          p.imageUrl
        )}');`
      : `background: ${cat.gradient};`;

    const body = document.getElementById("pmBody");
    body.innerHTML = `
      <div class="product-cover" style="${coverStyle}; border-radius: 14px; height: 170px;">
        <div class="product-cover-top">
          ${p.badge ? `<span class="badge badge-hot">🔥 ${escapeHtml(p.badge)}</span>` : "<span></span>"}
          ${
            stockCount > 0
              ? `<span class="badge badge-stock">พร้อมส่ง ${stockCount} ไอดี</span>`
              : `<span class="badge badge-out">สินค้าหมดชั่วคราว</span>`
          }
        </div>
        <div class="product-game-tag">${cat.icon} ${escapeHtml(cat.name)}</div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
        <div>
          <div style="font-size:0.84rem;color:var(--text-secondary);">ราคาขาย</div>
          <div class="price-now" style="font-size:1.6rem;">
            ${formatMoney(p.price)} ฿
            ${
              p.originalPrice && p.originalPrice > p.price
                ? `<span class="price-old" style="margin-left:8px;font-size:0.95rem;">${formatMoney(
                    p.originalPrice
                  )} ฿</span>`
                : ""
            }
          </div>
        </div>
        <div style="text-align:right;font-size:0.86rem;color:var(--text-secondary);">
          ${
            user
              ? `เครดิตของคุณ: <strong style="color:#6ee7b7;">${formatMoney(user.balance)} ฿</strong>`
              : "กรุณาเข้าสู่ระบบก่อนสั่งซื้อ"
          }
        </div>
      </div>

      <div>
        <div style="font-weight:600;margin-bottom:6px;">จุดเด่นของไอดีนี้</div>
        <ul class="product-highlights">
          ${(p.highlights || []).map((h) => `<li>${escapeHtml(h)}</li>`).join("")}
        </ul>
      </div>

      <div>
        <div style="font-weight:600;margin-bottom:6px;">รายละเอียดเพิ่มเติม</div>
        <p style="font-size:0.9rem;color:var(--text-secondary);">${escapeHtml(p.description)}</p>
      </div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;padding-top:8px;border-top:1px solid var(--border-subtle);">
        <button
          type="button"
          class="btn btn-primary"
          style="flex:1;"
          id="buyNowBtn"
          ${stockCount === 0 ? "disabled" : ""}
        >
          ${stockCount > 0 ? `⚡ ซื้อทันที (${formatMoney(p.price)} ฿)` : "สินค้าหมด"}
        </button>
        <button type="button" class="btn btn-cyan" id="pmTopupBtn">💳 เติมเครดิต</button>
      </div>
    `;

    document.getElementById("pmTopupBtn").onclick = () => {
      closeModal("productModal");
      openTopupModal();
    };

    document.getElementById("buyNowBtn").onclick = () => purchaseProduct(p.id);
    openModal("productModal");
  }

  function purchaseProduct(productId) {
    const user = getCurrentUser();
    if (!user) {
      closeModal("productModal");
      openAuthModal("login");
      showToast("กรุณาเข้าสู่ระบบก่อนซื้อสินค้า", "error");
      return;
    }

    const product = state.products.find((p) => p.id === productId);
    if (!product) return;

    const stockItem = state.stockItems.find(
      (s) => s.productId === productId && s.status === "available"
    );
    if (!stockItem) {
      showToast("ขออภัย สินค้านี้หมดสต็อกแล้ว", "error");
      renderAll();
      return;
    }

    if (user.balance < product.price) {
      showToast(
        `เครดิตไม่เพียงพอ (ขาดอีก ${formatMoney(product.price - user.balance)} ฿)`,
        "error"
      );
      closeModal("productModal");
      openTopupModal(Math.ceil(product.price - user.balance));
      return;
    }

    const orderId = "ORD-" + Date.now().toString().slice(-6);
    user.balance = Number((user.balance - product.price).toFixed(2));
    stockItem.status = "sold";
    stockItem.orderId = orderId;

    state.orders.unshift({
      id: orderId,
      userId: user.id,
      username: user.username,
      productId: product.id,
      productTitle: product.title,
      pricePaid: product.price,
      credentials: stockItem.credentials,
      createdAt: new Date().toISOString(),
    });

    saveState();
    closeModal("productModal");
    renderAll();
    showToast("สั่งซื้อสำเร็จ! ส่งไอดีเกมให้คุณเรียบร้อยแล้ว", "success");
    openOrdersModal();
  }

  /* Auth Modal */
  function openAuthModal(tab = "login") {
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    const tabLoginBtn = document.getElementById("tabLoginBtn");
    const tabRegisterBtn = document.getElementById("tabRegisterBtn");

    if (tab === "register") {
      loginForm.style.display = "none";
      registerForm.style.display = "flex";
      tabLoginBtn.classList.remove("active");
      tabRegisterBtn.classList.add("active");
    } else {
      loginForm.style.display = "flex";
      registerForm.style.display = "none";
      tabLoginBtn.classList.add("active");
      tabRegisterBtn.classList.remove("active");
    }
    openModal("authModal");
  }

  /* Top-up PromptPay QR Modal */
  function openTopupModal(prefillAmount) {
    const user = getCurrentUser();
    if (!user) {
      openAuthModal("login");
      showToast("กรุณาเข้าสู่ระบบก่อนเติมเงิน", "error");
      return;
    }
    if (prefillAmount && prefillAmount > 0) {
      document.getElementById("topupAmount").value = prefillAmount;
    }
    uploadedSlipDataUrl = "";
    document.getElementById("slipFile").value = "";
    document.getElementById("slipPreviewImg").style.display = "none";
    document.getElementById("slipNote").value = "";
    renderPromptPayQR();
    openModal("topupModal");
  }

  function renderPromptPayQR() {
    const amount = Math.max(1, Number(document.getElementById("topupAmount").value) || 0);
    const target = state.settings.promptpayId;
    const payload = window.PromptPay.generatePayload(target, amount);

    document.getElementById("qrAmountText").textContent = `ยอดโอน: ${amount.toLocaleString(
      "th-TH",
      { minimumFractionDigits: 2, maximumFractionDigits: 2 }
    )} บาท`;
    document.getElementById(
      "qrReceiverText"
    ).textContent = `พร้อมเพย์: ${target} • ${state.settings.promptpayName}`;

    const wrap = document.getElementById("qrCanvasWrap");
    wrap.innerHTML = "";
    if (!payload) {
      wrap.innerHTML = `<div style="color:#ef4444;font-size:0.85rem;">ยังไม่ได้ตั้งค่าเบอร์พร้อมเพย์ในหน้าแอดมิน</div>`;
      return;
    }

    if (typeof window.QRCode !== "undefined") {
      new window.QRCode(wrap, {
        text: payload,
        width: 210,
        height: 210,
        colorDark: "#0f172a",
        colorLight: "#ffffff",
        correctLevel: window.QRCode.CorrectLevel.M,
      });
    } else {
      wrap.innerHTML = `<div style="font-size:0.8rem;color:#334155;">กำลังโหลดตัวสร้าง QR...<br/>โอนเข้าเบอร์: <strong>${escapeHtml(
        target
      )}</strong></div>`;
    }
  }

  /* Orders & Top-ups History Modal */
  function openOrdersModal() {
    const user = getCurrentUser();
    if (!user) {
      openAuthModal("login");
      showToast("กรุณาเข้าสู่ระบบเพื่อดูประวัติการสั่งซื้อ", "error");
      return;
    }

    const myOrders = state.orders.filter((o) => o.userId === user.id);
    const myTopups = state.topups.filter((t) => t.userId === user.id);
    const body = document.getElementById("ordersModalBody");

    const ordersHtml =
      myOrders.length === 0
        ? `<div class="empty-state">ยังไม่มีประวัติการซื้อไอดีเกม</div>`
        : myOrders
            .map(
              (o) => `
            <div class="list-card">
              <div class="list-card-head">
                <div>
                  <strong>${escapeHtml(o.productTitle)}</strong>
                  <div style="font-size:0.78rem;color:var(--text-muted);">
                    รหัสออเดอร์: ${escapeHtml(o.id)} • ${formatDate(o.createdAt)}
                  </div>
                </div>
                <span class="status-pill status-completed">ชำระแล้ว ${formatMoney(o.pricePaid)} ฿</span>
              </div>
              <div class="cred-box">${escapeHtml(o.credentials)}</div>
              <div>
                <button type="button" class="btn btn-secondary btn-sm" data-copy="${escapeHtml(
                  o.credentials
                )}">
                  📋 คัดลอกรหัสไอดี
                </button>
              </div>
            </div>
          `
            )
            .join("");

    const topupsHtml =
      myTopups.length === 0
        ? `<div style="font-size:0.86rem;color:var(--text-secondary);">ยังไม่มีรายการแจ้งเติมเงิน</div>`
        : myTopups
            .map((t) => {
              const label =
                t.status === "approved"
                  ? "อนุมัติแล้ว"
                  : t.status === "rejected"
                  ? "ปฏิเสธ"
                  : "รอแอดมินตรวจสลิป";
              return `
                <div class="list-card">
                  <div class="list-card-head">
                    <div>
                      <strong>เติมเครดิต ${formatMoney(t.amount)} ฿</strong>
                      <div style="font-size:0.78rem;color:var(--text-muted);">
                        ${escapeHtml(t.id)} • ${formatDate(t.createdAt)}
                        ${t.note ? ` • ${escapeHtml(t.note)}` : ""}
                      </div>
                    </div>
                    <span class="status-pill status-${t.status}">${label}</span>
                  </div>
                </div>
              `;
            })
            .join("");

    body.innerHTML = `
      <div style="font-weight:700;font-size:1rem;">🎮 ไอดีเกมที่ซื้อแล้ว (${myOrders.length})</div>
      ${ordersHtml}
      <div style="font-weight:700;font-size:1rem;margin-top:12px;">💳 ประวัติการแจ้งเติมเงิน (${myTopups.length})</div>
      ${topupsHtml}
    `;

    body.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.onclick = async () => {
        try {
          await navigator.clipboard.writeText(btn.getAttribute("data-copy"));
          showToast("คัดลอกข้อมูลไอดีเกมแล้ว!", "success");
        } catch {
          showToast("คัดลอกไม่สำเร็จ กรุณาลากคลุมแล้วกด Ctrl+C", "error");
        }
      };
    });

    openModal("ordersModal");
  }

  /* Admin Panel */
  function openAdminModal() {
    const user = getCurrentUser();
    if (!user || user.role !== "admin") {
      showToast("สำหรับเจ้าของร้าน (Admin) เท่านั้น", "error");
      return;
    }
    renderAdminPanel();
    openModal("adminModal");
  }

  function renderAdminPanel() {
    const pendingCount = state.topups.filter((t) => t.status === "pending").length;
    document.getElementById("pendingTopupsBadge").textContent =
      pendingCount > 0 ? `(${pendingCount})` : "";

    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-admin-tab") === currentAdminTab);
    });

    const container = document.getElementById("adminTabContent");
    if (currentAdminTab === "topups") renderAdminTopups(container);
    if (currentAdminTab === "stock") renderAdminStock(container);
    if (currentAdminTab === "products") renderAdminProducts(container);
    if (currentAdminTab === "settings") renderAdminSettings(container);
  }

  function renderAdminTopups(container) {
    if (state.topups.length === 0) {
      container.innerHTML = `<div class="empty-state">ยังไม่มีรายการแจ้งเติมเงินจากลูกค้า</div>`;
      return;
    }

    container.innerHTML = state.topups
      .map((t) => {
        const label =
          t.status === "approved"
            ? "อนุมัติแล้ว"
            : t.status === "rejected"
            ? "ปฏิเสธแล้ว"
            : "รอตรวจสอบ";
        return `
          <div class="list-card" style="margin-bottom:12px;">
            <div class="list-card-head">
              <div>
                <strong>${escapeHtml(t.username)}</strong> แจ้งเติม
                <strong style="color:#22d3ee;">${formatMoney(t.amount)} ฿</strong>
                <div style="font-size:0.78rem;color:var(--text-muted);">
                  ${escapeHtml(t.id)} • ${formatDate(t.createdAt)} ${
                    t.note ? `• หมายเหตุ: ${escapeHtml(t.note)}` : ""
                  }
                </div>
              </div>
              <span class="status-pill status-${t.status}">${label}</span>
            </div>
            ${
              t.slipDataUrl
                ? `<img src="${t.slipDataUrl}" alt="สลิปโอนเงิน" class="slip-preview" />`
                : ""
            }
            ${
              t.status === "pending"
                ? `<div style="display:flex;gap:10px;flex-wrap:wrap;">
                    <button type="button" class="btn btn-success btn-sm" data-approve-topup="${escapeHtml(
                      t.id
                    )}">✅ อนุมัติและเพิ่มเครดิต</button>
                    <button type="button" class="btn btn-danger btn-sm" data-reject-topup="${escapeHtml(
                      t.id
                    )}">❌ ปฏิเสธสลิป</button>
                  </div>`
                : ""
            }
          </div>
        `;
      })
      .join("");

    container.querySelectorAll("[data-approve-topup]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute("data-approve-topup");
        const topup = state.topups.find((t) => t.id === id);
        if (!topup || topup.status !== "pending") return;
        const targetUser = state.users.find((u) => u.id === topup.userId);
        if (targetUser) {
          targetUser.balance = Number((targetUser.balance + topup.amount).toFixed(2));
        }
        topup.status = "approved";
        saveState();
        renderAll();
        renderAdminPanel();
        showToast(`อนุมัติเติมเงิน ${formatMoney(topup.amount)} ฿ ให้ ${topup.username} แล้ว`, "success");
      };
    });

    container.querySelectorAll("[data-reject-topup]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute("data-reject-topup");
        const topup = state.topups.find((t) => t.id === id);
        if (!topup || topup.status !== "pending") return;
        topup.status = "rejected";
        saveState();
        renderAll();
        renderAdminPanel();
        showToast("ปฏิเสธสลิปเรียบร้อยแล้ว");
      };
    });
  }

  function renderAdminStock(container) {
    const productOptions = state.products
      .map((p) => {
        const avail = getAvailableStock(p.id).length;
        return `<option value="${escapeHtml(p.id)}">${escapeHtml(p.title)} (คงเหลือ ${avail})</option>`;
      })
      .join("");

    const availList = state.stockItems.filter((s) => s.status === "available");

    container.innerHTML = `
      <form id="bulkStockForm" class="list-card" style="margin-bottom:16px;">
        <div style="font-weight:700;">➕ เพิ่มสต็อกไอดีเกม (รองรับเพิ่มทีละหลายไอดี)</div>
        <div class="form-group">
          <label class="form-label" for="stockProductSelect">เลือกสินค้า</label>
          <select id="stockProductSelect" class="select">${productOptions}</select>
        </div>
        <div class="form-group">
          <label class="form-label" for="stockLines">ข้อมูลไอดีเกม (1 บรรทัด = 1 ไอดี)</label>
          <textarea
            id="stockLines"
            rows="4"
            class="textarea"
            placeholder="ตัวอย่าง:&#10;ID: user01 | Pass: pass1234 | หมายเหตุ: ไม่ติดเมล&#10;ID: user02 | Pass: pass5678 | หมายเหตุ: เปลี่ยนรหัสได้"
            required
          ></textarea>
        </div>
        <button type="submit" class="btn btn-primary btn-sm" style="align-self:flex-start;">บันทึกเข้าสต็อก</button>
      </form>

      <div style="font-weight:700;margin-bottom:10px;">สต็อกที่พร้อมขายทั้งหมด (${availList.length} ไอดี)</div>
      ${
        availList.length === 0
          ? `<div class="empty-state">ยังไม่มีไอดีในสต็อก</div>`
          : availList
              .map((s) => {
                const prod = state.products.find((p) => p.id === s.productId);
                return `
                  <div class="list-card" style="margin-bottom:8px;">
                    <div class="list-card-head">
                      <strong style="font-size:0.88rem;">${escapeHtml(
                        prod ? prod.title : s.productId
                      )}</strong>
                      <button type="button" class="btn btn-danger btn-sm" data-del-stock="${escapeHtml(
                        s.id
                      )}">ลบ</button>
                    </div>
                    <div class="cred-box">${escapeHtml(s.credentials)}</div>
                  </div>
                `;
              })
              .join("")
      }
    `;

    document.getElementById("bulkStockForm").onsubmit = (e) => {
      e.preventDefault();
      const productId = document.getElementById("stockProductSelect").value;
      const lines = document
        .getElementById("stockLines")
        .value.split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      if (!productId || lines.length === 0) return;
      lines.forEach((cred, idx) => {
        state.stockItems.push({
          id: `stk-${Date.now()}-${idx}`,
          productId,
          credentials: cred,
          status: "available",
          orderId: null,
        });
      });
      saveState();
      renderAll();
      renderAdminPanel();
      showToast(`เพิ่มสต็อกสำเร็จ ${lines.length} ไอดี!`, "success");
    };

    container.querySelectorAll("[data-del-stock]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute("data-del-stock");
        state.stockItems = state.stockItems.filter((s) => s.id !== id);
        saveState();
        renderAll();
        renderAdminPanel();
        showToast("ลบไอดีออกจากสต็อกแล้ว");
      };
    });
  }

  function renderAdminProducts(container) {
    const catOptions = state.categories
      .map((c) => `<option value="${escapeHtml(c.id)}">${c.icon} ${escapeHtml(c.name)}</option>`)
      .join("");

    container.innerHTML = `
      <form id="addProductForm" class="list-card" style="margin-bottom:16px;">
        <div style="font-weight:700;">➕ เพิ่มรายการสินค้าไอดีเกมใหม่</div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="npCategory">หมวดหมู่เกม</label>
            <select id="npCategory" class="select">${catOptions}</select>
          </div>
          <div class="form-group">
            <label class="form-label" for="npBadge">ป้ายกำกับ (เช่น ขายดี, แรร์)</label>
            <input id="npBadge" class="input" placeholder="ขายดี" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="npTitle">ชื่อสินค้า</label>
          <input id="npTitle" class="input" required placeholder="เช่น ไอดี Roblox Blox Fruits เวลตัน" />
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="npPrice">ราคาขาย (บาท)</label>
            <input id="npPrice" type="number" min="1" class="input" required placeholder="199" />
          </div>
          <div class="form-group">
            <label class="form-label" for="npOriginalPrice">ราคาเดิมก่อนลด (ไม่บังคับ)</label>
            <input id="npOriginalPrice" type="number" min="0" class="input" placeholder="299" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="npImageUrl">ลิงก์รูปภาพสินค้า (ไม่บังคับ — เว้นว่างได้)</label>
          <input id="npImageUrl" class="input" placeholder="https://..." />
        </div>
        <div class="form-group">
          <label class="form-label" for="npHighlights">จุดเด่น (คั่นด้วยเครื่องหมาย , )</label>
          <input id="npHighlights" class="input" placeholder="ไม่ติดเมล, เปลี่ยนรหัสได้ 100%, พร้อมส่งทันที" />
        </div>
        <div class="form-group">
          <label class="form-label" for="npDesc">รายละเอียดสินค้า</label>
          <textarea id="npDesc" rows="2" class="textarea" placeholder="รายละเอียดเพิ่มเติมของไอดีเกม"></textarea>
        </div>
        <button type="submit" class="btn btn-primary btn-sm" style="align-self:flex-start;">เพิ่มสินค้าลงหน้าร้าน</button>
      </form>

      <div style="font-weight:700;margin-bottom:10px;">สินค้าทั้งหมดในร้าน (${state.products.length})</div>
      ${state.products
        .map((p) => {
          const avail = getAvailableStock(p.id).length;
          return `
            <div class="list-card" style="margin-bottom:8px;">
              <div class="list-card-head">
                <div>
                  <strong>${escapeHtml(p.title)}</strong>
                  <div style="font-size:0.8rem;color:var(--text-secondary);">
                    ${escapeHtml(getCategory(p.categoryId).shortName)} • ราคา ${formatMoney(
                      p.price
                    )} ฿ • สต็อกพร้อมส่ง ${avail}
                  </div>
                </div>
                <button type="button" class="btn btn-danger btn-sm" data-del-prod="${escapeHtml(
                  p.id
                )}">ลบสินค้า</button>
              </div>
            </div>
          `;
        })
        .join("")}
    `;

    document.getElementById("addProductForm").onsubmit = (e) => {
      e.preventDefault();
      const title = document.getElementById("npTitle").value.trim();
      const price = Number(document.getElementById("npPrice").value);
      const originalPrice = Number(document.getElementById("npOriginalPrice").value) || 0;
      if (!title || price <= 0) return;

      const highlights = document
        .getElementById("npHighlights")
        .value.split(",")
        .map((h) => h.trim())
        .filter(Boolean);

      state.products.unshift({
        id: "prod-" + Date.now(),
        categoryId: document.getElementById("npCategory").value,
        title,
        price,
        originalPrice,
        badge: document.getElementById("npBadge").value.trim(),
        imageUrl: document.getElementById("npImageUrl").value.trim(),
        highlights: highlights.length ? highlights : ["เปลี่ยนรหัสได้ 100%", "ส่งอัตโนมัติทันที"],
        description:
          document.getElementById("npDesc").value.trim() || "ไอดีเกมคุณภาพพร้อมส่งทันทีหลังชำระเงิน",
      });

      saveState();
      renderAll();
      renderAdminPanel();
      showToast("เพิ่มสินค้าใหม่เรียบร้อยแล้ว!", "success");
    };

    container.querySelectorAll("[data-del-prod]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute("data-del-prod");
        state.products = state.products.filter((p) => p.id !== id);
        state.stockItems = state.stockItems.filter((s) => s.productId !== id);
        saveState();
        renderAll();
        renderAdminPanel();
        showToast("ลบสินค้าเรียบร้อยแล้ว");
      };
    });
  }

  function renderAdminSettings(container) {
    const s = state.settings;
    container.innerHTML = `
      <form id="shopSettingsForm" class="list-card" style="gap:12px;">
        <div style="font-weight:700;">⚙️ ตั้งค่าข้อมูลร้านค้าและบัญชี PromptPay</div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="setShopName">ชื่อร้าน</label>
            <input id="setShopName" class="input" value="${escapeHtml(s.shopName)}" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="setPromptpayId">เบอร์พร้อมเพย์ / เลขบัตรประชาชน (รับเงินจริง)</label>
            <input id="setPromptpayId" class="input" value="${escapeHtml(s.promptpayId)}" required />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="setPromptpayName">ชื่อบัญชีรับเงินที่แสดงใต้ QR</label>
          <input id="setPromptpayName" class="input" value="${escapeHtml(s.promptpayName)}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="setTagline">คำโปรยหน้าร้าน</label>
          <input id="setTagline" class="input" value="${escapeHtml(s.tagline)}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="setAnnouncement">แถบประกาศด้านบนสุด</label>
          <input id="setAnnouncement" class="input" value="${escapeHtml(s.announcement)}" />
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="setDiscord">ลิงก์ Discord</label>
            <input id="setDiscord" class="input" value="${escapeHtml(s.discordUrl)}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="setLine">Line ID</label>
            <input id="setLine" class="input" value="${escapeHtml(s.lineId)}" />
          </div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="submit" class="btn btn-primary btn-sm">💾 บันทึกการตั้งค่า</button>
          <button type="button" class="btn btn-danger btn-sm" id="resetDemoBtn">🔄 รีเซ็ตข้อมูลกลับเป็นค่าเริ่มต้น</button>
        </div>
      </form>
    `;

    document.getElementById("shopSettingsForm").onsubmit = (e) => {
      e.preventDefault();
      state.settings.shopName = document.getElementById("setShopName").value.trim();
      state.settings.promptpayId = document.getElementById("setPromptpayId").value.trim();
      state.settings.promptpayName = document.getElementById("setPromptpayName").value.trim();
      state.settings.tagline = document.getElementById("setTagline").value.trim();
      state.settings.announcement = document.getElementById("setAnnouncement").value.trim();
      state.settings.discordUrl = document.getElementById("setDiscord").value.trim();
      state.settings.lineId = document.getElementById("setLine").value.trim();
      saveState();
      renderAll();
      showToast("บันทึกการตั้งค่าร้านเรียบร้อยแล้ว!", "success");
    };

    document.getElementById("resetDemoBtn").onclick = () => {
      if (!confirm("ต้องการรีเซ็ตข้อมูลสินค้า ออเดอร์ และสลิปทั้งหมดกลับเป็นค่าเริ่มต้นหรือไม่?")) {
        return;
      }
      state = clone(window.DEFAULT_SHOP_DATA);
      saveState();
      renderAll();
      renderAdminPanel();
      showToast("รีเซ็ตข้อมูลกลับเป็นค่าเริ่มต้นแล้ว");
    };
  }

  /* Event Bindings */
  function bindEvents() {
    document.getElementById("resetCategoryBtn").onclick = () => {
      selectedCategory = "all";
      renderCategories();
      renderProducts();
    };

    document.getElementById("searchInput").oninput = renderProducts;
    document.getElementById("sortSelect").onchange = renderProducts;
    document.getElementById("inStockOnly").onchange = renderProducts;

    document.getElementById("navTopupBtn").onclick = () => openTopupModal();
    document.getElementById("heroTopupBtn").onclick = () => openTopupModal();
    document.getElementById("navOrdersBtn").onclick = openOrdersModal;
    document.getElementById("heroOrdersBtn").onclick = openOrdersModal;

    document.getElementById("tabLoginBtn").onclick = () => openAuthModal("login");
    document.getElementById("tabRegisterBtn").onclick = () => openAuthModal("register");

    document.getElementById("loginForm").onsubmit = (e) => {
      e.preventDefault();
      const username = document.getElementById("loginUsername").value.trim();
      const password = document.getElementById("loginPassword").value;
      const found = state.users.find(
        (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password
      );
      if (!found) {
        showToast("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง", "error");
        return;
      }
      currentUserId = found.id;
      localStorage.setItem(SESSION_KEY, found.id);
      closeModal("authModal");
      renderAll();
      showToast(`ยินดีต้อนรับคุณ ${found.username}!`, "success");
    };

    document.getElementById("registerForm").onsubmit = (e) => {
      e.preventDefault();
      const username = document.getElementById("regUsername").value.trim();
      const password = document.getElementById("regPassword").value;
      if (state.users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
        showToast("ชื่อผู้ใช้นี้มีคนใช้แล้ว กรุณาใช้ชื่ออื่น", "error");
        return;
      }
      const newUser = {
        id: "user-" + Date.now(),
        username,
        password,
        role: "customer",
        balance: 0,
        createdAt: new Date().toISOString(),
      };
      state.users.push(newUser);
      saveState();
      currentUserId = newUser.id;
      localStorage.setItem(SESSION_KEY, newUser.id);
      closeModal("authModal");
      renderAll();
      showToast("สมัครสมาชิกสำเร็จ! สามารถเติมเงินและสั่งซื้อได้ทันที", "success");
    };

    document.getElementById("topupAmount").oninput = renderPromptPayQR;
    document.querySelectorAll("[data-amount]").forEach((chip) => {
      chip.onclick = () => {
        document.getElementById("topupAmount").value = chip.getAttribute("data-amount");
        renderPromptPayQR();
      };
    });

    document.getElementById("slipFile").onchange = (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        uploadedSlipDataUrl = String(reader.result || "");
        const img = document.getElementById("slipPreviewImg");
        img.src = uploadedSlipDataUrl;
        img.style.display = "block";
      };
      reader.readAsDataURL(file);
    };

    document.getElementById("topupForm").onsubmit = (e) => {
      e.preventDefault();
      const user = getCurrentUser();
      if (!user) return;
      const amount = Number(document.getElementById("topupAmount").value);
      if (!amount || amount < 1) {
        showToast("กรุณากรอกยอดเงินที่ถูกต้อง", "error");
        return;
      }
      if (!uploadedSlipDataUrl) {
        showToast("กรุณาแนบรูปสลิปการโอนเงิน", "error");
        return;
      }
      state.topups.unshift({
        id: "TOP-" + Date.now().toString().slice(-6),
        userId: user.id,
        username: user.username,
        amount,
        note: document.getElementById("slipNote").value.trim(),
        slipDataUrl: uploadedSlipDataUrl,
        status: "pending",
        createdAt: new Date().toISOString(),
      });
      saveState();
      closeModal("topupModal");
      renderAll();
      showToast("ส่งสลิปเรียบร้อยแล้ว! รอแอดมินตรวจสอบและอนุมัติเครดิต", "success");
    };

    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.onclick = () => {
        currentAdminTab = btn.getAttribute("data-admin-tab");
        renderAdminPanel();
      };
    });

    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.onclick = () => closeModal(btn.getAttribute("data-close"));
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.onclick = (e) => {
        if (e.target === backdrop) backdrop.classList.remove("open");
      };
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindEvents();
    renderAll();
  });
})();
