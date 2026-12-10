/* إعدادات منصة دروس الفقه التفاعلية — جامعة طيبة
 * - إذا تركت supabaseUrl فارغًا: تعمل المنصة تلقائيًّا في وضع المحاكاة المحلي (BroadcastChannel).
 * - مع بيانات مشروع Supabase والمفتاح القابل للنشر (sb_publishable_...): تعمل بالبث الحي في القاعة.
 */
window.FIQH_CONFIG = {
  institution: "جامعة طيبة — قسم الدراسات الإسلامية",
  courseCode: "ISLM 124",
  courseTitle: "فقه الطهارة والصلاة",
  mode: "auto", // "auto" | "local" | "supabase"
  supabaseUrl: "https://shmjbqfkqjgqkomvctpk.supabase.co",
  supabaseAnonKey: "sb_publishable_V9DdWOuVOHCj6J_frT6ryg_dTOsIvdD",
  defaultSessionCode: "4829"
};
