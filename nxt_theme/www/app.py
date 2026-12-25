# Copyright (c) 2015, Frappe Technologies Pvt. Ltd. and Contributors
# License: MIT. See LICENSE
import os

no_cache = 1

import json
import re

import frappe
import frappe.sessions
from frappe import _
from frappe.utils.jinja_globals import is_rtl
from nxt_theme.events.sidebar import get_desktop_pages

SCRIPT_TAG_PATTERN = re.compile(r"\<script[^<]*\</script\>")
CLOSING_SCRIPT_TAG_PATTERN = re.compile(r"</script\>")


def get_context(context):
	if frappe.session.user == "Guest":
		# الزائر يُوجَّه إلى صفحة الدخول المخصّصة بدل صفحة "غير مسموح"
		frappe.local.flags.redirect_location = "/login"
		raise frappe.Redirect
	elif frappe.db.get_value("User", frappe.session.user, "user_type", order_by=None) == "Website User":
		frappe.throw(_("You are not permitted to access this page."), frappe.PermissionError)

	hooks = frappe.get_hooks()
	try:
		boot = frappe.sessions.get()
	except Exception as e:
		raise frappe.SessionBootFailed from e

	# this needs commit
	csrf_token = frappe.sessions.get_csrf_token()

	frappe.db.commit()

	boot_json = frappe.as_json(boot, indent=None, separators=(",", ":"))

	# remove script tags from boot
	boot_json = SCRIPT_TAG_PATTERN.sub("", boot_json)

	# TODO: Find better fix
	boot_json = CLOSING_SCRIPT_TAG_PATTERN.sub("", boot_json)
	boot_json = json.dumps(boot_json)

	include_js = hooks.get("app_include_js", []) + frappe.conf.get("app_include_js", [])
	include_css = hooks.get("app_include_css", []) + frappe.conf.get("app_include_css", [])
	include_icons = hooks.get("app_include_icons", [])
	frappe.local.preload_assets["icons"].extend(include_icons)

	if frappe.get_system_settings("enable_telemetry") and os.getenv("FRAPPE_SENTRY_DSN"):
		include_js.append("sentry.bundle.js")

	theme_settings = frappe.get_doc("Theme Settings", "Theme Settings")

	# شعار الشريط الجانبي ونصّه يُؤخذان تلقائياً من الشركة (لا من إعدادات الثيم)
	_company = (
		frappe.defaults.get_user_default("company")
		or frappe.db.get_default("Company")
	)
	if not _company:
		_cos = frappe.get_all("Company", pluck="name", limit=1, order_by="name")
		_company = _cos[0] if _cos else None
	_company_logo = (
		frappe.db.get_value("Company", _company, "company_logo") if _company else None
	)

	context.update(
		{
			"no_cache": 1,
			"build_version": frappe.utils.get_build_version(),
			"include_js": include_js,
			"include_css": include_css,
			"include_icons": include_icons,
			"layout_direction": "rtl" if is_rtl() else "ltr",
			"lang": frappe.local.lang,
			"sounds": hooks["sounds"],
			"boot": boot if context.get("for_mobile") else boot_json,
			"desk_theme": boot.get("desk_theme") or "Light",
			"csrf_token": csrf_token,
			"google_analytics_id": frappe.conf.get("google_analytics_id"),
			"google_analytics_anonymize_ip": frappe.conf.get("google_analytics_anonymize_ip"),
			"app_name": (
				frappe.get_website_settings("app_name") or frappe.get_system_settings("app_name") or "Frappe"
			),
			"pages": get_desktop_pages(),
			"avatar": """""",
			"navbar_settings": frappe.get_doc("Navbar Settings"),
			"logo": frappe.get_website_settings("app_logo") or frappe.get_hooks("app_logo_url")[-1] or "/assets/nxt_theme/images/shape.svg",
			"company": frappe.db.get_default("Company") or "MUBTKIR ERP",
			"company_name": _company or "MUBTKIR ERP",
			"company_logo": _company_logo,
			"primary": theme_settings.get("primary_color") or "#060960",
			"secondary": theme_settings.get("secondary_color") or "#5EB182",
			"color_theme_1": hex_to_rgb(theme_settings.get("primary_color") or "#060960"),
			"color_theme_2": hex_to_rgb(theme_settings.get("secondary_color") or "#5EB182"),
			"skin_name": theme_settings.get("skin") or "razor",
			"is_dark_theme": is_dark_color(theme_settings.get("primary_color") or "#060960"),
			"company_switcher": get_company_switcher_context(),
		}
	)

	return context


def get_company_switcher_context():
	"""يُحسب في بايثون (غير المقيّد) ويُمرّر للقالب.
	يظهر المبدّل لكل المستخدمين، ويعرض فقط الشركات المسموح بها للمستخدم (تحترم الصلاحيات)."""
	user = frappe.session.user
	if user == "Guest":
		return {"enabled": False}

	try:
		from nxt_theme.api.company_switcher import (
			ALL_COMPANIES,
			DEFAULT_KEY,
			get_user_switcher_companies,
		)

		companies, restricted = get_user_switcher_companies(user)
		if not companies:
			return {"enabled": False}

		current = frappe.db.get_value(
			"DefaultValue", {"parent": user, "defkey": DEFAULT_KEY}, "defvalue"
		) or ALL_COMPANIES

		if current != ALL_COMPANIES and current not in companies:
			current = ALL_COMPANIES

		return {
			"enabled": True,
			"current": current,
			"current_label": "" if current == ALL_COMPANIES else current,
			"restricted": 1 if restricted else 0,
			"show_all": 1 if (not restricted or len(companies) > 1) else 0,
			"companies": companies,
		}
	except Exception:
		# لا نكسر صفحة الـ desk إن تعذّر جلب الشركات
		return {"enabled": False}

def hex_to_rgb(hex_code):
    hex_code = hex_code.lstrip('#')
    
    rgb = tuple(int(hex_code[i:i+2], 16) for i in (0, 2, 4))
    return f"{rgb[0]} {rgb[1]} {rgb[2]}"


def is_dark_color(hex_code):
	try:
		h = str(hex_code).lstrip('#')
		if len(h) < 6:
			return True
		r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
		luminance = (0.299 * r + 0.587 * g + 0.114 * b)
		return luminance < 145
	except Exception:
		return True