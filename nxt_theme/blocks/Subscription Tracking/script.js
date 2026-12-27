(() => {
  /* =========================================================
     MUBTKIR ERP — SUBSCRIPTION TRACKING WORKSPACE
     لوحة تحكم متابعة الاشتراكات — تطبيق mu_company
  ========================================================= */

  const root = root_element.querySelector("[data-erp-dashboard]");
  const cycleSection = root_element.querySelector("[data-purchase-cycle]");
  const statsSection = root_element.querySelector("[data-stats-section]");
  const quickActions = root_element.querySelector("[data-quick-actions]");
  const content = root_element.querySelector("[data-dashboard-content]");
  const footerEl = root_element.querySelector("[data-dashboard-footer]");

  if (!root || !content) return;

  /* =========================================================
     1. LANGUAGE
  ========================================================= */
  const langValue =
    window.frappe?.boot?.lang ||
    window.frappe?.boot?.user?.language ||
    document.documentElement.lang ||
    "en";

  const isArabic = String(langValue).toLowerCase().startsWith("ar");

  root.setAttribute("dir", isArabic ? "rtl" : "ltr");
  root.classList.toggle("erp-dashboard-rtl", isArabic);

  /* =========================================================
     2. HELPERS
  ========================================================= */
  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function formatNumber(value) {
    const num = parseFloat(value) || 0;
    return num.toLocaleString("en-US");
  }

  function safeCount(doctype, filters) {
    return new Promise(resolve => {
      try {
        if (!window.frappe?.call) {
          resolve(0);
          return;
        }
        frappe.call({
          method: "frappe.client.get_count",
          args: { doctype, filters: filters || {} },
          async: true,
          callback: r => resolve(r?.message || 0),
          error: () => resolve(0)
        });
      } catch (e) {
        resolve(0);
      }
    });
  }

  const filteredRoutes = {
    "Expiring Soon": {
      doctype: "Service Subscription",
      filters: { subscription_status: "Expiring Soon" }
    },
    "Pending Activation": {
      doctype: "Service Subscription",
      filters: { subscription_status: "Pending Activation" }
    },
    "Expired Subscriptions": {
      doctype: "Service Subscription",
      filters: { subscription_status: "Expired" }
    }
  };

  function openRoute(name) {
    if (!name) return;
    try {
      const filtered = filteredRoutes[name];
      if (filtered) {
        if (window.frappe) {
          frappe.route_options = { ...filtered.filters };
          frappe.set_route("List", filtered.doctype);
        }
        return;
      }
      if (window.frappe) {
        frappe.route_options = null;
        frappe.set_route("List", name);
      }
    } catch (e) {
      console.error("Subscription Tracking Route Error:", name, e);
    }
  }

  function newDoc(doctype) {
    try {
      if (window.frappe?.new_doc) {
        frappe.new_doc(doctype);
      }
    } catch (e) {
      console.error("Subscription Tracking New Doc Error:", doctype, e);
    }
  }

  /* =========================================================
     3. TRANSLATIONS DICTIONARY
  ========================================================= */
  const arabicFallback = {
    "Your Shortcuts": "اختصاراتك",
    "Subscriptions Management": "إدارة الاشتراكات",
    "Subscriptions & Follow-up": "الاشتراكات والمتابعة",
    "Services & Master Data": "الخدمات والبيانات الأساسية",

    "Service Subscription": "اشتراك الخدمة",
    "Service Subscriptions": "اشتراكات الخدمات",
    "Expiring Soon": "الاشتراكات قريبة الانتهاء",
    "Pending Activation": "الاشتراكات قيد التفعيل",
    "Expired Subscriptions": "الاشتراكات المنتهية",
    "Subscription Service": "خدمات الاشتراكات",
    "Subscription Services": "خدمات الاشتراكات",
    "Customer": "العملاء",
    "Customer Device": "أجهزة العملاء",
    "Activity Name": "أسماء الأنشطة"
  };

  function translate(key) {
    if (!isArabic) return key;
    return arabicFallback[key] || key;
  }

  /* =========================================================
     4. SUBSCRIPTION LIFECYCLE (4 مراحل)
  ========================================================= */
  const cycleCards = [
    {
      step: 1,
      action: "route",
      target: "Subscription Service",
      labelAr: "خدمات الاشتراكات",
      labelEn: "Subscription Services",
      descAr: "تهيئة باقات الخدمات وقواعد الحقول الظاهرة والإلزامية وقوالب رسائل الواتساب.",
      descEn: "Configure service packages, field visibility rules, and WhatsApp message templates."
    },
    {
      step: 2,
      action: "new",
      doctype: "Service Subscription",
      labelAr: "إنشاء اشتراك خدمة",
      labelEn: "New Subscription",
      descAr: "تسجيل اشتراك جديد للعميل وتحديد الخدمة وتواريخ البداية والانتهاء وبيانات الحساب.",
      descEn: "Create a new customer subscription with service type, billing dates, and credentials."
    },
    {
      step: 3,
      action: "route",
      target: "Expiring Soon",
      labelAr: "متابعة القريب انتهاؤها",
      labelEn: "Expiring Soon",
      descAr: "مراجعة الاشتراكات التي اقترب موعد انتهائها وإرسال تذكيرات التجديد للعملاء.",
      descEn: "Review subscriptions nearing expiration and send renewal reminders to customers."
    },
    {
      step: 4,
      action: "route",
      target: "Customer Device",
      labelAr: "أجهزة الدعم والعملاء",
      labelEn: "Customer Devices",
      descAr: "إدارة أجهزة العملاء ومعرفات الدعم عن بُعد (AnyDesk / TeamViewer / RustDesk).",
      descEn: "Manage customer devices and remote support IDs for fast technical assistance."
    }
  ];

  /* =========================================================
     5. SHORTCUTS (4 اختصارات — صف واحد × 4 أعمدة)
  ========================================================= */
  const shortcuts = [
    {
      name: "Service Subscription",
      labelAr: "اشتراكات الخدمات",
      labelEn: "Service Subscriptions",
      target: "Service Subscription"
    },
    {
      name: "Expiring Soon",
      labelAr: "قريبة الانتهاء",
      labelEn: "Expiring Soon",
      target: "Expiring Soon"
    },
    {
      name: "Pending Activation",
      labelAr: "قيد التفعيل",
      labelEn: "Pending Activation",
      target: "Pending Activation"
    },
    {
      name: "Subscription Service",
      labelAr: "خدمات الاشتراكات",
      labelEn: "Subscription Services",
      target: "Subscription Service"
    }
  ];

  /* =========================================================
     6. CARDS & LINKS
  ========================================================= */
  const sections = [
    [
      "Subscriptions Management",
      [
        [
          "Subscriptions & Follow-up",
          "🔄",
          [
            "Service Subscription",
            "Expiring Soon",
            "Pending Activation",
            "Expired Subscriptions"
          ]
        ],
        [
          "Services & Master Data",
          "📦",
          [
            "Subscription Service",
            "Customer",
            "Customer Device",
            "Activity Name"
          ]
        ]
      ]
    ]
  ];

  /* =========================================================
     7. ITEM GUIDANCE & DESCRIPTIONS (Modal details)
  ========================================================= */
  const itemDescriptions = {
    "Service Subscription": {
      icon: "🔄",
      summaryAr: "إدارة اشتراكات الخدمات للعملاء والاشتراكات الداخلية، ومتابعة التواريخ والحالات وإرسال تنبيهات الواتساب.",
      summaryEn: "Manage customer and internal service subscriptions, track dates and statuses, and send WhatsApp alerts.",
      stepsAr: [
        "افتح شاشة «اشتراك الخدمة» واضغط جديد",
        "اختر العميل (أو حدد اشتراك داخلي للشركة) ونوع الخدمة",
        "حدد فترة الاشتراك وتاريخ البداية والانتهاء والمبلغ",
        "أكمل الحقول الظاهرة الخاصة بالخدمة (الحسابات، الدومين، السيرفر، التراخيص)",
        "احفظ السجل وتابع حالته وإشعارات الواتساب"
      ],
      stepsEn: [
        "Open «Service Subscription» and click New",
        "Select Customer (or mark Internal Company) and Service Type",
        "Set billing period, start/end dates, and service amount",
        "Fill in service-specific fields (accounts, domain, VPS, licenses)",
        "Save and monitor status and WhatsApp notifications"
      ]
    },
    "Expiring Soon": {
      icon: "⏳",
      summaryAr: "عرض قائمة الاشتراكات التي اقترب موعد انتهائها للتواصل مع العملاء وتجديدها قبل التوقف.",
      summaryEn: "View subscriptions nearing their end date to contact customers and renew before expiry.",
      stepsAr: [
        "فتح قائمة الاشتراكات المصفاة بحالة «قريب الانتهاء»",
        "مراجعة تواريخ الانتهاء وأرقام التواصل",
        "إرسال رسالة تذكير بالتجديد عبر الواتساب أو تحديث الاشتراك بعد التجديد"
      ],
      stepsEn: [
        "Open the filtered list of «Expiring Soon» subscriptions",
        "Review end dates and customer contact numbers",
        "Send renewal reminders via WhatsApp or renew the subscription"
      ]
    },
    "Pending Activation": {
      icon: "🕒",
      summaryAr: "متابعة الاشتراكات المسجلة التي لا تزال قيد التفعيل واستكمال بيانات التشغيل الخاصة بها.",
      summaryEn: "Track subscriptions currently pending activation and complete their setup details.",
      stepsAr: [
        "فتح قائمة الاشتراكات بحالة «قيد التفعيل»",
        "استكمال بيانات التفعيل والربط المطلوبة للخدمة",
        "تحويل الحالة إلى «نشط» وإرسال رسالة التفعيل للعميل"
      ],
      stepsEn: [
        "Open the filtered list of «Pending Activation» subscriptions",
        "Complete required activation and setup details",
        "Change status to «Active» and notify the customer"
      ]
    },
    "Expired Subscriptions": {
      icon: "⚠️",
      summaryAr: "حصر الاشتراكات المنتهية صلاحيتها لمتابعة إعادة التفعيل أو الإيقاف.",
      summaryEn: "List expired subscriptions for reactivation follow-up or archival.",
      stepsAr: [
        "فتح قائمة الاشتراكات بحالة «منتهي»",
        "مراجعة أسباب عدم التجديد والتواصل مع العميل",
        "تجديد الاشتراك أو تحويله إلى «موقوف» / «ملغي»"
      ],
      stepsEn: [
        "Open the filtered list of «Expired» subscriptions",
        "Review non-renewal reasons and contact the customer",
        "Renew the subscription or update status to Suspended/Cancelled"
      ]
    },
    "Subscription Service": {
      icon: "🧩",
      summaryAr: "تعريف أنواع خدمات الاشتراكات وتحديد الحقول الظاهرة والإلزامية وقوالب رسائل التفعيل والتذكير.",
      summaryEn: "Define subscription service types, dynamic field rules, and activation/reminder WhatsApp templates.",
      stepsAr: [
        "افتح شاشة «خدمات الاشتراكات»",
        "أضف اسم الخدمة والصنف المرتبط وفترة الاشتراك الافتراضية",
        "اضبط قواعد الحقول (ظاهر / إلزامي / مضمّن في رسالة الواتساب)",
        "عدّل قوالب رسائل التفعيل والتذكير واحفظ الخدمة"
      ],
      stepsEn: [
        "Open «Subscription Service»",
        "Set service name, linked item, and default billing period",
        "Configure field rules (visible, mandatory, include in WhatsApp)",
        "Customize activation/reminder templates and save"
      ]
    },
    "Customer": {
      icon: "👥",
      summaryAr: "إدارة ملفات العملاء وبيانات التواصل المرتبطة باشتراكات الخدمات.",
      summaryEn: "Manage customer profiles and contact details linked to service subscriptions.",
      stepsAr: [
        "افتح قائمة «العملاء»",
        "أضف عميلاً جديداً أو حدّث بيانات التواصل والجوال",
        "اربط العميل باشتراكات الخدمات والأجهزة الخاصة به"
      ],
      stepsEn: [
        "Open «Customer» list",
        "Create or update customer contact and mobile details",
        "Link customer to service subscriptions and remote devices"
      ]
    },
    "Customer Device": {
      icon: "💻",
      summaryAr: "تسجيل أجهزة العملاء وبرامج الدعم عن بُعد المرتبطة بها لتسهيل الصيانة والدعم الفني.",
      summaryEn: "Register customer devices and remote support IDs for streamlined technical support.",
      stepsAr: [
        "افتح شاشة «أجهزة العملاء»",
        "اختر العميل وأدخل اسم الجهاز ونوعه",
        "حدد برنامج الدعم عن بُعد (AnyDesk / TeamViewer / RustDesk) ورقم المعرف",
        "احفظ السجل للرجوع إليه عند الدعم الفني"
      ],
      stepsEn: [
        "Open «Customer Device»",
        "Select customer and enter device name and type",
        "Specify remote support program and ID",
        "Save for quick access during support sessions"
      ]
    },
    "Activity Name": {
      icon: "🏷️",
      summaryAr: "إدارة قائمة أسماء الأنشطة التجارية المستخدمة في تصنيف العملاء والاشتراكات.",
      summaryEn: "Manage business activity names used to classify customers and subscriptions.",
      stepsAr: [
        "افتح قائمة «أسماء الأنشطة»",
        "أضف اسم النشاط التجاري الجديد واحفظ السجل"
      ],
      stepsEn: [
        "Open «Activity Name» list",
        "Add and save new business activity names"
      ]
    }
  };

  /* =========================================================
     8. MODAL DIALOG
  ========================================================= */
  function showInfoModal(itemName) {
    const desc = itemDescriptions[itemName];
    const title = isArabic ? (translate(itemName) || itemName) : itemName;
    const summary = desc
      ? (isArabic ? desc.summaryAr : desc.summaryEn)
      : (isArabic ? ("إدارة ومتابعة " + title + " وتنفيذ العمليات المرتبطة بها.") : ("Manage and track " + itemName + "."));
    const rawSteps = desc ? (isArabic ? desc.stepsAr : desc.stepsEn) : null;
    const steps = (Array.isArray(rawSteps) && rawSteps.length > 0)
      ? rawSteps
      : (isArabic
          ? [
              "فتح شاشة " + title,
              "إدخال وتعبئة البيانات الأساسية المطلوبة",
              "مراجعة وتدقيق الحقول والتحقق من صحتها",
              "حفظ السجل واعتماد المستند"
            ]
          : [
              "Open " + itemName,
              "Fill in the required information and fields",
              "Review and verify mandatory values",
              "Save the record"
            ]);

    const overlay = document.createElement("div");
    overlay.className = "erp-modal-overlay";
    overlay.setAttribute("dir", isArabic ? "rtl" : "ltr");

    overlay.innerHTML = `
      <div class="erp-modal-box">
        <button type="button" class="erp-modal-close" data-modal-close>✕</button>
        <div class="erp-modal-header">
          <span class="erp-modal-icon">${desc?.icon || "📄"}</span>
          <h3 class="erp-modal-title">${escapeHtml(title)}</h3>
        </div>
        <p class="erp-modal-summary">${escapeHtml(summary)}</p>

        <div class="erp-modal-steps is-shown" data-modal-steps>
          <ol class="erp-modal-steps-list">
            ${steps.map(s => `<li>${escapeHtml(s)}</li>`).join("")}
          </ol>
        </div>

        <div style="margin-top: 18px;">
          <button
            type="button"
            class="erp-quick-btn"
            data-modal-launch
            style="width: 100%; min-height: 42px;"
          >
            <span class="erp-quick-label">${isArabic ? "فتح الشاشة" : "Open Screen"}</span>
          </button>
        </div>
      </div>
    `;

    root.appendChild(overlay);
    setTimeout(() => overlay.classList.add("is-visible"), 10);

    const closeBtn = overlay.querySelector("[data-modal-close]");
    if (closeBtn) closeBtn.addEventListener("click", () => overlay.remove());

    overlay.addEventListener("click", e => {
      if (e.target === overlay) overlay.remove();
    });

    const launchBtn = overlay.querySelector("[data-modal-launch]");
    if (launchBtn) {
      launchBtn.addEventListener("click", () => {
        overlay.remove();
        openRoute(itemName);
      });
    }
  }

  /* =========================================================
     9. RENDER CYCLE
  ========================================================= */
  function renderCycle() {
    if (!cycleSection) return;

    const cardsHtml = cycleCards.map((card, index) => {
      const title = isArabic ? card.labelAr : card.labelEn;
      const desc = isArabic ? card.descAr : card.descEn;

      return `
        <div class="erp-cycle-item">
          <button
            type="button"
            class="erp-cycle-card cycle-tone-${(index % 4) + 1}"
            data-sub-cycle="${index}"
          >
            <span class="erp-cycle-number">${card.step}</span>
            <span class="erp-cycle-card-title">${escapeHtml(title)}</span>
            <span class="erp-cycle-description">${escapeHtml(desc)}</span>
          </button>
          ${index < cycleCards.length - 1 ? `<span class="erp-cycle-arrow">${isArabic ? "←" : "→"}</span>` : ""}
        </div>
      `;
    }).join("");

    cycleSection.innerHTML = `
      <section class="erp-cycle-container">
        <div class="erp-cycle-grid">
          ${cardsHtml}
        </div>
      </section>
    `;

    cycleSection.addEventListener("click", event => {
      const el = event.target.closest("[data-sub-cycle]");
      if (!el) return;
      const idx = Number(el.getAttribute("data-sub-cycle"));
      const card = cycleCards[idx];
      if (!card) return;

      if (card.action === "new") {
        newDoc(card.doctype);
      } else {
        openRoute(card.target);
      }
    });
  }

  /* =========================================================
     10. RENDER STATS (4 مؤشرات حية للاشتراكات)
  ========================================================= */
  function renderStatsCardHtml(icon, valueText, labelText, toneIndex) {
    const tone = (toneIndex % 4) + 1;
    return `
      <div class="erp-stat-card overview-tone-${tone}">
        <div class="erp-stat-icon">${icon || "📊"}</div>
        <div class="erp-stat-info">
          <span class="erp-stat-value">${escapeHtml(valueText)}</span>
          <span class="erp-stat-label">${escapeHtml(labelText)}</span>
        </div>
      </div>
    `;
  }

  function renderStats() {
    if (!statsSection) return;

    const kpis = [
      {
        icon: "✅",
        labelAr: "الاشتراكات النشطة",
        labelEn: "Active Subscriptions",
        filters: { subscription_status: "Active" }
      },
      {
        icon: "⏳",
        labelAr: "قريبة الانتهاء",
        labelEn: "Expiring Soon",
        filters: { subscription_status: "Expiring Soon" }
      },
      {
        icon: "🕒",
        labelAr: "قيد التفعيل",
        labelEn: "Pending Activation",
        filters: { subscription_status: "Pending Activation" }
      },
      {
        icon: "⚠️",
        labelAr: "الاشتراكات المنتهية",
        labelEn: "Expired Subscriptions",
        filters: { subscription_status: "Expired" }
      }
    ];

    statsSection.innerHTML = `
      <section class="erp-overview-container">
        <h2 class="erp-section-title">${isArabic ? "الإحصائيات" : "Statistics"}</h2>
        <div class="erp-stats-grid" data-sub-stats-grid>
          ${kpis.map((k, idx) => renderStatsCardHtml(k.icon, "0", isArabic ? k.labelAr : k.labelEn, idx)).join("")}
        </div>
      </section>
    `;

    Promise.all(kpis.map(k => safeCount("Service Subscription", k.filters)))
      .then(counts => {
        const grid = statsSection.querySelector("[data-sub-stats-grid]");
        if (!grid) return;
        grid.innerHTML = kpis
          .map((k, idx) =>
            renderStatsCardHtml(
              k.icon,
              formatNumber(counts[idx] || 0),
              isArabic ? k.labelAr : k.labelEn,
              idx
            )
          )
          .join("");
      })
      .catch(() => {});
  }

  /* =========================================================
     11. RENDER SHORTCUTS
  ========================================================= */
  function renderQuickActions() {
    if (!quickActions) return;

    quickActions.innerHTML = `
      <h2 class="erp-section-title">${escapeHtml(isArabic ? "اختصاراتك" : "Your Shortcuts")}</h2>
      <div class="erp-quick-grid">
        ${shortcuts.map((btn, index) => `
          <button
            type="button"
            class="erp-quick-btn"
            data-shortcut-index="${index}"
          >
            <span class="erp-quick-label">${escapeHtml(isArabic ? btn.labelAr : btn.labelEn)}</span>
          </button>
        `).join("")}
      </div>
    `;

    quickActions.addEventListener("click", event => {
      const btnEl = event.target.closest("[data-shortcut-index]");
      if (!btnEl) return;
      const idx = Number(btnEl.getAttribute("data-shortcut-index"));
      const shortcut = shortcuts[idx];
      if (!shortcut) return;
      openRoute(shortcut.target);
    });
  }

  /* =========================================================
     12. RENDER SECTIONS & CARDS
  ========================================================= */
  function renderSections() {
    if (!content) return;

    content.innerHTML = sections.map((sec, secIndex) => {
      const secTitle = translate(sec[0]);
      const cardsHtml = sec[1].map((card, cardIndex) => {
        const cardTitle = card[0];
        const cardIcon = card[1];
        const items = card[2];

        const linksHtml = items.map(item => {
          const detailText = isArabic ? "تفاصيل" : "Details";
          const infoBtn = `<button type="button" class="erp-info-link" data-info-item="${escapeHtml(item)}">${detailText}</button>`;

          return `
            <div class="erp-link-row">
              <button
                type="button"
                class="erp-link"
                data-route-name="${escapeHtml(item)}"
              >
                <span class="erp-link-text">${escapeHtml(translate(item))}</span>
                <span class="erp-link-arrow">${isArabic ? "←" : "→"}</span>
              </button>
              ${infoBtn}
            </div>
          `;
        }).join("");

        return `
          <article
            class="erp-card is-open tone-${(secIndex + cardIndex) % 4}"
            data-erp-card
          >
            <button
              type="button"
              class="erp-card-heading"
              data-card-toggle
              aria-expanded="true"
            >
              <span class="erp-icon">${cardIcon}</span>
              <span class="erp-card-title">${escapeHtml(translate(cardTitle))}</span>
            </button>
            <div class="erp-card-links">
              ${linksHtml}
            </div>
          </article>
        `;
      }).join("");

      return `
        <section class="erp-module-section">
          <h2 class="erp-section-title">${escapeHtml(secTitle)}</h2>
          <div class="erp-dashboard-grid">
            ${cardsHtml}
          </div>
        </section>
      `;
    }).join("");

    content.addEventListener("click", event => {
      const infoBtn = event.target.closest("[data-info-item]");
      if (infoBtn) {
        event.preventDefault();
        event.stopPropagation();
        showInfoModal(infoBtn.dataset.infoItem);
        return;
      }

      const routeBtn = event.target.closest("[data-route-name]");
      if (routeBtn) {
        event.preventDefault();
        openRoute(routeBtn.dataset.routeName);
        return;
      }

      const heading = event.target.closest("[data-card-toggle]");
      if (heading) {
        const cardEl = heading.closest("[data-erp-card]");
        if (!cardEl) return;
        const willOpen = !cardEl.classList.contains("is-open");
        cardEl.classList.toggle("is-open", willOpen);
        heading.setAttribute("aria-expanded", willOpen ? "true" : "false");
      }
    });
  }

  /* =========================================================
     13. RENDER FOOTER
  ========================================================= */
  function renderFooter() {
    if (!footerEl) return;

    const footerData = {
      phone: window.frappe?.boot?.theme_settings?.phone || "+966126810486",
      email: window.frappe?.boot?.theme_settings?.email || "sales@mubtkir.com",
      website: window.frappe?.boot?.theme_settings?.website || "www.mubtkir.com"
    };

    const phoneLabel = isArabic ? "الهاتف الموحد" : "Phone";
    const emailLabel = isArabic ? "البريد الإلكتروني" : "Email";
    const websiteLabel = isArabic ? "الموقع" : "Website";
    const waNumber = String(footerData.phone || "+966126810486").replace(/\D/g, "");

    footerEl.innerHTML = `
      <div class="erp-footer-inner">
        <div class="erp-footer-item">
          <span class="erp-footer-icon">📞</span>
          <span class="erp-footer-label">${escapeHtml(phoneLabel)}:</span>
          <a href="https://wa.me/${waNumber}" class="erp-footer-link" target="_blank" rel="noopener" dir="ltr">${escapeHtml(footerData.phone)}</a>
        </div>
        <span class="erp-footer-sep">|</span>
        <div class="erp-footer-item">
          <span class="erp-footer-icon">✉️</span>
          <span class="erp-footer-label">${escapeHtml(emailLabel)}:</span>
          <a href="mailto:${footerData.email}" class="erp-footer-link">${escapeHtml(footerData.email)}</a>
        </div>
        <span class="erp-footer-sep">|</span>
        <div class="erp-footer-item">
          <span class="erp-footer-icon">🌐</span>
          <span class="erp-footer-label">${escapeHtml(websiteLabel)}:</span>
          <a href="https://${footerData.website}" class="erp-footer-link" target="_blank" rel="noopener">${escapeHtml(footerData.website)}</a>
        </div>
      </div>
    `;
  }

  /* =========================================================
     14. INIT
  ========================================================= */
  try { renderCycle(); } catch (e) { console.error("Subscription Tracking Cycle Error:", e); }
  try { renderStats(); } catch (e) { console.error("Subscription Tracking Stats Error:", e); }
  try { renderQuickActions(); } catch (e) { console.error("Subscription Tracking Shortcuts Error:", e); }
  try { renderSections(); } catch (e) { console.error("Subscription Tracking Sections Error:", e); }
  try { renderFooter(); } catch (e) { console.error("Subscription Tracking Footer Error:", e); }
})();
