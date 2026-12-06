// Copyright (c) 2024, MUBTKIR ERP and contributors
// For license information, please see license.txt

frappe.ui.form.on("Theme Settings", {
	onload: function (frm) {
		if (!frm.doc.phone || frm.doc.phone === "0115110455") {
			frm.set_value("phone", "+966126810486");
		}
		if (!frm.doc.email) frm.set_value("email", "sales@mubtkir.com");
		if (!frm.doc.website) frm.set_value("website", "www.mubtkir.com");
	},
	refresh: function (frm) {
		if (!frm.doc.phone || frm.doc.phone === "0115110455") {
			frm.set_value("phone", "+966126810486");
		}
		if (!frm.doc.email) frm.set_value("email", "sales@mubtkir.com");
		if (!frm.doc.website) frm.set_value("website", "www.mubtkir.com");

		const isAr = (frappe.boot && (frappe.boot.lang === "ar" || frappe.boot.language === "ar")) ||
					 document.documentElement.dir === "rtl" ||
					 document.documentElement.lang === "ar";

		const skin_options = isAr
			? [
				{ value: "razor", label: "عصري أنيق (Razor)" },
				{ value: "echo", label: "كلاسيكي فاتح (Echo)" },
				{ value: "exort", label: "تدرج فخم (Exort)" },
				{ value: "viper", label: "رمادي هادئ (Viper)" },
				{ value: "shuriken", label: "شريط مدمج (Shuriken)" },
			  ]
			: [
				{ value: "razor", label: "Modern Dark (Razor)" },
				{ value: "echo", label: "Classic Light (Echo)" },
				{ value: "exort", label: "Emerald Gradient (Exort)" },
				{ value: "viper", label: "Minimal Slate (Viper)" },
				{ value: "shuriken", label: "Compact Sidebar (Shuriken)" },
			  ];

		frm.set_df_property("skin", "options", skin_options);

		const font_size_options = isAr
			? [
				{ value: "default", label: "الافتراضي (14px)" },
				{ value: "medium", label: "متوسط (15px)" },
				{ value: "large", label: "كبير (16px)" },
				{ value: "extra_large", label: "كبير جداً (17px)" },
			  ]
			: [
				{ value: "default", label: "Default (14px)" },
				{ value: "medium", label: "Medium (15px)" },
				{ value: "large", label: "Large (16px)" },
				{ value: "extra_large", label: "Extra Large (17px)" },
			  ];

		frm.set_df_property("font_size", "options", font_size_options);
		if (isAr) {
			frm.set_df_property("disable_fullscreen_icon", "label", "تعطيل أيقونة توسيع الصفحة");
			frm.set_df_property("disable_company_switcher_icon", "label", "تعطيل أيقونة اختيار الشركات");
			frm.set_df_property("tab_general", "label", "الإعدادات العامة");
			frm.set_df_property("tab_blocks", "label", "الكتل");
			frm.set_df_property("tab_workspace_order", "label", "ترتيب الورك سبيس");
			frm.set_df_property("section_break_workspace_order", "label", "ترتيب مساحات العمل في القائمة الجانبية");
			frm.set_df_property("fetch_workspaces_btn", "label", "سحب مساحات العمل وأرقامها الحالية");
			frm.set_df_property("workspace_orders", "label", "جدول ترتيب مساحات العمل");
		}

		const isAdministrator = frappe.session.user === "Administrator";
		frm.toggle_display(
			[
				"section_break_contact",
				"phone",
				"email",
				"website",
				"tab_blocks",
				"section_break_workspaces",
				"workspace_mappings",
				"tab_workspace_order",
				"section_break_workspace_order",
				"fetch_workspaces_btn",
				"workspace_orders",
			],
			isAdministrator
		);

		if (!isAdministrator) {
			return;
		}

		// Button to load and persist default workspace block mappings into table
		const loadDefaultsLabel = isAr ? "📥 ملء وحفظ التوزيع الافتراضي" : "📥 Load Default Mappings";
		frm.add_custom_button(loadDefaultsLabel, function () {
			frappe.call({
				method: "nxt_theme.nxt_theme.doctype.theme_settings.theme_settings.reload_default_workspace_mappings",
				freeze: true,
				freeze_message: isAr ? "جاري ملء وحفظ التوزيع الافتراضي للكتل..." : "Populating and saving default mappings...",
				callback: function (r) {
					if (!r.exc) {
						frm.reload_doc();
						frappe.show_alert({
							message: isAr
								? "تم ملء وحفظ جدول التوزيع بنجاح في قاعدة البيانات!"
								: "Default workspace mappings saved successfully!",
							indicator: "green",
						});
					}
				},
			});
		});

		// Button to apply all custom blocks to workspaces at once
		const btnLabel = isAr ? "🚀 تطبيق الكتل على مساحات العمل" : "🚀 Apply All Blocks to Workspaces";
		const confirmMsg = isAr
			? "هل أنت متأكد من رغبتك في تطبيق الكتل المحددة في الجدول على مساحات العمل في النظام؟"
			: "Are you sure you want to apply the mapped custom blocks to your workspaces?";
		const freezeMsg = isAr
			? "جاري ربط وتحديث كافة مساحات العمل في النظام..."
			: "Linking and updating all workspaces in the system...";
		const successTitle = isAr ? "تم بنجاح" : "Success";
		const errorPrefix = isAr ? "حدث خطأ أثناء تطبيق الكتل: " : "Error applying blocks: ";

		frm.add_custom_button(
			btnLabel,
			function () {
				const executeApply = function () {
					frappe.confirm(
						confirmMsg,
						function () {
							frappe.dom.freeze(freezeMsg);
							frappe.call({
								method: "nxt_theme.nxt_theme.doctype.theme_settings.theme_settings.apply_all_blocks_to_workspaces",
								callback: function (r) {
									frappe.dom.unfreeze();
									if (r && r.message) {
										if (r.message.error) {
											frappe.msgprint({
												title: isAr ? "تنبيه" : "Notice",
												message: r.message.error,
												indicator: "orange",
											});
											return;
										}
										const msgTemplate = isAr
											? "تم تطبيق الكتل المخصصة بنجاح على {0} مساحة عمل!<br><br><b>مساحات العمل المحدثة:</b><br>{1}"
											: "Applied custom blocks successfully to {0} workspaces!<br><br><b>Updated Workspaces:</b><br>{1}";
										frappe.msgprint({
											title: successTitle,
											message: __(
												msgTemplate,
												[r.message.count, r.message.updated.join("<br>")]
											),
											indicator: "green",
										});
										frappe.ui.toolbar.clear_cache();
									}
								},
								error: function (err) {
									frappe.dom.unfreeze();
									let msg = "";
									if (err) {
										if (err.message) msg = err.message;
										else if (err._server_messages) {
											try {
												let msgs = JSON.parse(err._server_messages);
												msg = msgs.map(m => JSON.parse(m).message).join("<br>");
											} catch(e) {}
										}
									}
									frappe.msgprint({
										title: isAr ? "خطأ" : "Error",
										message: errorPrefix + (msg || (isAr ? "يرجى مراجعة سجل الأخطاء (Error Log)" : "Please check Error Log")),
										indicator: "red",
									});
								},
							});
						}
					);
				};

				// إذا كانت هناك تعديلات غير محفوظة في الجدول، حفظها أولاً قبل التطبيق
				if (frm.is_dirty()) {
					frm.save().then(function () {
						executeApply();
					});
				} else {
					executeApply();
				}
			}
		).addClass("btn-primary");
	},
	fetch_workspaces_btn: function (frm) {
		if (frappe.session.user !== "Administrator") return;

		const isAr = (frappe.boot && (frappe.boot.lang === "ar" || frappe.boot.language === "ar")) ||
					 document.documentElement.dir === "rtl" ||
					 document.documentElement.lang === "ar";

		frappe.call({
			method: "nxt_theme.nxt_theme.doctype.theme_settings.theme_settings.get_current_workspaces_order",
			freeze: true,
			freeze_message: isAr ? "جاري سحب مساحات العمل الحالية..." : "Fetching current workspaces...",
			callback: function (r) {
				if (r && Array.isArray(r.message)) {
					frm.clear_table("workspace_orders");
					r.message.forEach(function (row) {
						const child = frm.add_child("workspace_orders");
						child.workspace = row.workspace;
						child.workspace_title = row.workspace_title;
						child.sequence_id = row.sequence_id;
						child.is_hidden = row.is_hidden;
					});
					frm.refresh_field("workspace_orders");
					frm.dirty();
					frappe.show_alert({
						message: isAr
							? "تم سحب مساحات العمل! عدّل أرقام الترتيب ثم اضغط حفظ لتحديث القائمة الجانبية."
							: "Workspaces loaded! Edit the sequence numbers and click Save to update the sidebar.",
						indicator: "blue",
					});
				}
			},
		});
	},
	after_save: function (frm) {
		const selectedSize = frm.doc.font_size || "default";
		const disableFs = frm.doc.disable_fullscreen_icon ? 1 : 0;
		const disableCs = frm.doc.disable_company_switcher_icon ? 1 : 0;
		if (window.frappe && frappe.boot && frappe.boot.theme_settings) {
			frappe.boot.theme_settings.font_size = selectedSize;
			frappe.boot.theme_settings.disable_fullscreen_icon = disableFs;
			frappe.boot.theme_settings.disable_company_switcher_icon = disableCs;
		}
		if (window.nxt_apply_font_size) {
			window.nxt_apply_font_size(selectedSize);
		}
		if (window.nxt_apply_navbar_toggles) {
			window.nxt_apply_navbar_toggles({
				disable_fullscreen_icon: disableFs,
				disable_company_switcher_icon: disableCs,
			});
		}
		frappe.ui.toolbar.clear_cache();
	},
});
