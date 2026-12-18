(function () {
  if (!root_element) return;

  const dashboard = root_element.querySelector("[data-erp-dashboard]");
  const cycleSection = root_element.querySelector("[data-purchase-cycle]");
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

  function formatCurrency(val) {
    const n = Number(val) || 0;
    return n.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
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

  async function fetchMarketingStats() {
    try {
      const r = await frappe.call({
        method: "ai_marketing.api.get_marketing_dashboard_stats",
      });
      if (r && r.message) return r.message;
    } catch (e) {
      // Fallback to direct counts if API is unavailable
    }

    const [
      activeBrands,
      pendingApproval,
      publishedContent,
      newOpportunities,
      competitorComparisons,
      agentRuns24h,
      leads30d,
    ] = await Promise.all([
      safeCount("Brand Market Profile", { is_active: 1 }),
      safeCount("Marketing Content", { status: "Pending Human Approval" }),
      safeCount("Marketing Content", { status: "Published" }),
      safeCount("Marketing Opportunity", { status: "New" }),
      safeCount("Competitor Comparison"),
      safeCount("Marketing Agent Log"),
      safeCount("Lead"),
    ]);

    return {
      active_brands: activeBrands,
      pending_approval_content: pendingApproval,
      published_content: publishedContent,
      new_opportunities: newOpportunities,
      competitor_comparisons: competitorComparisons,
      agent_runs_24h: agentRuns24h,
      leads_30d: leads30d,
      attributed_sales_total: 0,
    };
  }

  const cycleSteps = [
    {
      step: "1",
      labelAr: "الهوية والفحص الذكي",
      labelEn: "Brand & AI Audit",
      descAr: "تهيئة ملف العلامة التجارية وتشغيل الفحص",
      descEn: "Configure brand profile & run Agent-01 audit",
      routeType: "List",
      target: "Brand Market Profile",
    },
    {
      step: "2",
      labelAr: "الفرص والمنافسون",
      labelEn: "Trends & Competitors",
      descAr: "رصد الترندات ومقارنة أسعار المنافسين",
      descEn: "Track market trends & competitor pricing",
      routeType: "List",
      target: "Marketing Opportunity",
    },
    {
      step: "3",
      labelAr: "المحتوى والاعتماد",
      labelEn: "Content & Approval",
      descAr: "إنتاج المحتوى واعتماده قبل النشر",
      descEn: "Review, approve & publish marketing content",
      routeType: "List",
      target: "Marketing Content",
    },
    {
      step: "4",
      labelAr: "العائد والعمولات",
      labelEn: "ROI & Revenue Share",
      descAr: "احتساب المبيعات المنسوبة وتسوية النسبة",
      descEn: "Measure attributed sales & revenue share",
      routeType: "List",
      target: "Marketing Revenue Share",
    },
  ];

  const statsCards = [
    {
      id: "mkt-active-brands",
      key: "active_brands",
      icon: "🏷️",
      labelAr: "العلامات النشطة",
      labelEn: "Active Brands",
      routeType: "List",
      target: "Brand Market Profile",
      filters: { is_active: 1 },
    },
    {
      id: "mkt-pending-approval",
      key: "pending_approval_content",
      icon: "⏳",
      labelAr: "محتوى بانتظار الاعتماد",
      labelEn: "Pending Approval",
      routeType: "List",
      target: "Marketing Content",
      filters: { status: "Pending Human Approval" },
    },
    {
      id: "mkt-published",
      key: "published_content",
      icon: "📣",
      labelAr: "المحتوى المنشور",
      labelEn: "Published Content",
      routeType: "List",
      target: "Marketing Content",
      filters: { status: "Published" },
    },
    {
      id: "mkt-new-opps",
      key: "new_opportunities",
      icon: "🔥",
      labelAr: "فرص تسويقية جديدة",
      labelEn: "New Opportunities",
      routeType: "List",
      target: "Marketing Opportunity",
      filters: { status: "New" },
    },
    {
      id: "mkt-competitors",
      key: "competitor_comparisons",
      icon: "⚖️",
      labelAr: "مقارنات المنافسين",
      labelEn: "Competitor Audits",
      routeType: "List",
      target: "Competitor Comparison",
    },
    {
      id: "mkt-agent-runs",
      key: "agent_runs_24h",
      icon: "🤖",
      labelAr: "مهام الوكلاء (24 ساعة)",
      labelEn: "Agent Runs (24h)",
      routeType: "List",
      target: "Marketing Agent Log",
    },
    {
      id: "mkt-leads-30d",
      key: "leads_30d",
      icon: "🧲",
      labelAr: "العملاء المحتملون (30 يوم)",
      labelEn: "Leads (30 Days)",
      routeType: "List",
      target: "Lead",
    },
    {
      id: "mkt-attributed-sales",
      key: "attributed_sales_total",
      icon: "💰",
      labelAr: "المبيعات المنسوبة للتسويق",
      labelEn: "Attributed Sales",
      isCurrency: true,
      routeType: "List",
      target: "Marketing Revenue Share",
    },
  ];

  const shortcuts = [
    {
      name: "Brand Market Profile",
      labelAr: "ملف الهوية والسوق",
      labelEn: "Brand Market Profile",
      routeType: "List",
      target: "Brand Market Profile",
    },
    {
      name: "Marketing Content",
      labelAr: "المحتوى التسويقي",
      labelEn: "Marketing Content",
      routeType: "List",
      target: "Marketing Content",
    },
    {
      name: "Marketing Opportunity",
      labelAr: "الفرص التسويقية والترندات",
      labelEn: "Marketing Opportunity",
      routeType: "List",
      target: "Marketing Opportunity",
    },
    {
      name: "Competitor Comparison",
      labelAr: "مقارنة المنافسين والأسعار",
      labelEn: "Competitor Comparison",
      routeType: "List",
      target: "Competitor Comparison",
    },
    {
      name: "Marketing Prospect",
      labelAr: "العملاء المحتملون (استقطاب B2B)",
      labelEn: "B2B Prospects",
      routeType: "List",
      target: "Marketing Prospect",
    },
    {
      name: "Employee",
      labelAr: "شاشة الموظفين",
      labelEn: "Employees",
      routeType: "List",
      target: "Employee",
    },
    {
      name: "Marketing Revenue Share",
      labelAr: "تسوية نسبة المبيعات",
      labelEn: "Marketing Revenue Share",
      routeType: "List",
      target: "Marketing Revenue Share",
    },
    {
      name: "Marketing Agent Log",
      labelAr: "سجل مهام الوكلاء",
      labelEn: "Marketing Agent Log",
      routeType: "List",
      target: "Marketing Agent Log",
    },
    {
      name: "AI Agents Activity Report",
      labelAr: "تقرير أداء ومهام الوكلاء",
      labelEn: "AI Agents Activity Report",
      routeType: "Report",
      target: "AI Agents Activity Report",
    },
    {
      name: "AI Marketing Settings",
      labelAr: "إعدادات التسويق الذكي",
      labelEn: "AI Marketing Settings",
      routeType: "List",
      target: "AI Marketing Settings",
    },
  ];

  const cards = [
    {
      titleAr: "الهوية والسوق والمنافسون",
      titleEn: "Brand, Market & Competitors",
      icon: "🎯",
      items: [
        {
          name: "Brand Market Profile",
          labelAr: "ملف الهوية والسوق",
          labelEn: "Brand Market Profile",
          routeType: "List",
          target: "Brand Market Profile",
          summaryAr: "إدارة ملف العلامة التجارية، اللهجة السعودية، الحسابات الاجتماعية، وتشغيل الفحص الذكي (Agent-01).",
          summaryEn: "Manage brand identity, Saudi dialect voice, social links, and trigger Agent-01 discovery audit.",
          stepsAr: [
            "أنشئ ملف الهوية وحدد الشركة ومصدر البيانات",
            "أضف روابط التواصل الاجتماعي والكلمات الممنوعة",
            "اضغط تشغيل الفحص والتأسيس (Agent-01)",
          ],
          stepsEn: [
            "Create Brand Market Profile and select data source mode",
            "Add social links, target audience, and compliance rules",
            "Run Discovery & Audit (Agent-01)",
          ],
        },
        {
          name: "Marketing Opportunity",
          labelAr: "الفرص التسويقية والترندات",
          labelEn: "Marketing Opportunity",
          routeType: "List",
          target: "Marketing Opportunity",
          summaryAr: "فرص وترندات السوق المرصودة تلقائياً من الوكلاء لتحويلها إلى حملات ومحتوى تسويقي.",
          summaryEn: "Market opportunities and trends scouted by AI agents ready for content conversion.",
          stepsAr: [
            "راجع الفرص الجديدة حسب الأولوية",
            "اقبل الفرصة المناسبة أو استبعدها",
            "حوّل الفرصة إلى محتوى تسويقي",
          ],
          stepsEn: [
            "Review new opportunities sorted by urgency",
            "Accept or dismiss opportunities",
            "Convert accepted opportunities into Marketing Content",
          ],
        },
        {
          name: "Competitor Comparison",
          labelAr: "مقارنة المنافسين والأسعار",
          labelEn: "Competitor Comparison",
          routeType: "List",
          target: "Competitor Comparison",
          summaryAr: "مصفوفة مقارنة الأسعار والخدمات والمزايا التنافسية مقابل المنافسين في السوق.",
          summaryEn: "Structured pricing, product, and competitive positioning comparison matrix.",
          stepsAr: [
            "اختر الصنف أو الخدمة لدينا",
            "استعرض أسعار المنافسين ومزايانا التنافسية",
            "راجع التوصية الاستراتيجية للتسعير",
          ],
          stepsEn: [
            "Select product or service",
            "Review competitor prices and advantages",
            "Apply overall pricing & positioning recommendation",
          ],
        },
        {
          name: "Marketing Prospect",
          labelAr: "العملاء المحتملون (استقطاب B2B)",
          labelEn: "B2B Prospects",
          routeType: "List",
          target: "Marketing Prospect",
          summaryAr: "إدارة عملاء الاستقطاب B2B (خرائط جوجل، Apollo، البحث) بحقول منفصلة للتواصل وحسابات التواصل قبل التحويل إلى Lead.",
          summaryEn: "Manage B2B prospects with structured contact, Google Maps, and social fields before converting to Lead.",
          stepsAr: [
            "استعرض العملاء المضافين من بندر (Agent-17)",
            "افرز حسب المدينة أو هل يوجد موقع أو الخدمة المناسبة",
            "اضغط تحويل إلى Lead في النظام للعميل الجاهز",
          ],
          stepsEn: [
            "Review prospects gathered by Bandar (Agent-17)",
            "Filter by city, website presence, or recommended service",
            "Click Convert to ERPNext Lead when ready",
          ],
        },
      ],
    },
    {
      titleAr: "إنتاج ونشر المحتوى",
      titleEn: "Content & Campaigns",
      icon: "📣",
      items: [
        {
          name: "Marketing Content",
          labelAr: "المحتوى التسويقي",
          labelEn: "Marketing Content",
          routeType: "List",
          target: "Marketing Content",
          summaryAr: "إدارة مسودات المنشورات والمقالات والريلز، والموافقة اليدوية قبل النشر عبر القنوات.",
          summaryEn: "Manage social posts, SEO articles, video scripts, and manual approval before publishing.",
          stepsAr: [
            "راجع المحتوى ذو الحالة: بانتظار الموافقة اليدوية",
            "تحقق من النص والصورة أو سكربت الفيديو",
            "اضغط اعتماد للنشر ليقوم الوكيل بجدولته ونشره",
          ],
          stepsEn: [
            "Open items in Pending Human Approval status",
            "Review copy, media brief, or video script",
            "Click Approve for Publishing to release to Agent-07",
          ],
        },
        {
          name: "Campaign",
          labelAr: "الحملات التسويقية",
          labelEn: "Campaign",
          routeType: "List",
          target: "Campaign",
          summaryAr: "ربط المحتوى والفرص التسويقية بحملات ERPNext لتتبع الأداء والعائد.",
          summaryEn: "Link marketing content and opportunities with ERPNext Campaigns for attribution.",
          stepsAr: [
            "أنشئ أو اختر الحملة التسويقية",
            "اربط المحتوى التسويقي بالحملة ووسم UTM",
          ],
          stepsEn: [
            "Create or open an ERPNext Campaign",
            "Link Marketing Content and UTM tags for tracking",
          ],
        },
        {
          name: "Lead",
          labelAr: "العملاء المحتملون",
          labelEn: "Leads",
          routeType: "List",
          target: "Lead",
          summaryAr: "متابعة العملاء المحتملين الناتجين عن الحملات التسويقية ووكلاء التواصل.",
          summaryEn: "Track leads captured from marketing campaigns and AI agents.",
          stepsAr: [
            "استعرض العملاء المحتملين الجدد",
            "تابع حالة التحويل والمصدر التسويقي",
          ],
          stepsEn: [
            "Review newly captured leads",
            "Track source attribution and conversion status",
          ],
        },
      ],
    },
    {
      titleAr: "الأداء والعمولات والتقارير",
      titleEn: "Performance, Revenue & Reports",
      icon: "📊",
      items: [
        {
          name: "Marketing Revenue Share",
          labelAr: "تسوية نسبة المبيعات",
          labelEn: "Marketing Revenue Share",
          routeType: "List",
          target: "Marketing Revenue Share",
          summaryAr: "احتساب المبيعات المنسوبة للتسويق والنمو فوق خط الأساس وحساب مبلغ العمولة.",
          summaryEn: "Calculate attributed/incremental sales from invoices and marketing commission.",
          stepsAr: [
            "حدد العلامة التجارية والفترة الزمنية وطريقة الاحتساب",
            "اضغط إعادة الحساب من فواتير المبيعات",
            "راجع مبلغ العمولة ثم اعتمد المستند",
          ],
          stepsEn: [
            "Select brand, date range, and calculation method",
            "Click Recalculate from Sales Invoices",
            "Verify commission amount and submit",
          ],
        },
        {
          name: "Marketing Agent Log",
          labelAr: "سجل مهام الوكلاء",
          labelEn: "Marketing Agent Log",
          routeType: "List",
          target: "Marketing Agent Log",
          summaryAr: "سجل تنفيذي لكل مهام وكلاء الذكاء الاصطناعي وعدد العناصر المعالجة وحالة التنفيذ.",
          summaryEn: "Execution log of all AI marketing agents, items processed, and n8n run IDs.",
          stepsAr: [
            "تصفح السجل حسب الوكيل أو الحالة",
            "راجع ملخص التنفيذ ومعرّف n8n",
          ],
          stepsEn: [
            "Filter logs by agent or status",
            "Inspect execution summary and n8n execution ID",
          ],
        },
        {
          name: "AI Agents Activity Report",
          labelAr: "تقرير أداء ومهام الوكلاء",
          labelEn: "AI Agents Activity Report",
          routeType: "Report",
          target: "AI Agents Activity Report",
          summaryAr: "تقرير تحليلي شامل لنشاط وإنتاجية وكلاء التسويق الذكي.",
          summaryEn: "Analytical report summarizing AI marketing agents activity and throughput.",
          stepsAr: [
            "حدد الفلاتر الزمنية أو العلامة التجارية",
            "استعرض مؤشرات النجاح والعناصر المعالجة",
          ],
          stepsEn: [
            "Filter by date range or brand profile",
            "Review agent success metrics and processed items",
          ],
        },
      ],
    },
    {
      titleAr: "الإعدادات والحوكمة",
      titleEn: "Settings & Governance",
      icon: "⚙️",
      items: [
        {
          name: "AI Marketing Settings",
          labelAr: "إعدادات التسويق الذكي",
          labelEn: "AI Marketing Settings",
          routeType: "List",
          target: "AI Marketing Settings",
          hideDetails: true,
          summaryAr: "ضبط الربط مع n8n، مزودي الذكاء الاصطناعي والصور والفيديو، تنبيهات واتساب، وقواعد الموافقة.",
          summaryEn: "Configure n8n webhooks, LLM/image/video providers, WhatsApp alerts, and approval rules.",
          stepsAr: [
            "أدخل رابط n8n ومفتاح الحماية",
            "حدد مزودي الذكاء الاصطناعي والوسائط",
            "فعّل الموافقة اليدوية وحدد نسبة المبيعات الافتراضية",
          ],
          stepsEn: [
            "Set n8n Base URL and webhook secret",
            "Select LLM, image, and video providers",
            "Configure manual approval governance and default revenue share",
          ],
        },
        {
          name: "Employee",
          labelAr: "شاشة الموظفين",
          labelEn: "Employees",
          routeType: "List",
          target: "Employee",
          summaryAr: "استعراض فريق عمل التسويق (الموظفين) والمسميات الوظيفية وتواريخ المباشرة في نظام الموارد البشرية.",
          summaryEn: "View marketing team members, designations, and joining dates in ERPNext HR.",
          stepsAr: [
            "افتح قائمة الموظفين واستعرض بيانات الفريق",
            "تابع الحضور والإجازات والمسميات الوظيفية",
          ],
          stepsEn: [
            "Open the Employee list to view team members",
            "Manage HR attendance, leaves, and designations",
          ],
        },
      ],
    },
  ];

  function openItemRoute(item) {
    if (!window.frappe || !frappe.set_route) return;
    if (item.filters && frappe.route_options !== undefined) {
      frappe.route_options = item.filters;
    }
    if (item.routeType === "Report") {
      frappe.set_route("query-report", item.target);
    } else if (item.routeType === "Page") {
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
          <span class="erp-modal-icon">${item.icon || "📣"}</span>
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

  function renderCycle() {
    if (!cycleSection) return;

    const cardsHtml = cycleSteps
      .map((step, index) => {
        const title = isArabic ? step.labelAr : step.labelEn;
        const desc = isArabic ? step.descAr : step.descEn;
        return `
          <div class="erp-cycle-item">
            <button
              type="button"
              class="erp-cycle-card cycle-tone-${(index % 4) + 1}"
              data-mkt-cycle="${index}"
            >
              <span class="erp-cycle-number">${escapeHtml(step.step)}</span>
              <span class="erp-cycle-card-title">${escapeHtml(title)}</span>
              <span class="erp-cycle-description">${escapeHtml(desc)}</span>
            </button>
            ${index < cycleSteps.length - 1 ? `<span class="erp-cycle-arrow">${isArabic ? "←" : "→"}</span>` : ""}
          </div>
        `;
      })
      .join("");

    cycleSection.innerHTML = `
      <section class="erp-cycle-container">
        <div class="erp-cycle-grid">
          ${cardsHtml}
        </div>
      </section>
    `;

    cycleSection.addEventListener("click", (event) => {
      const el = event.target.closest("[data-mkt-cycle]");
      if (!el) return;
      const idx = Number(el.getAttribute("data-mkt-cycle"));
      const step = cycleSteps[idx];
      if (step) openItemRoute(step);
    });
  }

  function renderStats() {
    if (!statsSection) return;
    const currencySuffix = isArabic ? " ر.س" : " SAR";

    const htmlCards = statsCards
      .map(
        (c, idx) => `
      <div class="erp-stat-card overview-tone-${(idx % 4) + 1}" data-mkt-stat-card="${idx}" style="cursor:pointer;">
        <div class="erp-stat-icon">${c.icon}</div>
        <div class="erp-stat-info">
          <span class="erp-stat-value" data-mkt-stat="${c.id}">0</span>
          <span class="erp-stat-label">${escapeHtml(isArabic ? c.labelAr : c.labelEn)}</span>
        </div>
      </div>`
      )
      .join("");

    statsSection.innerHTML = `
      <section class="erp-overview-container">
        <h2 class="erp-section-title">${isArabic ? "إحصائيات التسويق الذكي" : "Smart Marketing Statistics"}</h2>
        <div class="erp-stats-grid">${htmlCards}</div>
      </section>
    `;

    statsSection.querySelectorAll("[data-mkt-stat-card]").forEach((cardEl) => {
      cardEl.addEventListener("click", () => {
        const idx = Number(cardEl.getAttribute("data-mkt-stat-card"));
        const card = statsCards[idx];
        if (card) openItemRoute(card);
      });
    });

    fetchMarketingStats()
      .then((data) => {
        if (!data) return;
        statsCards.forEach((c) => {
          const el = statsSection.querySelector(`[data-mkt-stat="${c.id}"]`);
          if (!el) return;
          const raw = data[c.key] || 0;
          el.textContent = c.isCurrency ? `${formatCurrency(raw)}${currencySuffix}` : formatNumber(raw);
        });
      })
      .catch(() => {});
  }

  function renderShortcuts() {
    if (!quickActions) return;
    quickActions.innerHTML = `
      <h2 class="erp-section-title">${escapeHtml(isArabic ? "اختصاراتك" : "Your Shortcuts")}</h2>
      <div class="erp-quick-grid">
        ${shortcuts
          .map(
            (btn, idx) => `
          <button type="button" class="erp-quick-btn" data-mkt-shortcut="${idx}">
            <span class="erp-quick-label">${escapeHtml(isArabic ? btn.labelAr : btn.labelEn)}</span>
          </button>`
          )
          .join("")}
      </div>
    `;

    quickActions.querySelectorAll("[data-mkt-shortcut]").forEach((el) => {
      el.addEventListener("click", function () {
        const idx = Number(el.getAttribute("data-mkt-shortcut"));
        const sc = shortcuts[idx];
        if (sc) openItemRoute(sc);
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
              <button type="button" class="erp-link" data-mkt-card="${cIdx}" data-mkt-item="${iIdx}">
                <span class="erp-link-text">${escapeHtml(isArabic ? item.labelAr : item.labelEn)}</span>
                <span class="erp-link-arrow" aria-hidden="true">${isArabic ? "←" : "→"}</span>
              </button>
              ${
                item.hideDetails
                  ? ""
                  : `<button type="button" class="erp-info-link" data-mkt-info-card="${cIdx}" data-mkt-info-item="${iIdx}">${isArabic ? "تفاصيل" : "Details"}</button>`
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

    content.querySelectorAll("[data-mkt-card]").forEach((btn) => {
      btn.addEventListener("click", function () {
        const cIdx = Number(btn.getAttribute("data-mkt-card"));
        const iIdx = Number(btn.getAttribute("data-mkt-item"));
        const item = cards[cIdx] && cards[cIdx].items[iIdx];
        if (item) openItemRoute(item);
      });
    });

    content.querySelectorAll("[data-mkt-info-card]").forEach((btn) => {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        const cIdx = Number(btn.getAttribute("data-mkt-info-card"));
        const iIdx = Number(btn.getAttribute("data-mkt-info-item"));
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

  renderCycle();
  renderStats();
  renderShortcuts();
  renderCards();
  renderFooter();
})();
