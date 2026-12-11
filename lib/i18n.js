"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";

const fr = {
  appName: "Daftar",
  tagline: "Le registre de votre école de soutien",
  dashboard: "Accueil", students: "Élèves", groups: "Groupes", attendance: "Présence",
  payments: "Paiements", teachers: "Profs", staff: "Équipe", settings: "Réglages",
  signIn: "Se connecter", signUp: "Créer un compte", signOut: "Se déconnecter",
  email: "E-mail", password: "Mot de passe", haveAccount: "Déjà un compte ? Se connecter",
  noAccount: "Pas encore de compte ? Créer un compte",
  checkEmail: "Compte créé. Ouvrez l'e-mail de confirmation, puis connectez-vous.",
  invitedHint: "Membre d'une équipe ? Créez votre compte avec l'e-mail que le directeur a enregistré.",
  createCentre: "Créer votre école", centreName: "Nom de l'école", city: "Ville",
  createCentreBtn: "Créer l'école", noCentre: "Ce compte n'appartient à aucune école.",
  orAskInvite: "Si vous êtes enseignant ou réceptionniste, demandez au directeur de vous ajouter avec cet e-mail :",
  collected: "Encaissé ce mois", expected: "attendus", unpaid: "Impayés",
  unpaidList: "Qui n'a pas payé", today: "Séances aujourd'hui", noSessionToday: "Aucune séance aujourd'hui.",
  remind: "Rappel WhatsApp", collect: "Encaisser", allPaid: "Tout le monde a payé ce mois-ci.",
  search: "Rechercher…", add: "Ajouter", edit: "Modifier", save: "Enregistrer", cancel: "Annuler",
  delete: "Supprimer", close: "Fermer", saved: "Enregistré", error: "Erreur",
  name: "Nom complet", level: "Niveau", parentPhone: "Téléphone du parent", phone: "Téléphone",
  levels: ["Primaire", "Moyen (CEM)", "Secondaire (Lycée)"],
  days: ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"],
  subject: "Matière / nom du groupe", teacher: "Enseignant", noTeacher: "Sans enseignant",
  schedule: "Jours", time: "Heure", room: "Salle", fee: "Frais mensuels (DA)", capacity: "Places",
  perMonth: "DA / mois", places: "places", groupsOf: "Groupes",
  noStudents: "Aucun élève pour l'instant.", noGroups: "Aucun groupe. Créez d'abord un groupe.",
  noTeachers: "Aucun enseignant pour l'instant.",
  present: "Présent", absent: "Absent", saveAttendance: "Enregistrer la présence", date: "Date",
  chooseGroup: "Choisir un groupe", month: "Mois", student: "Élève", group: "Groupe", amount: "Montant",
  status: "Statut", paid: "Payé", due: "À payer", method: "Mode", cash: "Espèces",
  chargily: "Chargily (CIB/Edahabia)", baridimob: "BaridiMob", receipt: "Reçu", copy: "Copier",
  copied: "Copié", print: "Imprimer", receiptTitle: "REÇU DE PAIEMENT", receiptNo: "N°",
  allGroups: "Tous les groupes", cancelPayment: "Annuler ce paiement",
  payMode: "Mode de rémunération", pct: "% des frais encaissés", perSession: "DA par séance",
  rate: "Taux", sessions: "Séances", toPay: "À verser", da: "DA",
  inviteStaff: "Ajouter un membre", role: "Rôle", roles: { owner: "Directeur", receptionist: "Réceptionniste", teacher: "Enseignant" },
  linkTeacher: "Fiche enseignant liée", pending: "Invitation en attente", active: "Actif",
  inviteHint: "La personne crée son compte sur Daftar avec cet e-mail et voit l'école automatiquement.",
  language: "Langue", centre: "École", confirmDelete: "Supprimer définitivement ?",
  msg: (n, g, m, c) => `Bonjour, petit rappel : le paiement de ${n} pour ${g} (${m}) est en attente. Merci — ${c}`,
  loading: "Chargement…", required: "Champ obligatoire", students_n: "élèves",
  teacherHome: "Vos groupes aujourd'hui", markAttendance: "Faire l'appel",
  thisMonthSessions: "Vos séances ce mois", enrolled: "Inscrits",
  more: "Plus", menu: "Menu", prevMonth: "Mois précédent", nextMonth: "Mois suivant",
  goodMorning: "Bonjour", goodEvening: "Bonsoir",
  addStudent: "Ajouter un élève", addGroup: "Créer un groupe", addTeacher: "Ajouter un enseignant",
  emptyStudentsHint: "Ajoutez vos élèves pour suivre leur présence et leurs paiements.",
  emptyGroupsHint: "Un groupe, c'est une matière, un niveau, des jours et des frais mensuels.",
  emptyTeachersHint: "Ajoutez vos enseignants pour calculer leur paie à partir de la présence.",
  noMatch: "Aucun résultat pour cette recherche.",
  allPaidHint: "Aucun rappel à envoyer pour l'instant.",
  noSessionHint: "Profitez-en pour préparer la semaine.",
  feat1: "Qui a payé, mois par mois", feat2: "Qui est venu à chaque séance", feat3: "Ce que chaque enseignant doit recevoir",
};

const ar = {
  appName: "دفتر",
  tagline: "سجل مدرستك للدروس الخصوصية",
  dashboard: "الرئيسية", students: "التلاميذ", groups: "الأفواج", attendance: "الحضور",
  payments: "المدفوعات", teachers: "الأساتذة", staff: "الفريق", settings: "الإعدادات",
  signIn: "تسجيل الدخول", signUp: "إنشاء حساب", signOut: "تسجيل الخروج",
  email: "البريد الإلكتروني", password: "كلمة السر", haveAccount: "عندك حساب؟ سجل الدخول",
  noAccount: "ما عندكش حساب؟ أنشئ حساب",
  checkEmail: "تم إنشاء الحساب. افتح رسالة التأكيد ثم سجل الدخول.",
  invitedHint: "عضو في فريق؟ أنشئ حسابك بنفس البريد الذي سجله المدير.",
  createCentre: "أنشئ مدرستك", centreName: "اسم المدرسة", city: "المدينة",
  createCentreBtn: "إنشاء المدرسة", noCentre: "هذا الحساب غير مرتبط بأي مدرسة.",
  orAskInvite: "إذا كنت أستاذًا أو موظف استقبال، اطلب من المدير إضافتك بهذا البريد:",
  collected: "المحصّل هذا الشهر", expected: "متوقعة", unpaid: "غير مدفوع",
  unpaidList: "من لم يدفع", today: "حصص اليوم", noSessionToday: "لا توجد حصص اليوم.",
  remind: "تذكير واتساب", collect: "تحصيل", allPaid: "الجميع دفع هذا الشهر.",
  search: "بحث…", add: "إضافة", edit: "تعديل", save: "حفظ", cancel: "إلغاء",
  delete: "حذف", close: "إغلاق", saved: "تم الحفظ", error: "خطأ",
  name: "الاسم الكامل", level: "المستوى", parentPhone: "هاتف الولي", phone: "الهاتف",
  levels: ["ابتدائي", "متوسط", "ثانوي"],
  days: ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
  subject: "المادة / اسم الفوج", teacher: "الأستاذ", noTeacher: "بدون أستاذ",
  schedule: "الأيام", time: "الساعة", room: "القاعة", fee: "المبلغ الشهري (دج)", capacity: "المقاعد",
  perMonth: "دج / شهر", places: "مقاعد", groupsOf: "الأفواج",
  noStudents: "لا يوجد تلاميذ بعد.", noGroups: "لا توجد أفواج. أنشئ فوجًا أولاً.",
  noTeachers: "لا يوجد أساتذة بعد.",
  present: "حاضر", absent: "غائب", saveAttendance: "حفظ الحضور", date: "التاريخ",
  chooseGroup: "اختر فوجًا", month: "الشهر", student: "التلميذ", group: "الفوج", amount: "المبلغ",
  status: "الحالة", paid: "مدفوع", due: "غير مدفوع", method: "الطريقة", cash: "نقدًا",
  chargily: "شارجيلي (CIB/الذهبية)", baridimob: "بريدي موب", receipt: "وصل", copy: "نسخ",
  copied: "تم النسخ", print: "طباعة", receiptTitle: "وصل دفع", receiptNo: "رقم",
  allGroups: "كل الأفواج", cancelPayment: "إلغاء هذا الدفع",
  payMode: "طريقة الأجر", pct: "% من المبالغ المحصلة", perSession: "دج للحصة",
  rate: "النسبة / المبلغ", sessions: "الحصص", toPay: "المستحق", da: "دج",
  inviteStaff: "إضافة عضو", role: "الدور", roles: { owner: "المدير", receptionist: "الاستقبال", teacher: "أستاذ" },
  linkTeacher: "بطاقة الأستاذ", pending: "دعوة معلقة", active: "نشط",
  inviteHint: "ينشئ الشخص حسابه في دفتر بهذا البريد ويرى المدرسة تلقائيًا.",
  language: "اللغة", centre: "المدرسة", confirmDelete: "حذف نهائي؟",
  msg: (n, g, m, c) => `السلام عليكم، تذكير: دفع ${n} لفوج ${g} (${m}) لم يتم بعد. شكرًا — ${c}`,
  loading: "جاري التحميل…", required: "حقل إجباري", students_n: "تلاميذ",
  teacherHome: "أفواجك اليوم", markAttendance: "تسجيل الحضور",
  thisMonthSessions: "حصصك هذا الشهر", enrolled: "المسجلون",
  more: "المزيد", menu: "القائمة", prevMonth: "الشهر السابق", nextMonth: "الشهر التالي",
  goodMorning: "صباح الخير", goodEvening: "مساء الخير",
  addStudent: "إضافة تلميذ", addGroup: "إنشاء فوج", addTeacher: "إضافة أستاذ",
  emptyStudentsHint: "أضف تلاميذك لمتابعة حضورهم ومدفوعاتهم.",
  emptyGroupsHint: "الفوج هو مادة ومستوى وأيام ومبلغ شهري.",
  emptyTeachersHint: "أضف أساتذتك لحساب أجورهم من الحضور.",
  noMatch: "لا توجد نتائج لهذا البحث.",
  allPaidHint: "لا توجد تذكيرات لإرسالها الآن.",
  noSessionHint: "فرصة لتحضير الأسبوع.",
  feat1: "من دفع، شهرًا بشهر", feat2: "من حضر في كل حصة", feat3: "مستحقات كل أستاذ",
};

const DICTS = { fr, ar };
const I18nCtx = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState("fr");
  useEffect(() => {
    try { const l = localStorage.getItem("daftar-lang"); if (l === "ar" || l === "fr") setLangState(l); } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  const setLang = useCallback((l) => { setLangState(l); try { localStorage.setItem("daftar-lang", l); } catch {} }, []);
  const t = DICTS[lang];
  return <I18nCtx.Provider value={{ lang, setLang, t }}>{children}</I18nCtx.Provider>;
}

export const useI18n = () => useContext(I18nCtx);
