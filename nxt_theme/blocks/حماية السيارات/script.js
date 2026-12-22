(() => {
  /* ═══════════════════════════════════════════════════
     MUBTKIR ERP — CAR CARE WORKSPACE (حماية السيارات)
     Extracted from mu_car_care workspace: حماية السيارات
  ═══════════════════════════════════════════════════ */

  const root = root_element.querySelector("[data-erp-dashboard]");
  const statsSection = root_element.querySelector("[data-stats-section]");
  const quickActions = root_element.querySelector("[data-quick-actions]");
  const content = root_element.querySelector("[data-dashboard-content]");
  const footerEl = root_element.querySelector("[data-dashboard-footer]");

  if (!root || !content) {
    return;
  }

  const langValue =
    window.frappe?.boot?.lang ||
    window.frappe?.boot?.user?.language ||
    document.documentElement.lang ||
    "ar";

  const isArabic = String(langValue).toLowerCase().startsWith("ar");

  root.setAttribute("dir", isArabic ? "rtl" : "ltr");
  root.classList.toggle("erp-dashboard-rtl", isArabic);

  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatNumber(val) {
    const n = Number(val) || 0;
    return n.toLocaleString("en-US");
  }

  async function safeCount(doctype, filters) {
    if (!window.frappe || typeof frappe.call !== "function") {
      return 0;
    }
    try {
      const res = await frappe.call({
        method: "frappe.client.get_count",
        args: { doctype, filters: filters || {} }
      });
      return Number(res && res.message) || 0;
    } catch (e) {
      return 0;
    }
  }

  function openList(doctype) {
    if (!window.frappe || typeof frappe.set_route !== "function") return;
    frappe.set_route("List", doctype);
  }

  function openReport(reportName) {
    if (!window.frappe || typeof frappe.set_route !== "function") return;
    frappe.set_route("query-report", reportName);
  }

  /* =========================================================
     1. بطاقات الإحصائيات (نظرة عامة)
  ========================================================= */

  const statsCards = [
    {
      id: "vehicle-reception",
      icon: "🚗",
      labelAr: "استلام السيارات",
      labelEn: "Vehicle Receptions",
      doctype: "Vehicle Reception"
    },
    {
      id: "customer-vehicle",
      icon: "🚘",
      labelAr: "سيارات العملاء",
      labelEn: "Customer Vehicles",
      doctype: "Customer Vehicle"
    },
    {
      id: "customer",
      icon: "👥",
      labelAr: "العملاء",
      labelEn: "Customers",
      doctype: "Customer"
    },
    {
      id: "sales-invoice",
      icon: "🧾",
      labelAr: "فواتير المبيعات",
      labelEn: "Sales Invoices",
      doctype: "Sales Invoice"
    }
  ];

  /* =========================================================
     2. الاختصارات السريعة (من car_care.json)
  ========================================================= */

  const quickActionButtons = [
    {
      doctype: "Customer Vehicle",
      labelAr: "سيارة جديدة",
      labelEn: "New Vehicle"
    },
    {
      doctype: "Vehicle Reception",
      labelAr: "استلام سيارة",
      labelEn: "Vehicle Reception"
    },
    {
      doctype: "Quotation",
      labelAr: "عرض سعر",
      labelEn: "Quotation"
    },
    {
      doctype: "Sales Invoice",
      labelAr: "فاتورة مبيعات",
      labelEn: "Sales Invoice"
    }
  ];

  /* =========================================================
     3. بطاقات وروابط مساحة العمل (من car_care.json)
  ========================================================= */

  const cards = [
    {
      titleAr: "عمليات حماية السيارات",
      titleEn: "Car Care Operations",
      icon: "🚗",
      items: [
        {
          doctype: "Vehicle Reception",
          icon: "🚗",
          labelAr: "استلام السيارة",
          labelEn: "Vehicle Reception",
          summaryAr: "تسجيل فحص واستلام سيارة العميل والخدمات المطلوبة وحالة المركبة ومتابعة الإنجاز.",
          summaryEn: "Record client vehicle inspection, reception details, requested services, and job status.",
          stepsAr: [
            "اضغط «استلام سيارة جديد»",
            "اختر العميل ثم اختر السيارة المسجلة له",
            "سجل قراءة العداد ومستوى الوقود وحالة الفحص الخارجي",
            "حدد الخدمات وباقات الحماية المطلوبة",
            "احفظ النموذج واطبع سند الاستلام للعميل"
          ],
          stepsEn: [
            "Click «New Vehicle Reception»",
            "Select customer then choose their registered vehicle",
            "Record odometer, fuel level, and exterior inspection",
            "Select requested services and protection packages",
            "Save and print the reception receipt"
          ]
        },
        {
          doctype: "Customer Vehicle",
          icon: "🚘",
          labelAr: "سيارة العميل",
          labelEn: "Customer Vehicle",
          summaryAr: "تسجيل سيارات العملاء وأرقام اللوحات والموديل واللون ورقم الهيكل وربطها بالعميل.",
          summaryEn: "Register customer vehicles, plate numbers, make, model, color, and VIN linked to customer.",
          stepsAr: [
            "اضغط «سيارة عميل جديدة»",
            "اختر العميل المالك للمركبة",
            "أدخل الماركة والموديل ورقم اللوحة واللون ورقم الهيكل",
            "احفظ السجل لاختياره مباشرة عند استلام السيارة"
          ],
          stepsEn: [
            "Click «New Customer Vehicle»",
            "Select the owning customer",
            "Enter make, model, plate number, color, and chassis/VIN",
            "Save record to select it directly in Vehicle Reception"
          ]
        },
        {
          doctype: "Customer",
          icon: "👥",
          labelAr: "العملاء",
          labelEn: "Customers",
          summaryAr: "إدارة ملفات عملاء مركز حماية السيارات وبيانات التواصل والمركبات المرتبطة.",
          summaryEn: "Manage car care center customer profiles, contact details, and linked vehicles.",
          stepsAr: [
            "اضغط «عميل جديد»",
            "أدخل اسم العميل ورقم الجوال ومجموعة العملاء",
            "احفظ السجل لربطه بالمركبات والفواتير"
          ],
          stepsEn: [
            "Click «New Customer»",
            "Enter customer name, mobile number, and customer group",
            "Save record to link with vehicles and invoices"
          ]
        }
      ]
    },
    {
      titleAr: "المبيعات والفوترة",
      titleEn: "Sales & Invoicing",
      icon: "🧾",
      items: [
        {
          doctype: "Sales Invoice",
          icon: "🧾",
          labelAr: "فاتورة مبيعات",
          labelEn: "Sales Invoice",
          summaryAr: "إصدار فواتير المبيعات الضريبية وغير الضريبية لخدمات حماية وعناية السيارات.",
          summaryEn: "Issue tax and non-tax sales invoices for car protection and care services.",
          stepsAr: [
            "اضغط «فاتورة مبيعات جديدة» أو أنشئها من استلام السيارة",
            "راجع العميل والأصناف والأسعار والضريبة",
            "احفظ ثم اعتمد الفاتورة وسجل الدفع"
          ],
          stepsEn: [
            "Click «New Sales Invoice» or create from Vehicle Reception",
            "Review customer, items, rates, and taxes",
            "Save, submit invoice, and record payment"
          ]
        },
        {
          doctype: "Quotation",
          icon: "📋",
          labelAr: "عرض سعر",
          labelEn: "Quotation",
          summaryAr: "إنشاء عروض أسعار احترافية لباقات الحماية والتظليل والعناية بالسيارات.",
          summaryEn: "Create professional quotations for protection packages, tinting, and car care services.",
          stepsAr: [
            "اضغط «عرض سعر جديد»",
            "اختر العميل وأضف باقات وخدمات الحماية",
            "احفظ ثم اعتمد وأرسل العرض للعميل"
          ],
          stepsEn: [
            "Click «New Quotation»",
            "Select customer and add protection packages/services",
            "Save, submit, and share with the customer"
          ]
        },
        {
          doctype: "Sales Order",
          icon: "🛒",
          labelAr: "طلب مبيعات",
          labelEn: "Sales Order",
          summaryAr: "تأكيد طلبات تنفيذ خدمات الحماية ومتابعة التسليم والفوترة.",
          summaryEn: "Confirm car care service orders and track execution and invoicing.",
          stepsAr: [
            "اضغط «طلب مبيعات جديد» أو حوّل عرض السعر",
            "حدد تاريخ التسليم والخدمات المطلوبة",
            "احفظ ثم اعتمد الطلب"
          ],
          stepsEn: [
            "Click «New Sales Order» or convert from Quotation",
            "Set delivery date and requested services",
            "Save and submit the order"
          ]
        }
      ]
    },
    {
      titleAr: "الإعدادات والأصناف",
      titleEn: "Settings & Items",
      icon: "⚙️",
      items: [
        {
          doctype: "Item",
          icon: "📦",
          labelAr: "أصناف وخدمات الحماية",
          labelEn: "Protection Items & Services",
          summaryAr: "تعريف باقات الحماية وأفلام التظليل والنانو سيراميك وخدمات الغسيل والتلميع.",
          summaryEn: "Define protection packages, tinting films, ceramic coatings, and detailing services.",
          stepsAr: [
            "اضغط «صنف جديد»",
            "أدخل كود الصنف واسمه ومجموعة الأصناف",
            "حدد السعر الافتراضي والوحدة واحفظ"
          ],
          stepsEn: [
            "Click «New Item»",
            "Enter item code, name, and item group",
            "Set standard rate and UOM, then save"
          ]
        },
        {
          doctype: "Terms and Conditions",
          icon: "📜",
          labelAr: "الشروط والأحكام",
          labelEn: "Terms and Conditions",
          summaryAr: "إدارة شروط الضمان والاستلام والفوترة المطبوعة في نماذج حماية السيارات.",
          summaryEn: "Manage warranty, reception, and invoicing terms printed on car care documents.",
          stepsAr: [
            "اضغط «شروط وأحكام جديدة»",
            "أدخل العنوان ونص الشروط والأحكام",
            "فعّلها للاستخدام في عروض الأسعار والفواتير ونموذج الاستلام"
          ],
          stepsEn: [
            "Click «New Terms and Conditions»",
            "Enter title and terms text",
            "Enable for use in quotations, invoices, and vehicle reception"
          ]
        }
      ]
    },
    {
      titleAr: "التقارير",
      titleEn: "Reports",
      icon: "📊",
      items: [
        {
          report: "Vehicle Waiting Screen",
          icon: "📺",
          labelAr: "شاشة انتظار العملاء",
          labelEn: "Vehicle Waiting Screen",
          summaryAr: "شاشة عرض للعملاء في صالة الانتظار تُظهر اسم العميل ونوع السيارة وحالة الطلب بألوان واضحة مع تحديث تلقائي.",
          summaryEn: "Customer-facing lounge display showing customer name, vehicle type, and color-coded order status with auto-refresh.",
          stepsAr: [
            "افتح التقرير على شاشة العرض",
            "اضغط زر «وضع الشاشة الكبيرة» لإخفاء القوائم وتكبير الخط",
            "يتم تحديث الحالات تلقائياً كل 30 ثانية"
          ],
          stepsEn: [
            "Open the report on the lounge screen",
            "Click «TV Display Mode» for fullscreen view",
            "Statuses auto-refresh every 30 seconds"
          ]
        },
        {
          report: "Vehicle Reception Summary",
          icon: "📈",
          labelAr: "تقرير متابعة الطلبات والإحصائيات",
          labelEn: "Vehicle Reception Summary",
          summaryAr: "تقرير تفصيلي يعرض إحصائيات الطلبات في الأعلى مع رقم الطلب، التاريخ، العميل، السيارة، الحالة، الخدمات، الموظف المسؤول، وحالة الفوترة.",
          summaryEn: "Detailed operations report with KPI summary cards, order details, selected services, officer, and billing status.",
          stepsAr: [
            "حدد الفترة أو الحالة أو حالة الفوترة",
            "راجع الإحصائيات السريعة أعلى التقرير",
            "افتح أي طلب أو فاتورة مباشرة من الجدول"
          ],
          stepsEn: [
            "Filter by date, status, or billing status",
            "Review top KPI summary cards",
            "Open any reception or invoice directly from the table"
          ]
        },
        {
          report: "Due Maintenance Visits",
          icon: "🛠️",
          labelAr: "تقرير متابعة الصيانة الدورية المستحقة",
          labelEn: "Due Maintenance Visits",
          summaryAr: "متابعة مواعيد الصيانة الدورية المجدولة والمتأخرة للعملاء للتواصل معهم والحفاظ على شروط الضمان.",
          summaryEn: "Track scheduled and overdue customer maintenance visits to follow up and maintain warranty terms.",
          stepsAr: [
            "حدد نطاق التواريخ وحالة الزيارة",
            "تظهر الزيارات المتأخرة باللون الأحمر",
            "تواصل مع العميل عبر رقم الجوال الظاهر في التقرير"
          ],
          stepsEn: [
            "Filter by date range and visit status",
            "Overdue visits are highlighted in red",
            "Contact the customer using the mobile number shown"
          ]
        }
      ]
    }
  ];

  /* =========================================================
     4. العرض (Stats / Quick Actions / Cards / Modal / Footer)
  ========================================================= */

  function renderStats() {
    if (!statsSection) return;
    const title = isArabic ? "نظرة عامة — حماية السيارات" : "Car Care Overview";

    statsSection.innerHTML = `
      <div class="erp-overview-container">
        <h2 class="erp-section-title">${escapeHtml(title)}</h2>
        <div class="erp-stats-grid">
          ${statsCards.map((card, idx) => `
            <div class="erp-stat-card overview-tone-${(idx % 4) + 1}" data-stat-doctype="${escapeHtml(card.doctype)}" style="cursor:pointer;">
              <div class="erp-stat-icon">${escapeHtml(card.icon)}</div>
              <div class="erp-stat-info">
                <div class="erp-stat-value" data-stat-value="${escapeHtml(card.id)}">...</div>
                <div class="erp-stat-label">${escapeHtml(isArabic ? card.labelAr : card.labelEn)}</div>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    `;

    statsCards.forEach((card) => {
      safeCount(card.doctype).then((count) => {
        const el = statsSection.querySelector(`[data-stat-value="${card.id}"]`);
        if (el) el.textContent = formatNumber(count);
      });
    });

    statsSection.addEventListener("click", (event) => {
      const cardEl = event.target.closest("[data-stat-doctype]");
      if (!cardEl) return;
      openList(cardEl.getAttribute("data-stat-doctype"));
    });
  }

  function renderQuickActions() {
    if (!quickActions) return;
    const title = isArabic ? "اختصارات حماية السيارات" : "Car Care Shortcuts";

    quickActions.innerHTML = `
      <h2 class="erp-section-title">${escapeHtml(title)}</h2>
      <div class="erp-quick-grid">
        ${quickActionButtons.map((btn, idx) => `
          <button type="button" class="erp-quick-btn" data-quick-index="${idx}">
            <span class="erp-quick-label">${escapeHtml(isArabic ? btn.labelAr : btn.labelEn)}</span>
          </button>
        `).join("")}
      </div>
    `;

    quickActions.addEventListener("click", (event) => {
      const btnEl = event.target.closest("[data-quick-index]");
      if (!btnEl) return;
      const idx = Number(btnEl.getAttribute("data-quick-index"));
      const btn = quickActionButtons[idx];
      if (btn) openList(btn.doctype);
    });
  }

  function renderCards() {
    const sectionTitle = isArabic ? "حماية وعناية السيارات" : "Car Protection & Care";

    content.innerHTML = `
      <div class="erp-module-section">
        <h2 class="erp-section-title">${escapeHtml(sectionTitle)}</h2>
        <div class="erp-dashboard-grid">
          ${cards.map((card, cardIdx) => `
            <div class="erp-card is-open tone-${cardIdx % 5}">
              <button type="button" class="erp-card-heading" data-card-toggle>
                <span class="erp-icon">${escapeHtml(card.icon)}</span>
                <span class="erp-card-title">${escapeHtml(isArabic ? card.titleAr : card.titleEn)}</span>
                <span class="erp-card-chevron">▾</span>
              </button>
              <div class="erp-card-links">
                ${card.items.map((item, itemIdx) => `
                  <div class="erp-link-row">
                    <button
                      type="button"
                      class="erp-link"
                      data-route-doctype="${escapeHtml(item.doctype || "")}"
                      data-route-report="${escapeHtml(item.report || "")}"
                    >
                      <span class="erp-link-text">${escapeHtml(isArabic ? item.labelAr : item.labelEn)}</span>
                      <span class="erp-link-arrow">${isArabic ? "←" : "→"}</span>
                    </button>
                    <button
                      type="button"
                      class="erp-info-link"
                      data-info-card="${cardIdx}"
                      data-info-item="${itemIdx}"
                    >${isArabic ? "تفاصيل" : "Details"}</button>
                  </div>
                `).join("")}
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    `;

    content.addEventListener("click", (event) => {
      const infoBtn = event.target.closest("[data-info-item]");
      if (infoBtn) {
        const cIdx = Number(infoBtn.getAttribute("data-info-card"));
        const iIdx = Number(infoBtn.getAttribute("data-info-item"));
        const item = cards[cIdx] && cards[cIdx].items[iIdx];
        if (item) openModal(item);
        return;
      }

      const routeBtn = event.target.closest("[data-route-doctype], [data-route-report]");
      if (routeBtn) {
        const reportName = routeBtn.getAttribute("data-route-report");
        if (reportName) {
          openReport(reportName);
        } else {
          openList(routeBtn.getAttribute("data-route-doctype"));
        }
        return;
      }

      const toggleBtn = event.target.closest("[data-card-toggle]");
      if (toggleBtn) {
        const cardEl = toggleBtn.closest(".erp-card");
        if (cardEl) cardEl.classList.toggle("is-open");
      }
    });
  }

  function openModal(item) {
    const existing = document.querySelector(".erp-modal-overlay[data-car-care-modal]");
    if (existing) existing.remove();

    const overlay = document.createElement("div");
    overlay.className = "erp-modal-overlay";
    overlay.setAttribute("data-car-care-modal", "1");
    overlay.setAttribute("dir", isArabic ? "rtl" : "ltr");

    const title = isArabic ? item.labelAr : item.labelEn;
    const summary = isArabic ? item.summaryAr : item.summaryEn;
    const steps = isArabic ? item.stepsAr : item.stepsEn;

    overlay.innerHTML = `
      <div class="erp-modal-box">
        <button type="button" class="erp-modal-close" aria-label="Close">✕</button>
        <div class="erp-modal-header">
          <span class="erp-modal-icon">${escapeHtml(item.icon || "🚗")}</span>
          <h3 class="erp-modal-title">${escapeHtml(title)}</h3>
        </div>
        <p class="erp-modal-summary">${escapeHtml(summary)}</p>
        <button type="button" class="erp-modal-toggle-steps">
          ${isArabic ? "عرض خطوات الاستخدام" : "Show Usage Steps"}
        </button>
        <div class="erp-modal-steps">
          <ol class="erp-modal-steps-list">
            ${steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}
          </ol>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add("is-visible"));

    const closeModal = () => {
      overlay.classList.remove("is-visible");
      setTimeout(() => overlay.remove(), 260);
    };

    overlay.querySelector(".erp-modal-close").addEventListener("click", closeModal);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal();
    });
    overlay.querySelector(".erp-modal-toggle-steps").addEventListener("click", () => {
      overlay.querySelector(".erp-modal-steps").classList.toggle("is-shown");
    });
  }

  function renderFooter() {
    if (!footerEl) return;

    const ts = window.frappe?.boot?.theme_settings || {};
    const phone = ts.phone || "+966126810486";
    const email = ts.email || "sales@mubtkir.com";
    const website = ts.website || "www.mubtkir.com";
    const waDigits = String(phone).replace(/[^0-9]/g, "");
    const webHref = String(website).startsWith("http") ? website : `https://${website}`;

    footerEl.innerHTML = `
      <div class="erp-footer-inner">
        <div class="erp-footer-item">
          <span class="erp-footer-icon">📞</span>
          <span class="erp-footer-label">${isArabic ? "واتساب:" : "WhatsApp:"}</span>
          <a class="erp-footer-link" href="https://wa.me/${escapeHtml(waDigits)}" target="_blank" rel="noopener" dir="ltr">${escapeHtml(phone)}</a>
        </div>
        <span class="erp-footer-sep">|</span>
        <div class="erp-footer-item">
          <span class="erp-footer-icon">✉️</span>
          <span class="erp-footer-label">${isArabic ? "البريد الإلكتروني:" : "Email:"}</span>
          <a class="erp-footer-link" href="mailto:${escapeHtml(email)}" dir="ltr">${escapeHtml(email)}</a>
        </div>
        <span class="erp-footer-sep">|</span>
        <div class="erp-footer-item">
          <span class="erp-footer-icon">🌐</span>
          <span class="erp-footer-label">${isArabic ? "الموقع:" : "Website:"}</span>
          <a class="erp-footer-link" href="${escapeHtml(webHref)}" target="_blank" rel="noopener" dir="ltr">${escapeHtml(website)}</a>
        </div>
      </div>
    `;
  }

  renderStats();
  renderQuickActions();
  renderCards();
  renderFooter();
})();
