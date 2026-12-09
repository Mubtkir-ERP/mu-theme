(function () {
  if (!root_element) return;

  const dashboard = root_element.querySelector("[data-erp-dashboard]");
  const statsSection = root_element.querySelector("[data-stats-section]");
  const quickActions = root_element.querySelector("[data-quick-actions]");
  const content = root_element.querySelector("[data-dashboard-content]");
  const footerEl = root_element.querySelector("[data-dashboard-footer]");

  if (!dashboard || !content) return;

  const langValue =
    (window.frappe && frappe.boot && (frappe.boot.lang || (frappe.boot.user && frappe.boot.user.language))) ||
    document.documentElement.lang ||
    "en";

  const isArabic = String(langValue).toLowerCase().startsWith("ar");

  dashboard.setAttribute("dir", isArabic ? "rtl" : "ltr");
  dashboard.classList.toggle("erp-dashboard-rtl", isArabic);

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function formatNumber(val) {
    const n = Number(val) || 0;
    return n.toLocaleString("en-US");
  }

  async function safeCount(doctype, filters) {
    try {
      const r = await frappe.call({
        method: "frappe.client.get_count",
        args: { doctype, filters: filters || {} },
      });
      return Number(r && r.message) || 0;
    } catch (e) {
      return 0;
    }
  }

  const statsCards = [
    {
      id: "ai-sites",
      icon: "🌐",
      labelAr: "مواقع العملاء",
      labelEn: "Client Sites",
      fetch: () => safeCount("AI Client Site"),
    },
    {
      id: "ai-tasks",
      icon: "🤖",
      labelAr: "المهام الذكية",
      labelEn: "AI Tasks",
      fetch: () => safeCount("AI Task"),
    },
    {
      id: "ai-deployments",
      icon: "🚀",
      labelAr: "عمليات النشر",
      labelEn: "Deployments",
      fetch: () => safeCount("AI Deployment"),
    },
    {
      id: "ai-logs",
      icon: "📜",
      labelAr: "سجل العمليات",
      labelEn: "Action Logs",
      fetch: () => safeCount("AI Action Log"),
    },
  ];

  const shortcuts = [
    {
      name: "AI Creator Chat",
      labelAr: "واجهة المحادثة",
      labelEn: "AI Creator Chat",
      type: "page",
      route: "ai-creator-chat",
    },
    {
      name: "AI Client Site",
      labelAr: "مواقع العملاء",
      labelEn: "AI Client Site",
      type: "doctype",
      doctype: "AI Client Site",
    },
    {
      name: "AI Task",
      labelAr: "المهام الذكية",
      labelEn: "AI Task",
      type: "doctype",
      doctype: "AI Task",
    },
    {
      name: "AI Deployment",
      labelAr: "عمليات النشر",
      labelEn: "AI Deployment",
      type: "doctype",
      doctype: "AI Deployment",
    },
    {
      name: "Remote Import",
      labelAr: "الاستيراد عن بُعد",
      labelEn: "Remote Import",
      type: "page",
      route: "remote-import",
    },
    {
      name: "AI Action Log",
      labelAr: "سجل العمليات",
      labelEn: "AI Action Log",
      type: "doctype",
      doctype: "AI Action Log",
    },
    {
      name: "AI Template",
      labelAr: "قوالب التخصيص",
      labelEn: "AI Template",
      type: "doctype",
      doctype: "AI Template",
    },
  ];

  const cards = [
    {
      titleAr: "التشغيل",
      titleEn: "Operations",
      icon: "🤖",
      items: [
        {
          name: "AI Client Site",
          labelAr: "مواقع العملاء",
          labelEn: "AI Client Site",
          routeType: "List",
          target: "AI Client Site",
          summaryAr: "إدارة حسابات مواقع العملاء وبيانات الاتصال والربط عبر API.",
          summaryEn: "Manage client site accounts, API credentials, and connection status.",
          stepsAr: [
            "أضف موقع العميل وحدد الرابط ومفاتيح API",
            "اختبر الاتصال بالموقع",
            "اربط الموقع بجلسات ومهام الذكاء الاصطناعي",
          ],
          stepsEn: [
            "Add client site URL and API credentials",
            "Test site connectivity",
            "Use site in AI sessions and tasks",
          ],
        },
        {
          name: "AI Session",
          labelAr: "جلسات العمل",
          labelEn: "AI Session",
          routeType: "List",
          target: "AI Session",
          summaryAr: "جلسات العمل الذكية المقفلة على موقع عميل محدد لضمان عزل التعديلات.",
          summaryEn: "Dedicated AI work sessions locked to a single client site.",
          stepsAr: [
            "أنشئ جلسة عمل جديدة",
            "حدد موقع العميل المستهدف",
            "ابدأ المحادثة والتنفيذ ضمن الجلسة",
          ],
          stepsEn: [
            "Create a new AI session",
            "Select the target client site",
            "Run chat and tasks safely inside the session",
          ],
        },
        {
          name: "AI Task",
          labelAr: "المهام الذكية",
          labelEn: "AI Task",
          routeType: "List",
          target: "AI Task",
          summaryAr: "متابعة المهام التي يخططها وينفذها المساعد الذكي واعتمادها قبل التنفيذ.",
          summaryEn: "Track AI-planned tasks, execution plans, and approvals.",
          stepsAr: [
            "استعرض المهمة وخطة العمل المقترحة",
            "راجع التفاصيل والموافقات",
            "اعتمد المهمة للتنفيذ",
          ],
          stepsEn: [
            "Review task and proposed execution plan",
            "Verify scope and approvals",
            "Approve task for execution",
          ],
        },
        {
          name: "AI Deployment",
          labelAr: "عمليات النشر",
          labelEn: "AI Deployment",
          routeType: "List",
          target: "AI Deployment",
          summaryAr: "نشر التخصيصات والتعديلات الموحدة على عدة عملاء مع معاينة التوافق.",
          summaryEn: "Deploy unified customizations across multiple client sites with compatibility checks.",
          stepsAr: [
            "اختر القالب أو التخصيص المطلوب",
            "حدد المواقع المستهدفة",
            "نفّذ معاينة التوافق ثم ابدأ النشر",
          ],
          stepsEn: [
            "Select template or customization",
            "Choose target client sites",
            "Run compatibility check and deploy",
          ],
        },
      ],
    },
    {
      titleAr: "الاستيراد عن بُعد",
      titleEn: "Remote Import",
      icon: "📥",
      items: [
        {
          name: "Remote Import",
          labelAr: "صفحة الاستيراد عن بُعد",
          labelEn: "Remote Import",
          routeType: "Page",
          target: "remote-import",
          summaryAr: "واجهة تفاعلية لاستيراد البيانات عن بُعد (مستند واحد أو متعدد المراحل) من دفترة وقيود وأودو وإكسل مع مطابقة الأصناف والحسابات بالذكاء الاصطناعي.",
          summaryEn: "Interactive page for single or multi-stage remote import from Daftra, Qoyod, Odoo, and Excel with AI entity matching.",
          stepsAr: [
            "اختر موقع العميل والبرنامج المصدر ووضع الاستيراد (مستند واحد أو متعدد)",
            "ارفع الملفات وراجع ربط الأعمدة والقيم الافتراضية",
            "نفّذ المطابقة الذكية للأصناف والحسابات ثم ابدأ الاستيراد",
          ],
          stepsEn: [
            "Select client site, source system, and Single/Multi-Stage mode",
            "Upload files and review field mapping and default values",
            "Run AI entity matching and start the import",
          ],
        },
        {
          name: "AI Remote Import",
          labelAr: "سجلات الاستيراد عن بُعد",
          labelEn: "AI Remote Import",
          routeType: "List",
          target: "AI Remote Import",
          summaryAr: "متابعة جميع عمليات الاستيراد عن بُعد وحالاتها.",
          summaryEn: "Track all remote import jobs and their status.",
          stepsAr: [
            "افتح سجل الاستيراد",
            "تحقق من عدد الصفوف الناجحة والفاشلة",
            "عالج أي أخطاء إن وجدت",
          ],
          stepsEn: [
            "Open remote import record",
            "Check succeeded/failed row counts",
            "Resolve any validation errors",
          ],
        },
        {
          name: "AI Import Log",
          labelAr: "سجل نتائج الاستيراد",
          labelEn: "AI Import Log",
          routeType: "List",
          target: "AI Import Log",
          summaryAr: "سجل تفصيلي لنتائج وإحصائيات كل عملية استيراد.",
          summaryEn: "Detailed log of import results and statistics.",
          stepsAr: [
            "ابحث برقم العملية",
            "راجع ملخص النتائج والأخطاء",
          ],
          stepsEn: [
            "Filter by import job",
            "Review detailed results and error logs",
          ],
        },
        {
          name: "AI Import Mapping",
          labelAr: "خرائط ربط الأعمدة",
          labelEn: "AI Import Mapping",
          routeType: "List",
          target: "AI Import Mapping",
          summaryAr: "خرائط ربط الأعمدة المحفوظة لإعادة استخدامها في الاستيراد المتكرر.",
          summaryEn: "Saved column mapping templates for recurring imports.",
          stepsAr: [
            "أنشئ أو عدّل خريطة الربط",
            "اربط أعمدة الملف بحقول النظام",
          ],
          stepsEn: [
            "Create or edit mapping template",
            "Map spreadsheet columns to DocType fields",
          ],
        },
        {
          name: "AI Import Alias",
          labelAr: "قاموس المطابقة الذكية",
          labelEn: "AI Import Alias",
          routeType: "List",
          target: "AI Import Alias",
          summaryAr: "حفظ مطابقات الأصناف والحسابات والعملاء والموردين المعتمدة بالذكاء الاصطناعي لإعادة استخدامها تلقائياً.",
          summaryEn: "Saved AI/manual entity mappings (Items, Accounts, Customers, Suppliers) reused automatically in future imports.",
          stepsAr: [
            "استعرض المطابقات المحفوظة لكل عميل",
            "عدّل أي مطابقة يدوياً عند الحاجة",
          ],
          stepsEn: [
            "Review saved entity aliases per client site",
            "Edit or update any alias mapping as needed",
          ],
        },
      ],
    },
    {
      titleAr: "التدقيق والمراجعة",
      titleEn: "Audit & Review",
      icon: "🛡️",
      items: [
        {
          name: "AI Action Log",
          labelAr: "سجل العمليات",
          labelEn: "AI Action Log",
          routeType: "List",
          target: "AI Action Log",
          summaryAr: "سجل تدقيق شامل لكل عملية نُفّذت على حسابات العملاء عبر المنصة.",
          summaryEn: "Complete audit trail of every action executed on client sites.",
          stepsAr: [
            "اختر الموقع أو المستخدم",
            "راجع تفاصيل العملية والوقت والنتيجة",
          ],
          stepsEn: [
            "Filter by site or user",
            "Inspect action payload, timestamp, and outcome",
          ],
        },
      ],
    },
    {
      titleAr: "مكتبة القوالب",
      titleEn: "Template Library",
      icon: "🧩",
      items: [
        {
          name: "AI Template",
          labelAr: "قوالب التخصيص",
          labelEn: "AI Template",
          routeType: "List",
          target: "AI Template",
          summaryAr: "مكتبة التخصيصات والقوالب الملتقطة من العملاء بنسخ مؤرّخة.",
          summaryEn: "Versioned library of customizations captured from client sites.",
          stepsAr: [
            "استعرض القوالب المتوفرة",
            "راجع النسخة والمحتوى",
            "انشر القالب على المواقع المطلوبة",
          ],
          stepsEn: [
            "Browse saved templates",
            "Review version and contents",
            "Deploy template to target sites",
          ],
        },
      ],
    },
    {
      titleAr: "الإعدادات",
      titleEn: "Settings",
      icon: "⚙️",
      items: [
        {
          name: "AI Settings",
          labelAr: "إعدادات AI Creator",
          labelEn: "AI Settings",
          routeType: "Form",
          target: "AI Settings",
          hideDetails: true,
          summaryAr: "ضبط مزوّد الذكاء الاصطناعي ومفاتيح الربط وسياسات المخاطر.",
          summaryEn: "Configure AI model provider, API keys, and risk policies.",
          stepsAr: [
            "حدد مزوّد النموذج",
            "أدخل مفاتيح API وسياسات الاعتماد",
            "احفظ الإعدادات",
          ],
          stepsEn: [
            "Select AI model provider",
            "Enter API keys and approval policies",
            "Save settings",
          ],
        },
      ],
    },
  ];

  function openItemRoute(item) {
    if (!window.frappe || !frappe.set_route) return;
    if (item.routeType === "Page") {
      frappe.set_route(item.target);
    } else if (item.routeType === "Form") {
      frappe.set_route("Form", item.target, item.target);
    } else {
      frappe.set_route("List", item.target);
    }
  }

  function showInfoModal(item) {
    const existing = dashboard.querySelector(".erp-modal-overlay") || document.querySelector(".erp-modal-overlay");
    if (existing) existing.remove();

    const title = isArabic ? item.labelAr : item.labelEn;
    const summary = isArabic ? item.summaryAr : item.summaryEn;
    const steps = (isArabic ? item.stepsAr : item.stepsEn) || [];

    const overlay = document.createElement("div");
    overlay.className = "erp-modal-overlay";
    overlay.setAttribute("dir", isArabic ? "rtl" : "ltr");

    overlay.innerHTML = `
      <div class="erp-modal-box">
        <button type="button" class="erp-modal-close" data-modal-close aria-label="${isArabic ? "إغلاق" : "Close"}">✕</button>
        <div class="erp-modal-header">
          <span class="erp-modal-icon">${item.icon || "🤖"}</span>
          <h3 class="erp-modal-title">${escapeHtml(title)}</h3>
        </div>
        <p class="erp-modal-summary">${escapeHtml(summary)}</p>

        <div class="erp-modal-steps is-shown" data-modal-steps>
          <ol class="erp-modal-steps-list">
            ${steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}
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

    dashboard.appendChild(overlay);
    setTimeout(() => overlay.classList.add("is-visible"), 10);

    const closeModal = () => {
      overlay.classList.remove("is-visible");
      setTimeout(() => overlay.remove(), 280);
    };

    const closeBtn = overlay.querySelector("[data-modal-close]");
    if (closeBtn) closeBtn.addEventListener("click", closeModal);

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal();
    });

    const launchBtn = overlay.querySelector("[data-modal-launch]");
    if (launchBtn) {
      launchBtn.addEventListener("click", () => {
        closeModal();
        openItemRoute(item);
      });
    }
  }

  function renderStats() {
    if (!statsSection) return;
    const htmlCards = statsCards
      .map(
        (c, idx) => `
      <div class="erp-stat-card overview-tone-${idx + 1}">
        <div class="erp-stat-icon">${c.icon}</div>
        <div class="erp-stat-info">
          <span class="erp-stat-value" data-ai-stat="${c.id}">0</span>
          <span class="erp-stat-label">${escapeHtml(isArabic ? c.labelAr : c.labelEn)}</span>
        </div>
      </div>`
      )
      .join("");

    statsSection.innerHTML = `
      <section class="erp-overview-container">
        <h2 class="erp-section-title">${isArabic ? "الإحصائيات" : "Statistics"}</h2>
        <div class="erp-stats-grid">${htmlCards}</div>
      </section>
    `;

    statsCards.forEach((c) => {
      Promise.resolve()
        .then(() => c.fetch())
        .then((val) => {
          const el = statsSection.querySelector(`[data-ai-stat="${c.id}"]`);
          if (el) el.textContent = formatNumber(val);
        })
        .catch(() => {});
    });
  }

  function renderShortcuts() {
    if (!quickActions) return;
    quickActions.innerHTML = `
      <h2 class="erp-section-title">${escapeHtml(isArabic ? "اختصاراتك" : "Your Shortcuts")}</h2>
      <div class="erp-quick-grid">
        ${shortcuts
          .map(
            (btn, idx) => `
          <button type="button" class="erp-quick-btn" data-ai-shortcut="${idx}">
            <span class="erp-quick-label">${escapeHtml(isArabic ? btn.labelAr : btn.labelEn)}</span>
          </button>`
          )
          .join("")}
      </div>
    `;

    quickActions.querySelectorAll("[data-ai-shortcut]").forEach((el) => {
      el.addEventListener("click", function () {
        const idx = Number(el.getAttribute("data-ai-shortcut"));
        const sc = shortcuts[idx];
        if (!sc || !window.frappe || !frappe.set_route) return;
        if (sc.type === "page") {
          frappe.set_route(sc.route);
        } else {
          frappe.set_route("List", sc.doctype);
        }
      });
    });
  }

  function renderCards() {
    if (!content) return;
    const cardsHtml = cards
      .map(
        (card, cIdx) => `
      <article class="erp-card tone-${cIdx % 5}" data-erp-card>
        <div class="erp-card-heading">
          <span class="erp-icon" aria-hidden="true">${card.icon}</span>
          <span class="erp-card-title">${escapeHtml(isArabic ? card.titleAr : card.titleEn)}</span>
        </div>
        <div class="erp-card-links">
          ${card.items
            .map(
              (item, iIdx) => `
            <div class="erp-link-row">
              <button type="button" class="erp-link" data-ai-card="${cIdx}" data-ai-item="${iIdx}">
                <span class="erp-link-text">${escapeHtml(isArabic ? item.labelAr : item.labelEn)}</span>
                <span class="erp-link-arrow" aria-hidden="true">${isArabic ? "←" : "→"}</span>
              </button>
              ${
                item.hideDetails
                  ? ""
                  : `<button type="button" class="erp-info-link" data-ai-info-card="${cIdx}" data-ai-info-item="${iIdx}">${isArabic ? "تفاصيل" : "Details"}</button>`
              }
            </div>`
            )
            .join("")}
        </div>
      </article>`
      )
      .join("");

    content.innerHTML = `
      <section class="erp-module-section">
        <h2 class="erp-section-title">${escapeHtml(isArabic ? "الوحدات والعمليات" : "Modules & Operations")}</h2>
        <div class="erp-dashboard-grid">${cardsHtml}</div>
      </section>
    `;

    content.querySelectorAll("[data-ai-card]").forEach((btn) => {
      btn.addEventListener("click", function () {
        const cIdx = Number(btn.getAttribute("data-ai-card"));
        const iIdx = Number(btn.getAttribute("data-ai-item"));
        const item = cards[cIdx] && cards[cIdx].items[iIdx];
        if (item) openItemRoute(item);
      });
    });

    content.querySelectorAll("[data-ai-info-card]").forEach((btn) => {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        const cIdx = Number(btn.getAttribute("data-ai-info-card"));
        const iIdx = Number(btn.getAttribute("data-ai-info-item"));
        const item = cards[cIdx] && cards[cIdx].items[iIdx];
        if (item) showInfoModal({ ...item, icon: cards[cIdx].icon });
      });
    });
  }

  function renderFooter() {
    if (!footerEl) return;
    const ts = (window.frappe && frappe.boot && frappe.boot.theme_settings) || {};
    const phone = ts.phone || "+966126810486";
    const email = ts.email || "sales@mubtkir.com";
    const website = ts.website || "www.mubtkir.com";
    const waNumber = String(phone).replace(/\D/g, "");
    const webHref = website.startsWith("http") ? website : `https://${website}`;

    const phoneLabel = isArabic ? "الهاتف الموحد" : "Phone";
    const emailLabel = isArabic ? "البريد الإلكتروني" : "Email";
    const websiteLabel = isArabic ? "الموقع" : "Website";

    footerEl.innerHTML = `
      <div class="erp-footer-inner">
        <div class="erp-footer-item">
          <span class="erp-footer-icon">📞</span>
          <span class="erp-footer-label">${escapeHtml(phoneLabel)}:</span>
          <a href="https://wa.me/${waNumber}" class="erp-footer-link" target="_blank" rel="noopener" dir="ltr">${escapeHtml(phone)}</a>
        </div>
        <span class="erp-footer-sep">|</span>
        <div class="erp-footer-item">
          <span class="erp-footer-icon">✉️</span>
          <span class="erp-footer-label">${escapeHtml(emailLabel)}:</span>
          <a href="mailto:${escapeHtml(email)}" class="erp-footer-link">${escapeHtml(email)}</a>
        </div>
        <span class="erp-footer-sep">|</span>
        <div class="erp-footer-item">
          <span class="erp-footer-icon">🌐</span>
          <span class="erp-footer-label">${escapeHtml(websiteLabel)}:</span>
          <a href="${escapeHtml(webHref)}" class="erp-footer-link" target="_blank" rel="noopener">${escapeHtml(website)}</a>
        </div>
      </div>
    `;
  }

  renderStats();
  renderShortcuts();
  renderCards();
  renderFooter();
})();
