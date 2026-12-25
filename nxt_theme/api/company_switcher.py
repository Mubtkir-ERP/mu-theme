import json

import frappe
from frappe import _

# مفتاح افتراضي لتخزين وضع المبدّل الحالي (شركة محددة أو ALL)
DEFAULT_KEY = "company_switcher_current_company"
# يحفظ الشركات الأساسية المسموح بها للمستخدم قبل تطبيق فلتر المبدّل
BASE_COMPANIES_KEY = "company_switcher_base_companies"
ALL_COMPANIES = "ALL"


def _ensure_logged_in():
	if frappe.session.user == "Guest":
		frappe.throw(_("Not permitted."), frappe.PermissionError)


def _get_user_default_value(user, key):
	return frappe.db.get_value(
		"DefaultValue", {"parent": user, "defkey": key}, "defvalue"
	)


def _clean_user_default(user, key):
	"""يبقي على صف DefaultValue واحد لكل مفتاح ويحذف المكرر، ويرجع اسم المتبقي."""
	names = frappe.get_all(
		"DefaultValue", filters={"parent": user, "defkey": key}, pluck="name"
	)
	for extra in names[1:]:
		frappe.db.delete("DefaultValue", {"name": extra})
	return names[0] if names else None


def _set_user_default(user, key, value):
	name = _clean_user_default(user, key)
	if name:
		frappe.db.set_value("DefaultValue", name, "defvalue", value)
		return

	frappe.get_doc(
		{
			"doctype": "DefaultValue",
			"parent": user,
			"parenttype": "User",
			"parentfield": "defaults",
			"defkey": key,
			"defvalue": value,
		}
	).insert(ignore_permissions=True)


def _delete_company_permissions(user):
	frappe.db.delete("User Permission", {"user": user, "allow": "Company"})


def _insert_company_permission(user, company):
	frappe.get_doc(
		{
			"doctype": "User Permission",
			"user": user,
			"allow": "Company",
			"for_value": company,
			"apply_to_all_doctypes": 1,
		}
	).insert(ignore_permissions=True)


def get_user_switcher_companies(user):
	"""يرجع (قائمة الشركات المتاحة للمستخدم في المبدّل, هل المستخدم مقيّد بصلاحيات مسبقة).

	دالة قراءة فقط (لا تعدّل قاعدة البيانات) حتى لا تحدث كتابات أثناء تحميل الصفحة.
	"""
	all_companies = frappe.get_all(
		"Company", pluck="name", order_by="name", ignore_permissions=True
	)
	current_mode = _get_user_default_value(user, DEFAULT_KEY) or ALL_COMPANIES
	base_raw = _get_user_default_value(user, BASE_COMPANIES_KEY)

	if current_mode == ALL_COMPANIES or not base_raw:
		perms = frappe.get_all(
			"User Permission",
			filters={"user": user, "allow": "Company"},
			pluck="for_value",
			ignore_permissions=True,
		)
		unique_perms = sorted({p for p in perms if p in all_companies})
		if unique_perms:
			return unique_perms, True
		return all_companies, False

	if base_raw == ALL_COMPANIES:
		return all_companies, False

	try:
		parsed = json.loads(base_raw)
		if isinstance(parsed, list):
			valid = [c for c in parsed if c in all_companies]
			return valid, True
	except Exception:
		pass

	# Fail-closed: عند تعذّر قراءة الصلاحيات الأساسية المحفوظة نعود لصلاحيات get_list الفعلية
	return frappe.get_list("Company", pluck="name", order_by="name"), True


@frappe.whitelist()
def get_companies():
	"""إرجاع الشركات المسموح بها للمستخدم فقط."""
	_ensure_logged_in()
	companies, _restricted = get_user_switcher_companies(frappe.session.user)
	return {"companies": companies}


@frappe.whitelist()
def get_current_company():
	"""إرجاع الشركة الحالية من وضع المبدّل، أو ALL."""
	_ensure_logged_in()
	value = _get_user_default_value(frappe.session.user, DEFAULT_KEY)
	return {"company": value or ALL_COMPANIES}


@frappe.whitelist()
def switch_company(company):
	"""يضبط الشركة النشطة للمستخدم ويعزل البيانات عبر User Permission بالإضافة للشركة الافتراضية."""
	_ensure_logged_in()
	if company is not None and not isinstance(company, str):
		frappe.throw(_("Invalid company parameter."))

	user = frappe.session.user
	company = (company or "").strip()

	companies, restricted = get_user_switcher_companies(user)

	if company and company != ALL_COMPANIES:
		# يجب أن تكون الشركة ضمن الشركات المسموح بها للمستخدم
		if company not in companies:
			frappe.throw(_("You are not permitted to select this company."))

		# حفظ الصلاحيات الأساسية قبل تضييق User Permission لشركة واحدة
		_set_user_default(
			user,
			BASE_COMPANIES_KEY,
			json.dumps(companies) if restricted else ALL_COMPANIES,
		)
		_delete_company_permissions(user)
		_insert_company_permission(user, company)
		_set_user_default(user, DEFAULT_KEY, company)
		# يجعلها افتراضية في التقارير وكل حقل يحتاج اختيار شركة
		frappe.defaults.set_user_default("company", company, user=user)
	else:
		# وضع "كل الشركات": استعادة الصلاحيات الأساسية (أو إزالة التقييد إن كان غير مقيّد)
		_delete_company_permissions(user)
		if restricted:
			for allowed_company in companies:
				_insert_company_permission(user, allowed_company)

		_set_user_default(
			user,
			BASE_COMPANIES_KEY,
			json.dumps(companies) if restricted else ALL_COMPANIES,
		)
		_set_user_default(user, DEFAULT_KEY, ALL_COMPANIES)
		default_company = frappe.defaults.get_global_default("company")
		if default_company not in companies:
			default_company = companies[0] if companies else None
		if default_company:
			frappe.defaults.set_user_default("company", default_company, user=user)

	# مسح فلاتر القوائم/التقارير المحفوظة للمستخدم كي تلتقط الشركة الجديدة،
	# وإلا يبقى التقرير على الشركة السابقة (Frappe يتذكّر آخر فلاتر لكل مستخدم).
	try:
		frappe.db.sql("DELETE FROM `__UserSettings` WHERE `user`=%s", (user,))
	except Exception:
		frappe.log_error(
			title="Company Switcher: clear user settings failed",
			message=frappe.get_traceback(),
		)

	frappe.clear_cache(user=user)
	return {"company": company or ALL_COMPANIES}
