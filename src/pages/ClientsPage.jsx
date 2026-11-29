import { useState, useEffect, useCallback, useMemo } from "react";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import {
  Users,
  UserPlus,
  Send,
  Search,
  RefreshCw,
  Phone,
  Calendar,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Trash2,
  Edit2,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Clock,
  Layers,
  Sparkles,
  Loader2,
  X,
  CheckSquare,
  Square,
} from "lucide-react";
import {
  getClients,
  createClient,
  updateClient,
  deleteClient,
  sendBulkMessages,
  getWhatsTemplateStatusItems,
} from "../api/clientsApi";

const COPY = {
  en: {
    title: "Clients & Bulk Messaging",
    subtitle: "Manage your client contacts, monitor WhatsApp template packages, and send bulk campaigns.",
    addClient: "Add New Client",
    sendBulk: "Send Bulk Campaign",
    refresh: "Refresh",
    templateStatusTitle: "WhatsApp Template Packages Status",
    templateStatusDesc: "Active template packages allow sending scheduled bulk WhatsApp messages.",
    noNumbersFound: "No connected WhatsApp numbers found.",
    activePackage: "Package Active",
    inactivePackage: "Inactive / Expired",
    remainingMsgs: "Remaining Template Messages",
    validDates: "Validity Period",
    searchPlaceholder: "Search by client name or phone number...",
    clientName: "Client Name",
    whatsappNumber: "WhatsApp Number",
    addedOn: "Added On",
    actions: "Actions",
    noClients: "No clients found.",
    noClientsDesc: "Add your first client to start sending broadcast messages.",
    editClient: "Edit Client",
    deleteClient: "Delete Client",
    deleteConfirm: "Are you sure you want to delete this client?",
    quickSend: "Send Message",
    selectedClients: "client(s) selected",
    selectAllCurrentPage: "Select page",
    deselectAll: "Deselect",
    sendToSelected: "Send to selected",
    page: (current, total) => `Page ${current} of ${total}`,
    previous: "Previous",
    next: "Next",
    modalAddTitle: "Add New Client",
    modalEditTitle: "Edit Client Details",
    modalBulkTitle: "Send Bulk Template Messages",
    nameLabel: "Client Full Name",
    namePlaceholder: "e.g. Ahmed Mohamed",
    phoneLabel: "WhatsApp Phone Number",
    phonePlaceholder: "e.g. 201012345678 (with country code)",
    phoneHelp: "Enter international phone format without '+' or spaces (e.g. 201012345678)",
    save: "Save Client",
    saving: "Saving...",
    cancel: "Cancel",
    senderNumberLabel: "Select Sender WhatsApp Number",
    selectNumberPrompt: "-- Select a WhatsApp number --",
    messageLabel: "Message Content",
    messagePlaceholder: "Write the message content to be sent to selected clients...",
    batchNoticeTitle: "Background Delivery & Batch Policy:",
    batchNotice1: "Clients are sent in batches of up to 20 clients every 5 minutes.",
    batchNotice2: "Messages are deducted from quota only upon successful delivery.",
    summaryTitle: "Campaign Summary",
    totalRecipients: "Total Recipients",
    availableQuota: "Available Quota",
    estimatedBatches: "Estimated Batches",
    insufficientQuotaAlert: "Warning: Available balance is less than the number of selected clients!",
    inactivePackageAlert: "Warning: The selected WhatsApp number does not have an active template package!",
    startCampaign: "Dispatch & Queue Campaign",
    sendingCampaign: "Queueing Campaign...",
    successAdd: "Client added successfully.",
    successUpdate: "Client updated successfully.",
    successDelete: "Client deleted successfully.",
  },
  ar: {
    title: "إدارة العملاء والرسائل الجماعية",
    subtitle: "إدارة قائمة العملاء الخاصة بك، استعلام رصيد باقات قوالب الواتساب، وإرسال حملات رسائل جماعية.",
    addClient: "إضافة عميل جديد",
    sendBulk: "إرسال رسالة جماعية",
    refresh: "تحديث البيانات",
    templateStatusTitle: "حالة باقات رسائل القوالب (Templates)",
    templateStatusDesc: "تتيح باقة التمبلت إرسال رسائل واتساب جماعية للعملاء بجدولة تلقائية.",
    noNumbersFound: "لم يتم العثور على أرقام واتساب مربوطة.",
    activePackage: "باقة مفعلة",
    inactivePackage: "غير مفعلة أو منتهية",
    remainingMsgs: "رصيد رسائل القوالب المتاح",
    validDates: "فترة الصلاحية",
    searchPlaceholder: "ابحث بالاسم أو رقم الواتساب...",
    clientName: "اسم العميل",
    whatsappNumber: "رقم الواتساب",
    addedOn: "تاريخ الإضافة",
    actions: "الإجراءات",
    noClients: "لا يوجد عملاء مضافين حتى الآن.",
    noClientsDesc: "أضف عميلك الأول لتبدأ بإرسال حملات الرسائل الجماعية.",
    editClient: "تعديل العميل",
    deleteClient: "حذف العميل",
    deleteConfirm: "هل أنت متأكد من رغبتك في حذف هذا العميل؟",
    quickSend: "إرسال رسالة",
    selectedClients: "عميل محدد",
    selectAllCurrentPage: "تحديد الكل بالصفحة",
    deselectAll: "إلغاء التحديد",
    sendToSelected: "إرسال للمحددين",
    page: (current, total) => `صفحة ${current} من ${total}`,
    previous: "السابق",
    next: "التالي",
    modalAddTitle: "إضافة عميل جديد",
    modalEditTitle: "تعديل بيانات العميل",
    modalBulkTitle: "إرسال رسالة جماعية للعملاء (Bulk Template)",
    nameLabel: "اسم العميل بالكامل",
    namePlaceholder: "مثال: أحمد محمد",
    phoneLabel: "رقم هاتف الواتساب",
    phonePlaceholder: "مثال: 201012345678 (مع كود الدولة)",
    phoneHelp: "أدخل الرقم بالصيغة الدولية بدون '+' أو مسافات (مثال: 201012345678)",
    save: "حفظ العميل",
    saving: "جاري الحفظ...",
    cancel: "إلغاء",
    senderNumberLabel: "اختر رقم الواتساب المرسل",
    selectNumberPrompt: "-- اختر رقم الواتساب --",
    messageLabel: "نص الرسالة المراد إرسالها",
    messagePlaceholder: "اكتب نص الرسالة التي ستصل للعملاء المحددين...",
    batchNoticeTitle: "آلية الإرسال بالخلفية والخصم من الرصيد:",
    batchNotice1: "يتم تقسيم العملاء إلى دفعات (بحد أقصى 20 عميلاً كل 5 دقائق).",
    batchNotice2: "يتم خصم الرسالة من الرصيد فقط عند نجاح الإرسال الفعلي لكل عميل.",
    summaryTitle: "ملخص الحملة",
    totalRecipients: "إجمالي المستلمين",
    availableQuota: "رصيد القوالب المتاح",
    estimatedBatches: "عدد الدفعات المتوقعة",
    insufficientQuotaAlert: "تنبيه: رصيد القوالب المتاح أقل من عدد العملاء المحددين!",
    inactivePackageAlert: "تنبيه: رقم الواتساب المختار لا يمتلك باقة قوالب سارية المفعول حالياً!",
    startCampaign: "بدء الإرسال والجدولة الآن",
    sendingCampaign: "جاري جدولة الحملة...",
    successAdd: "تمت إضافة العميل بنجاح.",
    successUpdate: "تم تعديل بيانات العميل بنجاح.",
    successDelete: "تم حذف العميل بنجاح.",
  },
};

function ClientAvatar({ name = "?", size = 36 }) {
  const initials = (name || "?")
    .trim()
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-[#25D366] to-[#128C7E] font-bold text-white shadow-sm"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {initials || "C"}
    </div>
  );
}

export default function ClientsPage() {
  const lang = useSelector((state) => state.ui.lang);
  const isRTL = lang === "ar";
  const t = COPY[lang] ?? COPY.en;

  // Data states
  const [clients, setClients] = useState([]);
  const [pagination, setPagination] = useState({ current_page: 1, total: 0, per_page: 15 });
  const [loadingClients, setLoadingClients] = useState(true);

  const [templateNumbers, setTemplateNumbers] = useState([]);
  const [loadingTemplates, setLoadingTemplates] = useState(true);

  // Filters & selection
  const [search, setSearch] = useState("");
  const [selectedClientIds, setSelectedClientIds] = useState([]);

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [showBulkModal, setShowBulkModal] = useState(false);

  // Form states
  const [addForm, setAddForm] = useState({ name: "", whats_number: "" });
  const [editForm, setEditForm] = useState({ name: "", whats_number: "" });
  const [bulkForm, setBulkForm] = useState({ whats_item_id: "", msg: "" });

  const [submitting, setSubmitting] = useState(false);

  // Load WhatsApp Template Statuses
  const loadTemplateStatuses = useCallback(async () => {
    setLoadingTemplates(true);
    try {
      const res = await getWhatsTemplateStatusItems();
      const list = res.data?.data ?? [];
      setTemplateNumbers(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Could not load WhatsApp template statuses:", err);
    } finally {
      setLoadingTemplates(false);
    }
  }, []);

  // Load Clients List
  const loadClients = useCallback(async (page = 1) => {
    setLoadingClients(true);
    try {
      const res = await getClients({
        page,
        per_page: 15,
        search: search.trim() || undefined,
      });

      const responseData = res.data?.data;
      if (responseData && Array.isArray(responseData.data)) {
        setClients(responseData.data);
        setPagination({
          current_page: responseData.current_page || page,
          total: responseData.total || responseData.data.length,
          per_page: responseData.per_page || 15,
        });
      } else if (Array.isArray(responseData)) {
        setClients(responseData);
        setPagination({ current_page: 1, total: responseData.length, per_page: responseData.length });
      } else {
        setClients([]);
      }
    } catch (err) {
      console.error("Could not load clients:", err);
      toast.error(err.response?.data?.message || (lang === "ar" ? "تعذر تحميل العملاء." : "Could not load clients."));
      setClients([]);
    } finally {
      setLoadingClients(false);
    }
  }, [lang, search]);

  useEffect(() => {
    loadTemplateStatuses();
  }, [loadTemplateStatuses]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadClients(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [loadClients]);

  // Master Checkbox logic
  const allCurrentPageSelected = useMemo(() => {
    if (clients.length === 0) return false;
    return clients.every((c) => selectedClientIds.includes(c.id));
  }, [clients, selectedClientIds]);

  const toggleSelectAllPage = () => {
    if (allCurrentPageSelected) {
      setSelectedClientIds((prev) => prev.filter((id) => !clients.some((c) => c.id === id)));
    } else {
      const currentPageIds = clients.map((c) => c.id);
      setSelectedClientIds((prev) => Array.from(new Set([...prev, ...currentPageIds])));
    }
  };

  const toggleSelectClient = (id) => {
    setSelectedClientIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Add Client
  const handleAddClient = async (e) => {
    e.preventDefault();
    if (!addForm.name.trim() || !addForm.whats_number.trim()) return;

    setSubmitting(true);
    try {
      await createClient({
        name: addForm.name.trim(),
        whats_number: addForm.whats_number.trim().replace(/[^\d]/g, ""),
      });
      toast.success(t.successAdd);
      setShowAddModal(false);
      setAddForm({ name: "", whats_number: "" });
      loadClients(1);
    } catch (err) {
      console.error("Add client error:", err);
      toast.error(err.response?.data?.message || (lang === "ar" ? "تعذر إضافة العميل." : "Could not add client."));
    } finally {
      setSubmitting(false);
    }
  };

  // Edit Client
  const openEditModal = (client) => {
    setEditingClient(client);
    setEditForm({ name: client.name || "", whats_number: client.whats_number || "" });
  };

  const handleEditClient = async (e) => {
    e.preventDefault();
    if (!editingClient) return;

    setSubmitting(true);
    try {
      await updateClient(editingClient.id, {
        name: editForm.name.trim(),
        whats_number: editForm.whats_number.trim().replace(/[^\d]/g, ""),
      });
      toast.success(t.successUpdate);
      setEditingClient(null);
      loadClients(pagination.current_page);
    } catch (err) {
      console.error("Edit client error:", err);
      toast.error(err.response?.data?.message || (lang === "ar" ? "تعذر تعديل العميل." : "Could not update client."));
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Client
  const handleDeleteClient = async (id) => {
    if (!window.confirm(t.deleteConfirm)) return;

    try {
      await deleteClient(id);
      toast.success(t.successDelete);
      setSelectedClientIds((prev) => prev.filter((item) => item !== id));
      loadClients(pagination.current_page);
    } catch (err) {
      console.error("Delete client error:", err);
      toast.error(err.response?.data?.message || (lang === "ar" ? "تعذر حذف العميل." : "Could not delete client."));
    }
  };

  // Open Bulk Modal
  const openBulkModalForClients = (clientIds = []) => {
    if (clientIds.length > 0) {
      setSelectedClientIds(clientIds);
    }
    // Default to the first active WhatsApp number if available
    const activeNum = templateNumbers.find((n) => n.is_package_active);
    setBulkForm({
      whats_item_id: activeNum ? String(activeNum.id) : (templateNumbers[0]?.id ? String(templateNumbers[0].id) : ""),
      msg: "",
    });
    setShowBulkModal(true);
  };

  // Send Bulk Campaign
  const handleSendBulk = async (e) => {
    e.preventDefault();
    if (!bulkForm.whats_item_id || !bulkForm.msg.trim()) {
      toast.error(lang === "ar" ? "يرجى اختيار رقم الواتساب وكتابة نص الرسالة." : "Please select a WhatsApp number and enter a message.");
      return;
    }
    if (selectedClientIds.length === 0) {
      toast.error(lang === "ar" ? "يرجى تحديد عميل واحد على الأقل." : "Please select at least one client.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await sendBulkMessages({
        whats_item_id: Number(bulkForm.whats_item_id),
        client_ids: selectedClientIds,
        msg: bulkForm.msg.trim(),
      });

      const successMsg = res.data?.message || (lang === "ar" ? "تمت جدولة الحملة بنجاح!" : "Bulk messages queued successfully!");
      toast.success(successMsg);
      setShowBulkModal(false);
      setBulkForm({ whats_item_id: "", msg: "" });
      setSelectedClientIds([]);
      // Refresh template status to reflect updated quota if applicable
      loadTemplateStatuses();
    } catch (err) {
      console.error("Bulk message error:", err);
      toast.error(err.response?.data?.message || (lang === "ar" ? "تعذر إرسال الحملة." : "Could not send campaign."));
    } finally {
      setSubmitting(false);
    }
  };

  // Selected WhatsApp Number object for bulk modal
  const selectedNumberObj = useMemo(() => {
    return templateNumbers.find((n) => String(n.id) === String(bulkForm.whats_item_id));
  }, [bulkForm.whats_item_id, templateNumbers]);

  const totalPages = Math.ceil(pagination.total / pagination.per_page) || 1;

  return (
    <main
      className="min-h-screen bg-[var(--background)] px-4 py-8 text-[var(--foreground)] sm:px-6 lg:px-8"
      dir={isRTL ? "rtl" : "ltr"}
    >
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-6">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#25D366]/15 text-[#25D366]">
              <Users className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{t.title}</h1>
              <p className="mt-1 text-xs text-[var(--muted-foreground)] sm:text-sm">{t.subtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                loadClients(pagination.current_page);
                loadTemplateStatuses();
              }}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
              title={t.refresh}
            >
              <RefreshCw className={`h-4 w-4 ${loadingClients || loadingTemplates ? "animate-spin" : ""}`} />
            </button>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-2 text-xs font-semibold text-[var(--foreground)] shadow-sm transition-colors hover:bg-[var(--accent)]"
            >
              <UserPlus className="h-4 w-4 text-[#25D366]" />
              {t.addClient}
            </button>

            <button
              type="button"
              onClick={() => openBulkModalForClients(selectedClientIds)}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#25D366] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
            >
              <Send className="h-4 w-4" />
              {t.sendBulk}
            </button>
          </div>
        </header>

        {/* Section 1: WhatsApp Template Package Status Cards */}
        <section aria-labelledby="template-status-heading" className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 id="template-status-heading" className="text-sm font-bold uppercase tracking-wider text-[var(--foreground)]">
                {t.templateStatusTitle}
              </h2>
              <p className="text-xs text-[var(--muted-foreground)]">{t.templateStatusDesc}</p>
            </div>
          </div>

          {loadingTemplates ? (
            <div className="flex min-h-[100px] items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
              <Loader2 className="h-5 w-5 animate-spin text-[#25D366]" />
            </div>
          ) : templateNumbers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--card)] p-5 text-center text-xs text-[var(--muted-foreground)]">
              {t.noNumbersFound}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {templateNumbers.map((item) => {
                const isActive = item.is_package_active === true;
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-sm transition-all hover:border-[var(--primary)]/40"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-[#25D366]" />
                          <span className="font-mono text-sm font-bold text-[var(--foreground)]" dir="ltr">
                            {item.phone || `#${item.id}`}
                          </span>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            isActive
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                              : "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {isActive ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                          {isActive ? t.activePackage : t.inactivePackage}
                        </span>
                      </div>

                      <div className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-2.5 text-xs">
                        <p className="text-[10px] text-[var(--muted-foreground)]">{t.remainingMsgs}</p>
                        <p className="mt-0.5 text-lg font-extrabold text-[#25D366]">
                          {item.t_msg_number ?? 0}
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-[var(--muted-foreground)]">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {t.validDates}:
                        </span>
                        <span className="font-mono">
                          {item.t_start_date && item.t_end_date
                            ? `${item.t_start_date} → ${item.t_end_date}`
                            : (lang === "ar" ? "غير محدد" : "N/A")}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Section 2: Clients Table & Management */}
        <section aria-labelledby="clients-list-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="clients-list-heading" className="text-base font-bold text-[var(--foreground)]">
              {lang === "ar" ? "قائمة العملاء" : "Clients Directory"} ({pagination.total})
            </h2>

            {/* Selection actions bar */}
            {selectedClientIds.length > 0 && (
              <div className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)]">
                <span>
                  {selectedClientIds.length} {t.selectedClients}
                </span>
                <button
                  type="button"
                  onClick={() => openBulkModalForClients(selectedClientIds)}
                  className="rounded bg-[#25D366] px-2.5 py-1 text-[11px] font-bold text-white hover:opacity-95"
                >
                  {t.sendToSelected}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedClientIds([])}
                  className="text-[11px] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                >
                  {t.deselectAll}
                </button>
              </div>
            )}
          </div>

          {/* Search Bar */}
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--card)] py-2 pe-3 ps-9 text-xs outline-none transition-colors focus:border-[#25D366]"
            />
          </div>

          {/* Table Container */}
          <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="border-b border-[var(--border)] bg-[var(--muted)]/50 text-[var(--muted-foreground)]">
                  <tr>
                    <th scope="col" className="w-10 px-4 py-3 text-start">
                      <button
                        type="button"
                        onClick={toggleSelectAllPage}
                        className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                        title={t.selectAllCurrentPage}
                      >
                        {allCurrentPageSelected ? (
                          <CheckSquare className="h-4 w-4 text-[#25D366]" />
                        ) : (
                          <Square className="h-4 w-4" />
                        )}
                      </button>
                    </th>
                    <th scope="col" className="px-4 py-3 text-start font-semibold">
                      {t.clientName}
                    </th>
                    <th scope="col" className="px-4 py-3 text-start font-semibold">
                      {t.whatsappNumber}
                    </th>
                    <th scope="col" className="px-4 py-3 text-start font-semibold">
                      {t.addedOn}
                    </th>
                    <th scope="col" className="px-4 py-3 text-end font-semibold">
                      {t.actions}
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[var(--border)]">
                  {loadingClients ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-[var(--muted-foreground)]">
                        <div className="inline-flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin text-[#25D366]" />
                          <span>{lang === "ar" ? "جاري تحميل العملاء..." : "Loading clients..."}</span>
                        </div>
                      </td>
                    </tr>
                  ) : clients.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center">
                        <Users className="mx-auto h-8 w-8 stroke-1 text-[var(--muted-foreground)]/50" />
                        <p className="mt-2 text-sm font-semibold text-[var(--foreground)]">{t.noClients}</p>
                        <p className="mt-1 text-xs text-[var(--muted-foreground)]">{t.noClientsDesc}</p>
                      </td>
                    </tr>
                  ) : (
                    clients.map((client) => {
                      const isSelected = selectedClientIds.includes(client.id);
                      const cleanPhone = (client.whats_number || "").replace(/[^\d]/g, "");

                      return (
                        <tr
                          key={client.id}
                          className={`transition-colors hover:bg-[var(--muted)]/40 ${
                            isSelected ? "bg-[#25D366]/5" : ""
                          }`}
                        >
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => toggleSelectClient(client.id)}
                              className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                            >
                              {isSelected ? (
                                <CheckSquare className="h-4 w-4 text-[#25D366]" />
                              ) : (
                                <Square className="h-4 w-4" />
                              )}
                            </button>
                          </td>

                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <ClientAvatar name={client.name} size={32} />
                              <span className="font-semibold text-[var(--foreground)]">{client.name}</span>
                            </div>
                          </td>

                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs text-[var(--foreground)]" dir="ltr">
                                {client.whats_number}
                              </span>
                              {cleanPhone && (
                                <a
                                  href={`https://wa.me/${cleanPhone}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[var(--muted-foreground)] transition-colors hover:bg-[var(--accent)] hover:text-[#25D366]"
                                  title="WhatsApp Web"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                              )}
                            </div>
                          </td>

                          <td className="px-4 py-3 text-[var(--muted-foreground)] font-mono text-[11px]">
                            {client.created_at ? new Date(client.created_at).toLocaleDateString() : "—"}
                          </td>

                          <td className="px-4 py-3 text-end">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openBulkModalForClients([client.id])}
                                className="inline-flex h-7 items-center gap-1 rounded-md bg-[#25D366]/10 px-2 text-[11px] font-semibold text-[#25D366] hover:bg-[#25D366]/20"
                                title={t.quickSend}
                              >
                                <Send className="h-3 w-3" />
                                <span>{t.quickSend}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => openEditModal(client)}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--muted-foreground)] hover:bg-[var(--accent)] hover:text-[var(--foreground)]"
                                title={t.editClient}
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteClient(client.id)}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-md text-rose-500 hover:bg-rose-500/10"
                                title={t.deleteClient}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination footer */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-[var(--border)] px-4 py-3 text-xs text-[var(--muted-foreground)]">
                <span>{t.page(pagination.current_page, totalPages)}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={pagination.current_page <= 1}
                    onClick={() => loadClients(pagination.current_page - 1)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>{t.previous}</span>
                  </button>
                  <button
                    type="button"
                    disabled={pagination.current_page >= totalPages}
                    onClick={() => loadClients(pagination.current_page + 1)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 disabled:opacity-40"
                  >
                    <span>{t.next}</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Modal: Add Client */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div
              className="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl"
              dir={isRTL ? "rtl" : "ltr"}
            >
              <div className="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-3">
                <div className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5 text-[#25D366]" />
                  <h3 className="text-base font-bold text-[var(--foreground)]">{t.modalAddTitle}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-lg p-1 text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleAddClient} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold">{t.nameLabel} *</label>
                  <input
                    type="text"
                    required
                    maxLength={255}
                    value={addForm.name}
                    onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                    placeholder={t.namePlaceholder}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-[#25D366]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">{t.phoneLabel} *</label>
                  <input
                    type="text"
                    required
                    maxLength={50}
                    value={addForm.whats_number}
                    onChange={(e) => setAddForm({ ...addForm, whats_number: e.target.value })}
                    placeholder={t.phonePlaceholder}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-[#25D366]"
                  />
                  <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">{t.phoneHelp}</p>
                </div>

                <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="rounded-lg border border-[var(--border)] px-4 py-2 text-xs font-semibold text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-5 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50"
                  >
                    {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>{t.save}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Edit Client */}
        {editingClient && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div
              className="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl"
              dir={isRTL ? "rtl" : "ltr"}
            >
              <div className="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-3">
                <div className="flex items-center gap-2">
                  <Edit2 className="h-5 w-5 text-[#25D366]" />
                  <h3 className="text-base font-bold text-[var(--foreground)]">{t.modalEditTitle}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingClient(null)}
                  className="rounded-lg p-1 text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleEditClient} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold">{t.nameLabel}</label>
                  <input
                    type="text"
                    required
                    maxLength={255}
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-[#25D366]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">{t.phoneLabel}</label>
                  <input
                    type="text"
                    required
                    maxLength={50}
                    value={editForm.whats_number}
                    onChange={(e) => setEditForm({ ...editForm, whats_number: e.target.value })}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-[#25D366]"
                  />
                </div>

                <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => setEditingClient(null)}
                    className="rounded-lg border border-[var(--border)] px-4 py-2 text-xs font-semibold text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-5 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50"
                  >
                    {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>{t.save}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Bulk Campaign Dispatch */}
        {showBulkModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-xl"
              dir={isRTL ? "rtl" : "ltr"}
            >
              <div className="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-3">
                <div className="flex items-center gap-2">
                  <Send className="h-5 w-5 text-[#25D366]" />
                  <h3 className="text-base font-bold text-[var(--foreground)]">{t.modalBulkTitle}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBulkModal(false)}
                  className="rounded-lg p-1 text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSendBulk} className="space-y-4">
                {/* Sender WhatsApp Number Selector */}
                <div>
                  <label className="mb-1 block text-xs font-semibold">{t.senderNumberLabel} *</label>
                  <select
                    required
                    value={bulkForm.whats_item_id}
                    onChange={(e) => setBulkForm({ ...bulkForm, whats_item_id: e.target.value })}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-[#25D366]"
                  >
                    <option value="">{t.selectNumberPrompt}</option>
                    {templateNumbers.map((num) => (
                      <option key={num.id} value={num.id}>
                        {num.phone || `#${num.id}`} — (
                        {num.is_package_active
                          ? (lang === "ar" ? `باقة نشطة · رصيد: ${num.t_msg_number}` : `Active · Quota: ${num.t_msg_number}`)
                          : (lang === "ar" ? "باقة غير مفعلة" : "Inactive package")}
                        )
                      </option>
                    ))}
                  </select>
                </div>

                {/* Validation Warnings for selected number */}
                {selectedNumberObj && !selectedNumberObj.is_package_active && (
                  <div className="flex items-start gap-2 rounded-lg border border-rose-500/20 bg-rose-500/10 p-2.5 text-xs text-rose-600 dark:text-rose-400">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{t.inactivePackageAlert}</span>
                  </div>
                )}

                {selectedNumberObj && selectedNumberObj.is_package_active && (selectedNumberObj.t_msg_number < selectedClientIds.length) && (
                  <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/10 p-2.5 text-xs text-amber-600 dark:text-amber-400">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{t.insufficientQuotaAlert}</span>
                  </div>
                )}

                {/* Message Text */}
                <div>
                  <label className="mb-1 block text-xs font-semibold">{t.messageLabel} *</label>
                  <textarea
                    required
                    rows={4}
                    value={bulkForm.msg}
                    onChange={(e) => setBulkForm({ ...bulkForm, msg: e.target.value })}
                    placeholder={t.messagePlaceholder}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-[#25D366]"
                  />
                </div>

                {/* Batch Notice Box */}
                <div className="rounded-lg bg-[var(--muted)]/60 p-3 text-xs space-y-1">
                  <p className="font-semibold text-[var(--foreground)] flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#25D366]" />
                    {t.batchNoticeTitle}
                  </p>
                  <p className="text-[var(--muted-foreground)]">• {t.batchNotice1}</p>
                  <p className="text-[var(--muted-foreground)]">• {t.batchNotice2}</p>
                </div>

                {/* Campaign Summary Card */}
                <div className="grid grid-cols-3 gap-2 rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 text-center text-xs">
                  <div>
                    <p className="text-[10px] text-[var(--muted-foreground)]">{t.totalRecipients}</p>
                    <p className="mt-0.5 font-bold text-base text-[var(--foreground)]">
                      {selectedClientIds.length}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[var(--muted-foreground)]">{t.availableQuota}</p>
                    <p className="mt-0.5 font-bold text-base text-[#25D366]">
                      {selectedNumberObj ? selectedNumberObj.t_msg_number ?? 0 : "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[var(--muted-foreground)]">{t.estimatedBatches}</p>
                    <p className="mt-0.5 font-bold text-base text-[var(--foreground)]">
                      {Math.ceil(selectedClientIds.length / 20) || 1}
                    </p>
                  </div>
                </div>

                {/* Submit Actions */}
                <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => setShowBulkModal(false)}
                    className="rounded-lg border border-[var(--border)] px-4 py-2 text-xs font-semibold text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || selectedClientIds.length === 0 || !bulkForm.whats_item_id}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-5 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50"
                  >
                    {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>{submitting ? t.sendingCampaign : t.startCampaign}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
