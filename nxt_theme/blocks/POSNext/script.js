(() => {
  /* =========================================================
     MUBTKIR ERP — POSNEXT WORKSPACE
     لوحة تحكم نقاط البيع الموحدة
     Aligned strictly with Mubtkir Brand Identity & posnext.json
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

  function formatCurrency(value) {
    const num = parseFloat(value) || 0;
    return num.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function today() {
    try {
      if (window.frappe?.datetime?.get_today) {
        return window.frappe.datetime.get_today();
      }
    } catch (e) {}
    return new Date().toISOString().slice(0, 10);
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

  function openPOS() {
    window.location.href = "/pos/";
  }

  function openRoute(name) {
    if (!name) return;
    if (name === "Start POS" || name === "/pos/") {
      openPOS();
      return;
    }
    try {
      if (reportNames.has(name)) {
        frappe.set_route("query-report", name);
        return;
      }
      if (treeDocs.has(name)) {
        frappe.set_route("Tree", name);
        return;
      }
      if (singleDocs.has(name)) {
        frappe.set_route("Form", name);
        return;
      }
      frappe.set_route("List", name);
    } catch (e) {
      console.error("POSNext Route Error:", name, e);
    }
  }

  function newDoc(doctype) {
    try {
      if (window.frappe?.new_doc) {
        frappe.new_doc(doctype);
      }
    } catch (e) {
      console.error("POSNext New Doc Error:", doctype, e);
    }
  }

  /* =========================================================
     3. TRANSLATIONS DICTIONARY
  ========================================================= */
  const arabicFallback = {
    // Headers & Labels
    "Your Shortcuts": "اختصاراتك",
    "Start POS": "بدء نقطة البيع",
    "Item": "المنتجات",
    "Pos Settings": "إعدادات نقاط البيع",
    "Pos Profile": "ملف نقطة البيع",
    "Pos Opening Shift": "فتح وردية نقطة البيع",
    "Pos Closing Shift": "إغلاق وردية نقطة البيع",
    "Pos Offer": "عروض نقاط البيع",
    "Pos Coupon": "أكواد الخصم",
    "Voucher Balance": "رصيد قسائم الدفع المسبق",
    "Master Data & Settings": "البيانات الأساسية والإعدادات",
    "Reports": "التقارير",
    "Reports & Settings": "التقارير",

    // Card Titles
    "Shifts & Sync": "الورديات والمزامنة",
    "Products & Kitchen": "المنتجات والمطبخ",
    "Offers & Discount Codes": "العروض وأكواد الخصم",
    "Prepaid Vouchers": "قسائم الدفع المسبق",
    "Wallets": "المحافظ الإلكترونية",
    "Hardware & Settings": "الأجهزة والإعدادات",
    "POS Reports": "تقارير نقاط البيع",
    "Sales & Shift Reports": "تقارير المبيعات والورديات",
    "Payments & Vouchers Reports": "تقارير المدفوعات والقسائم",
    "Inventory & System Reports": "تقارير المخزون والنظام",

    // DocTypes & Reports
    "POS Opening Shift": "فتح وردية نقطة البيع",
    "POS Closing Shift": "إغلاق وردية نقطة البيع",
    "Offline Invoice Sync": "مزامنة الفواتير غير المتصلة",
    "Offline Customer Sync": "مزامنة العملاء غير المتصلين",
    "POS Modifier Group": "مجموعات الإضافات",
    "POS Kitchen Station": "محطات المطبخ",
    "POS Offer": "عروض نقاط البيع",
    "POS Coupon": "أكواد الخصم",
    "Referral Code": "أكواد الإحالة",
    "Prepaid Voucher Balance": "رصيد قسائم الدفع المسبق",
    "Prepaid Voucher Transaction": "حركات قسائم الدفع المسبق",
    "Wallet": "المحافظ",
    "Wallet Transaction": "حركات المحافظ",
    "POS Profile": "ملف نقطة البيع",
    "POS Printer": "طابعات نقاط البيع",
    "POS Settings": "إعدادات نقاط البيع",
    "Sales vs Shifts Report": "تقرير المبيعات مقابل الورديات",
    "Shift Sales": "مبيعات الوردية",
    "Sales Invoice with Payment": "فواتير المبيعات حسب طريقة الدفع",
    "Payments and Cash Control Report": "تقرير المدفوعات والرقابة النقدية",
    "Cashier Performance Report": "تقرير أداء الكاشير",
    "Inventory Impact and Fast Movers Report": "تقرير أثر المخزون والمنتجات سريعة الحركة",
    "Prepaid Voucher Report": "تقرير قسائم الدفع المسبق",
    "Non-Taxable Delivery and Charges Report": "تقرير التوصيل والرسوم غير الضريبية",
    "Offline Sync and System Health Report": "تقرير المزامنة وصحة النظام"
  };

  function translate(key) {
    if (!isArabic) return key;
    return arabicFallback[key] || key;
  }

  /* =========================================================
     4. ROUTE CLASSIFICATION
  ========================================================= */
  const reportNames = new Set([
    "Sales vs Shifts Report",
    "Shift Sales",
    "Sales Invoice with Payment",
    "Payments and Cash Control Report",
    "Cashier Performance Report",
    "Inventory Impact and Fast Movers Report",
    "Prepaid Voucher Report",
    "Non-Taxable Delivery and Charges Report",
    "Offline Sync and System Health Report"
  ]);

  const singleDocs = new Set([
    "POS Settings"
  ]);

  const treeDocs = new Set([
    "Item Group"
  ]);

  /* =========================================================
     5. DETAILS BUTTON RULE
     زر تفاصيل للشاشات والإعدادات ويُمنع للتقارير فقط
  ========================================================= */
  function hasDetailsButton(cardTitle, itemName) {
    if (reportNames.has(itemName)) return false;
    if (/report|تقارير|تقرير/i.test(cardTitle) || /report|تقرير/i.test(itemName)) return false;
    return true;
  }

  /* =========================================================
     6. POS CYCLE (بدون عنوان فوقها)
  ========================================================= */
  const cycleCards = [
    {
      step: 1,
      action: "new",
      doctype: "POS Opening Shift",
      labelAr: "فتح الوردية",
      labelEn: "Open Shift",
      descAr: "فتح وردية جديدة وتسجيل العهدة النقدية الافتتاحية وتعيين الكاشير.",
      descEn: "Open a new shift, record opening cash float, and assign cashier."
    },
    {
      step: 2,
      action: "pos",
      labelAr: "شاشة الكاشير",
      labelEn: "POS Screen",
      descAr: "تشغيل واجهة كاشير POS Next الحديثة وإصدار فواتير المبيعات فورياً.",
      descEn: "Launch modern POS Next cashier screen and conduct transactions."
    },
    {
      step: 3,
      action: "new",
      doctype: "POS Closing Shift",
      labelAr: "إغلاق الوردية",
      labelEn: "Close Shift",
      descAr: "جرد النقدية ومطابقة المبيعات والمدفوعات وإغلاق الوردية الحالية.",
      descEn: "Count cash, reconcile shift sales and payment modes, and close shift."
    },
    {
      step: 4,
      action: "report",
      report: "Sales vs Shifts Report",
      labelAr: "تقرير مبيعات الوردية",
      labelEn: "Shift Sales Report",
      descAr: "مراجعة وتحليل تقرير المبيعات مقابل الورديات والرقابة النقدية.",
      descEn: "Review sales performance across shifts and cash controls."
    }
  ];

  /* =========================================================
     7. OVERVIEW / STATS (إجمالي مبيعات الوردية المفتوحة + طرق الدفع المحددة في الوردية)
  ========================================================= */
  function callMethod(method, args) {
    return new Promise((resolve, reject) => {
      try {
        if (!window.frappe?.call) {
          resolve(null);
          return;
        }
        frappe.call({
          method,
          args: args || {},
          async: true,
          callback: r => resolve(r?.message ?? null),
          error: err => reject(err)
        });
      } catch (e) {
        reject(e);
      }
    });
  }

  function paymentIcon(mode) {
    const m = String(mode || "").toLowerCase();
    if (/cash|نقد|كاش/.test(m)) return "💵";
    if (/bank|card|mada|visa|شبكة|مدى|بنك|تحويل|بطاقة/.test(m)) return "🏦";
    if (/keeta|jahez|hunger|toyou|mrsool|delivery|كيتا|جاهز|هنقر|مرسول|توصيل/.test(m)) return "🛵";
    return "💳";
  }

  async function loadOpenShiftStats() {
    const openShifts = await callMethod("frappe.client.get_list", {
      doctype: "POS Opening Shift",
      fields: ["name", "pos_profile", "user", "period_start_date"],
      filters: { docstatus: 1, status: "Open" },
      order_by: "period_start_date desc",
      limit_page_length: 20
    }).catch(() => []);

    if (!Array.isArray(openShifts) || openShifts.length === 0) {
      return { totalSales: 0, paymentTotals: [], openShiftCount: 0 };
    }

    let totalSales = 0;
    const paymentMap = new Map();

    for (const shift of openShifts) {
      let handled = false;
      try {
        const closingData = await callMethod("pos_next.api.shifts.get_closing_shift_data", {
          opening_shift: shift.name
        });
        if (closingData && typeof closingData === "object") {
          totalSales += Number(closingData.grand_total || 0);
          const rows = Array.isArray(closingData.payment_reconciliation)
            ? closingData.payment_reconciliation
            : [];
          rows.forEach(row => {
            const mop = row.mode_of_payment;
            if (!mop) return;
            const collected = Number(row.expected_amount || 0) - Number(row.opening_amount || 0);
            paymentMap.set(mop, (paymentMap.get(mop) || 0) + collected);
          });
          handled = true;
        }
      } catch (e) {
        handled = false;
      }

      if (!handled) {
        try {
          const shiftDoc = await callMethod("frappe.client.get", {
            doctype: "POS Opening Shift",
            name: shift.name
          });
          const details = Array.isArray(shiftDoc?.balance_details) ? shiftDoc.balance_details : [];
          details.forEach(d => {
            if (d.mode_of_payment && !paymentMap.has(d.mode_of_payment)) {
              paymentMap.set(d.mode_of_payment, 0);
            }
          });
          const invoices = await callMethod("frappe.client.get_list", {
            doctype: "Sales Invoice",
            fields: ["name", "grand_total", "is_return"],
            filters: { docstatus: 1, posa_pos_opening_shift: shift.name },
            limit_page_length: 500
          });
          if (Array.isArray(invoices)) {
            invoices.forEach(inv => {
              totalSales += Number(inv.grand_total || 0);
            });
          }
        } catch (e) {}
      }
    }

    const paymentTotals = Array.from(paymentMap.entries()).map(([mode, amount]) => ({
      mode,
      amount
    }));

    return { totalSales, paymentTotals, openShiftCount: openShifts.length };
  }

  /* =========================================================
     8. SHORTCUTS (4 اختصارات — صف واحد × 4 أعمدة)
  ========================================================= */
  const shortcuts = [
    {
      name: "Start POS",
      labelAr: "بدء نقطة البيع",
      labelEn: "Start POS",
      type: "pos",
      highlight: true
    },
    {
      name: "Pos Opening Shift",
      labelAr: "فتح وردية نقطة البيع",
      labelEn: "POS Opening Shift",
      type: "route",
      doctype: "POS Opening Shift"
    },
    {
      name: "Pos Closing Shift",
      labelAr: "إغلاق وردية نقطة البيع",
      labelEn: "POS Closing Shift",
      type: "route",
      doctype: "POS Closing Shift"
    },
    {
      name: "Item",
      labelAr: "المنتجات",
      labelEn: "Products",
      type: "route",
      doctype: "Item"
    },
    {
      name: "Shift Sales",
      labelAr: "مبيعات الوردية",
      labelEn: "Shift Sales",
      type: "report",
      report: "Shift Sales"
    }
  ];

  /* =========================================================
     9. CARDS & LINKS (البيانات الأساسية والإعدادات + التقارير)
  ========================================================= */
  const sections = [
    [
      "Master Data & Settings",
      [
        [
          "Shifts & Sync",
          "⏱️",
          [
            "POS Opening Shift",
            "POS Closing Shift",
            "Offline Invoice Sync",
            "Offline Customer Sync"
          ]
        ],
        [
          "Products & Kitchen",
          "📦",
          [
            "Item",
            "POS Modifier Group",
            "POS Kitchen Station"
          ]
        ],
        [
          "Offers & Discount Codes",
          "🏷️",
          [
            "POS Offer",
            "POS Coupon",
            "Referral Code"
          ]
        ],
        [
          "Prepaid Vouchers",
          "🎟️",
          [
            "Prepaid Voucher Balance",
            "Prepaid Voucher Transaction"
          ]
        ],
        [
          "Wallets",
          "💳",
          [
            "Wallet",
            "Wallet Transaction"
          ]
        ],
        [
          "Hardware & Settings",
          "⚙️",
          [
            "POS Profile",
            "POS Printer",
            "POS Settings"
          ]
        ]
      ]
    ],
    [
      "Reports",
      [
        [
          "Sales & Shift Reports",
          "📊",
          [
            "Sales vs Shifts Report",
            "Shift Sales",
            "Sales Invoice with Payment",
            "Cashier Performance Report"
          ]
        ],
        [
          "Payments & Vouchers Reports",
          "💳",
          [
            "Payments and Cash Control Report",
            "Prepaid Voucher Report",
            "Non-Taxable Delivery and Charges Report"
          ]
        ],
        [
          "Inventory & System Reports",
          "⚙️",
          [
            "Inventory Impact and Fast Movers Report",
            "Offline Sync and System Health Report"
          ]
        ]
      ]
    ]
  ];

  /* =========================================================
     10. ITEM GUIDANCE & DESCRIPTIONS (Modal details)
  ========================================================= */
  const itemDescriptions = {
    "POS Opening Shift": {
      icon: "⏱️",
      summaryAr: "فتح وردية جديدة للكاشير، وتحديد ملف نقطة البيع والرصيد النقدي الافتتاحي في الصندوق.",
      summaryEn: "Open a new cashier shift, set the POS Profile, and record opening float cash balance.",
      stepsAr: [
        "اضغط «فتح وردية نقطة البيع» أو زر وردية جديدة",
        "اختر ملف نقطة البيع (POS Profile) والفرع",
        "حدد الكاشير المسؤول عن الوردية",
        "أدخل الرصيد الافتتاحي من النقد في الدرج",
        "اضغط حفظ ثم تسجيل لاعتماد فتح الوردية"
      ],
      stepsEn: [
        "Click «POS Opening Shift» or create a new shift",
        "Select POS Profile and branch",
        "Assign the cashier in charge",
        "Enter opening cash float in the drawer",
        "Save and submit to activate the shift"
      ]
    },
    "POS Closing Shift": {
      icon: "🔒",
      summaryAr: "إغلاق وردية الكاشير، وجرد النقدية، ومطابقة المبيعات الفعلية مع المبالغ المحصلة وتسوية الفروقات.",
      summaryEn: "Close the cashier shift, reconcile collected payments against recorded sales, and settle differences.",
      stepsAr: [
        "اضغط «إغلاق وردية نقطة البيع»",
        "اختر الوردية المفتوحة المراد إغلاقها",
        "يقوم النظام بجلب ملخص الفواتير وطرق الدفع تلقائياً",
        "أدخل المبالغ النقدية الفعلية بعد جرد الدرج",
        "راجع فروقات الصندوق ثم اضغط حفظ وتسجيل"
      ],
      stepsEn: [
        "Click «POS Closing Shift»",
        "Select the active open shift to reconcile",
        "System automatically aggregates sales and payment modes",
        "Count drawer cash and enter actual counted amounts",
        "Review reconciliation variances and submit"
      ]
    },
    "POS Offer": {
      icon: "🏷️",
      summaryAr: "تحديد العروض الترويجية والخصومات التلقائية المطبقة في نقاط البيع حسب الكميات أو المجموعات.",
      summaryEn: "Configure automated POS promotions, bundle deals, and tiered item discounts.",
      stepsAr: [
        "اضغط «عرض نقطة بيع جديد»",
        "أدخل اسم العرض وتاريخ البداية والنهاية",
        "حدد شروط التطبيق (اشترِ X واحصل على Y، أو خصم نسبة)",
        "حدد المنتجات أو مجموعات المنتجات المشمولة بالعرض",
        "احفظ وسجل العرض ليتم تطبيقه تلقائياً عند الفوترة"
      ],
      stepsEn: [
        "Click «New POS Offer»",
        "Enter offer name and validity period",
        "Define rules (Buy X Get Y, percentage discount)",
        "Select eligible items or item categories",
        "Save and submit to activate at checkout"
      ]
    },
    "POS Coupon": {
      icon: "🎟️",
      summaryAr: "إنشاء أكواد الخصم الترويجية لنقاط البيع مع تحديد سقف الخصم وشروط الاستخدام.",
      summaryEn: "Create promotional discount codes for POS with usage limits and discount rules.",
      stepsAr: [
        "اضغط «كود خصم جديد»",
        "أدخل كود الخصم واسمه",
        "حدد نوع الخصم (نسبة مئوية أو مبلغ ثابت)",
        "حدد الحد الأقصى لمرات الاستخدام وتاريخ الصلاحية",
        "احفظ الكود ليكون جاهزاً للإدخال عند الدفع"
      ],
      stepsEn: [
        "Click «New POS Coupon»",
        "Enter coupon code and title",
        "Set discount type (percentage or flat rate)",
        "Specify usage limits and validity dates",
        "Save to enable redemption at checkout"
      ]
    },
    "Item": {
      icon: "📦",
      summaryAr: "تعريف وتعديل بيانات المنتجات، والباركود، وأسعار البيع، والوحدات.",
      summaryEn: "Manage product masters, barcodes, selling prices, and units of measure.",
      stepsAr: [
        "اضغط «منتج جديد»",
        "أدخل كود المنتج واسمه التجاري",
        "حدد مجموعة المنتجات ووحدة القياس",
        "أدخل الباركود الخاص بالمنتج",
        "حدد سعر البيع والمخزون ثم اضغط حفظ"
      ],
      stepsEn: [
        "Click «New Item»",
        "Enter item code and item name",
        "Set item group and unit of measure",
        "Scan or enter item barcode",
        "Specify selling price and save"
      ]
    },
    "Prepaid Voucher Balance": {
      icon: "💳",
      summaryAr: "استعراض ومتابعة أرصدة قسائم الدفع المسبق لكل عميل وتفاصيل تخصيصها للفروع.",
      summaryEn: "View and monitor customer prepaid voucher balances and branch allocations.",
      stepsAr: [
        "فتح شاشة أرصدة قسائم الدفع المسبق",
        "البحث عن العميل أو الفرع",
        "استعراض الرصيد الكلي والرصيد المتبقي وتاريخ الانتهاء",
        "متابعة الكميات المشتراة والمصروفة"
      ],
      stepsEn: [
        "Open Prepaid Voucher Balance list",
        "Search by customer or branch",
        "View total purchased, redeemed, and remaining balance",
        "Review expiry dates and usage history"
      ]
    },
    "Prepaid Voucher Transaction": {
      icon: "📝",
      summaryAr: "سجل حركات شراء وصرف قسائم الدفع المسبق وربطها بفواتير نقاط البيع والورديات.",
      summaryEn: "Ledger of all prepaid voucher purchase and redemption transactions linked to POS shifts.",
      stepsAr: [
        "فتح سجل حركات قسائم الدفع المسبق",
        "استعراض المعاملات حسب التاريخ أو العميل",
        "مراجعة نوع الحركة (شراء / صرف)",
        "التحقق من الوردية وحركة المخزون المرتبطة بكل عملية"
      ],
      stepsEn: [
        "Open Prepaid Voucher Transactions",
        "Filter entries by date, customer, or type",
        "Inspect transaction type (Purchase / Redeem)",
        "Verify linked shift and stock entry"
      ]
    },
    "POS Settings": {
      icon: "⚙️",
      summaryAr: "ضبط الإعدادات العامة لنظام نقاط البيع مثل سلوك الفوترة، الطباعة، الوضع غير المتصل، والخصومات.",
      summaryEn: "Configure global POS Next settings including invoicing behavior, printing, offline mode, and discounts.",
      stepsAr: [
        "فتح شاشة إعدادات نقاط البيع",
        "تفعيل أو تعطيل الخيارات المطلوبة لبيئة العمل (مثل الأوفلاين أو المطبخ)",
        "مراجعة إعدادات الطباعة والمدفوعات الافتراضية",
        "اضغط حفظ لتطبيق الإعدادات على جميع نقاط البيع"
      ],
      stepsEn: [
        "Open POS Settings",
        "Enable or disable required operational options (e.g., offline mode, kitchen)",
        "Review default printing and payment preferences",
        "Save to apply settings across POS terminals"
      ]
    }
  };

  /* =========================================================
     11. FOOTER INFO
  ========================================================= */
  const footerInfo = {
    phone: (window.frappe?.boot?.theme_settings?.phone) || "+966126810486",
    email: (window.frappe?.boot?.theme_settings?.email) || "sales@mubtkir.com",
    website: (window.frappe?.boot?.theme_settings?.website) || "www.mubtkir.com",
    labels: {
      phoneEn: "WhatsApp",
      phoneAr: "واتساب",
      emailEn: "Email",
      emailAr: "البريد الإلكتروني",
      websiteEn: "Website",
      websiteAr: "الموقع"
    }
  };

  /* =========================================================
     12. MODAL DIALOG (تفاصيل الشاشات والعمليات)
     الخطوات تظهر مباشرة بدون الحاجة للضغط على زر إظهار الخطوات
     وزر فتح الشاشة موجود وواضح في الأسفل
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
              "Save and submit the record"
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
     13. RENDER CYCLE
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
            data-pos-cycle="${index}"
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
      const el = event.target.closest("[data-pos-cycle]");
      if (!el) return;
      const idx = Number(el.getAttribute("data-pos-cycle"));
      const card = cycleCards[idx];
      if (!card) return;

      if (card.action === "pos") {
        openPOS();
      } else if (card.action === "new") {
        newDoc(card.doctype);
      } else if (card.action === "report") {
        openRoute(card.report);
      } else {
        openRoute(card.doctype);
      }
    });
  }

  /* =========================================================
     14. RENDER STATS (إجمالي مبيعات الوردية المفتوحة + طرق الدفع المحددة في الوردية)
  ========================================================= */
  function renderStatsCardHtml(icon, valueText, labelText, toneIndex) {
    const tone = ((toneIndex % 4) + 1);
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

    const currencySuffix = isArabic ? " ر.س" : " SAR";
    const totalLabel = isArabic ? "إجمالي مبيعات الوردية المفتوحة" : "Open Shift Total Sales";

    statsSection.innerHTML = `
      <section class="erp-overview-container">
        <h2 class="erp-section-title">${isArabic ? "الإحصائيات" : "Statistics"}</h2>
        <div class="erp-stats-grid" data-pos-stats-grid>
          ${renderStatsCardHtml("💰", formatCurrency(0) + currencySuffix, totalLabel, 0)}
        </div>
      </section>
    `;

    loadOpenShiftStats()
      .then(({ totalSales, paymentTotals, openShiftCount }) => {
        const grid = statsSection.querySelector("[data-pos-stats-grid]");
        if (!grid) return;

        const cards = [
          renderStatsCardHtml("💰", formatCurrency(totalSales) + currencySuffix, totalLabel, 0)
        ];

        if (paymentTotals.length > 0) {
          paymentTotals.forEach((p, idx) => {
            cards.push(
              renderStatsCardHtml(
                paymentIcon(p.mode),
                formatCurrency(p.amount) + currencySuffix,
                p.mode,
                idx + 1
              )
            );
          });
        } else {
          cards.push(
            renderStatsCardHtml(
              "⏱️",
              formatNumber(openShiftCount),
              isArabic ? "الورديات المفتوحة" : "Open Shifts",
              1
            )
          );
        }

        grid.innerHTML = cards.join("");
      })
      .catch(() => {});
  }

  /* =========================================================
     15. RENDER SHORTCUTS (Exact posnext.json order)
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

      if (shortcut.type === "pos") {
        openPOS();
      } else if (shortcut.type === "report") {
        openRoute(shortcut.report || shortcut.name);
      } else {
        openRoute(shortcut.doctype);
      }
    });
  }

  /* =========================================================
     16. RENDER SECTIONS & CARDS (Exact posnext.json structure)
     زر تفاصيل يظهر فقط للشاشات والعمليات ويُمنع في التقارير والإعدادات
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
          const showDetails = hasDetailsButton(cardTitle, item);
          const infoBtn = showDetails
            ? `<button type="button" class="erp-info-link" data-info-item="${escapeHtml(item)}">${detailText}</button>`
            : "";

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
      // Info modal
      const infoBtn = event.target.closest("[data-info-item]");
      if (infoBtn) {
        event.preventDefault();
        event.stopPropagation();
        showInfoModal(infoBtn.dataset.infoItem);
        return;
      }

      // Route button
      const routeBtn = event.target.closest("[data-route-name]");
      if (routeBtn) {
        event.preventDefault();
        openRoute(routeBtn.dataset.routeName);
        return;
      }

      // Card accordion toggle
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
     17. RENDER FOOTER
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
     18. INIT
  ========================================================= */
  try { renderCycle(); } catch (e) { console.error("POS Cycle Error:", e); }
  try { renderStats(); } catch (e) { console.error("POS Stats Error:", e); }
  try { renderQuickActions(); } catch (e) { console.error("POS Shortcuts Error:", e); }
  try { renderSections(); } catch (e) { console.error("POS Sections Error:", e); }
  try { renderFooter(); } catch (e) { console.error("POS Footer Error:", e); }
})();