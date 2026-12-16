import type { LanguagePreference } from "../types/preferences";

export interface DashboardTranslations {
  yourSpace: string;
  welcome: string;
  intro: string;
  signOut: string;
  theme: string;
  light: string;
  dark: string;
  language: string;
  english: string;
  arabic: string;
  search: string;
  filterPriority: string;
  allPriorities: string;
  sortBy: string;
  priority: string;
  createdNewest: string;
  editedNewest: string;
  high: string;
  medium: string;
  low: string;
  addTask: string;
  taskTitle: string;
  taskTitlePlaceholder: string;
  descriptionOptional: string;
  addNote: string;
  adding: string;
  yourTasks: string;
  task: string;
  tasks: string;
  loading: string;
  emptyTitle: string;
  emptyDescription: string;
  retry: string;
  completed: string;
  inProgress: string;
  edit: string;
  delete: string;
  cancel: string;
  saveChanges: string;
  saving: string;
  editTitle: string;
  editDescription: string;
  deleteConfirm: string;
  loadError: string;
  addError: string;
  updateError: string;
  toggleError: string;
  deleteError: string;
  priorityLabel: string;
  settingsError: string;
  markComplete: string;
  markIncomplete: string;
}

const TRANSLATIONS: Record<LanguagePreference, DashboardTranslations> = {
  EN: {
    yourSpace: "Your space",
    welcome: "Welcome",
    intro: "Plan it. Tick it. Done.",
    signOut: "Sign out",
    theme: "Theme",
    light: "Light",
    dark: "Dark",
    language: "Language",
    english: "English",
    arabic: "العربية",
    search: "Search tasks by name…",
    filterPriority: "Filter by priority",
    allPriorities: "All priorities",
    sortBy: "Sort by",
    priority: "Priority",
    createdNewest: "Date created (newest)",
    editedNewest: "Last edited (newest)",
    high: "High",
    medium: "Medium",
    low: "Low",
    addTask: "Add a task",
    taskTitle: "Task title",
    taskTitlePlaceholder: "What would you like to get done?",
    descriptionOptional: "Description (optional)",
    addNote: "Add a note (optional)",
    adding: "Adding…",
    yourTasks: "Your tasks",
    task: "task",
    tasks: "tasks",
    loading: "Gathering your tasks…",
    emptyTitle: "A fresh start",
    emptyDescription: "No tasks match right now. Add a task or adjust your search and filters.",
    retry: "Try again",
    completed: "Completed",
    inProgress: "In progress",
    edit: "Edit",
    delete: "Delete",
    cancel: "Cancel",
    saveChanges: "Save changes",
    saving: "Saving…",
    editTitle: "Task title",
    editDescription: "Task description",
    deleteConfirm: "Delete this task? This can't be undone.",
    loadError: "We couldn't load your tasks.",
    addError: "Your task wasn't added.",
    updateError: "Your changes weren't saved.",
    toggleError: "Your task status wasn't changed.",
    deleteError: "Your task wasn't deleted.",
    priorityLabel: "Priority",
    settingsError: "Settings could not be saved.",
    markComplete: "Mark as complete",
    markIncomplete: "Mark as incomplete"
  },
  AR: {
    yourSpace: "مساحتك",
    welcome: "مرحباً",
    intro: "مساحة هادئة لخططك وأولوياتك والخطوة الصغيرة التالية.",
    signOut: "تسجيل الخروج",
    theme: "المظهر",
    light: "فاتح",
    dark: "داكن",
    language: "اللغة",
    english: "English",
    arabic: "العربية",
    search: "ابحث عن مهمة بالاسم…",
    filterPriority: "تصفية حسب الأولوية",
    allPriorities: "كل الأولويات",
    sortBy: "ترتيب حسب",
    priority: "الأولوية",
    createdNewest: "تاريخ الإنشاء (الأحدث)",
    editedNewest: "آخر تعديل (الأحدث)",
    high: "عالية",
    medium: "متوسطة",
    low: "منخفضة",
    addTask: "أضف مهمة",
    taskTitle: "عنوان المهمة",
    taskTitlePlaceholder: "ما الذي تريد إنجازه؟",
    descriptionOptional: "الوصف (اختياري)",
    addNote: "أضف ملاحظة (اختياري)",
    adding: "جارٍ الإضافة…",
    yourTasks: "مهامك",
    task: "مهمة",
    tasks: "مهام",
    loading: "جارٍ تحميل مهامك…",
    emptyTitle: "بداية جديدة",
    emptyDescription: "لا توجد مهام مطابقة. أضف مهمة أو غيّر البحث والتصفية.",
    retry: "حاول مرة أخرى",
    completed: "مكتملة",
    inProgress: "قيد التنفيذ",
    edit: "تعديل",
    delete: "حذف",
    cancel: "إلغاء",
    saveChanges: "حفظ التغييرات",
    saving: "جارٍ الحفظ…",
    editTitle: "عنوان المهمة",
    editDescription: "وصف المهمة",
    deleteConfirm: "هل تريد حذف هذه المهمة؟ لا يمكن التراجع عن ذلك.",
    loadError: "تعذر تحميل مهامك.",
    addError: "تعذرت إضافة المهمة.",
    updateError: "تعذر حفظ التغييرات.",
    toggleError: "تعذر تغيير حالة المهمة.",
    deleteError: "تعذر حذف المهمة.",
    priorityLabel: "الأولوية",
    settingsError: "تعذر حفظ الإعدادات.",
    markComplete: "وضع علامة مكتملة",
    markIncomplete: "وضع علامة غير مكتملة"
  }
};

export const getDashboardTranslations = (language: LanguagePreference): DashboardTranslations => TRANSLATIONS[language];
