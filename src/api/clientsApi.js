import axiosInstance from "./axiosInstance";
import { API_ENDPOINTS } from "../utils/constants";

// 1. استعراض العملاء (مع البحث والـ Pagination أو all)
export const getClients = (params = {}) =>
  axiosInstance.get(API_ENDPOINTS.CLIENTS.LIST, { params });

// 2. عرض تفاصيل عميل محدد
export const getClient = (id) =>
  axiosInstance.get(API_ENDPOINTS.CLIENTS.DETAIL(id));

// 3. إضافة عميل جديد
export const createClient = (data) =>
  axiosInstance.post(API_ENDPOINTS.CLIENTS.CREATE, data);

// 4. تعديل بيانات عميل
export const updateClient = (id, data) =>
  axiosInstance.put(API_ENDPOINTS.CLIENTS.UPDATE(id), data);

// 5. حذف عميل
export const deleteClient = (id) =>
  axiosInstance.delete(API_ENDPOINTS.CLIENTS.DELETE(id));

// 6. إرسال الرسائل الجماعية للعملاء المحددين
export const sendBulkMessages = (data) =>
  axiosInstance.post(API_ENDPOINTS.CLIENTS.SEND_MESSAGES, data);

// 7. استعلام حالة باقات التمبلت لكل أرقام الواتساب
export const getWhatsTemplateStatusItems = () =>
  axiosInstance.get(API_ENDPOINTS.WHATSAPP.TEMPLATE_STATUS_ITEMS);
