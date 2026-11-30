import { loadEnvConfig } from "@next/env";
import { PrismaClient, type Project, type ProjectCategory } from "@prisma/client";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { getR2Config, getR2ObjectUrl, headR2Object, isR2ObjectUrl, putR2Object, readR2Object } from "../lib/r2-storage";

loadEnvConfig(process.cwd());

type LocalizedText = { en: string; ka: string; ru: string };
type PortfolioProject = {
  slug: string;
  title: LocalizedText;
  clientName: string;
  categorySlug: string;
  summary: LocalizedText;
  solution: LocalizedText;
  scope: LocalizedText;
  imageFile: string;
  imageAlt: LocalizedText;
  featured: boolean;
};
type PortfolioCategory = { slug: string; name: LocalizedText };
type PreparedImage = {
  slug: string;
  filename: string;
  inputBytes: number;
  bytes: Buffer;
  size: number;
  contentType: string;
  extension: string;
  sha256: string;
  alt: LocalizedText;
  width: number;
  height: number;
  pathname: string;
  url: string;
  mediaAssetId: string | null;
  needsMediaAsset: boolean;
  needsUpload: boolean;
  reused: boolean;
};

const categories: PortfolioCategory[] = [
  { slug: "it-infrastructure", name: { en: "IT Infrastructure", ka: "IT ინფრასტრუქტურა", ru: "ИТ-инфраструктура" } },
  { slug: "low-voltage-engineering", name: { en: "Low-voltage engineering", ka: "დაბალდენიანი სისტემების ინჟინერია", ru: "Слаботочные системы" } },
  { slug: "power-ups-solutions", name: { en: "Power & UPS Solutions", ka: "ელექტრომომარაგება და უწყვეტი კვების სისტემები", ru: "Электропитание и системы ИБП" } },
  { slug: "engineering-design-consulting", name: { en: "Engineering Design & Consulting", ka: "საინჟინრო პროექტირება და კონსულტაცია", ru: "Инженерное проектирование и консалтинг" } },
];

const projects: PortfolioProject[] = [
  {
    slug: "metropoli", title: { en: "Metropoli", ka: "მეტროპოლი", ru: "Метрополи" }, clientName: "Metropoli", categorySlug: "low-voltage-engineering",
    summary: { en: "A residential development project with a confirmed scope covering complete low-voltage systems implementation.", ka: "საცხოვრებელი პროექტი, რომლის დადასტურებული სამუშაოების მოცულობა დაბალდენიანი სისტემების სრულ დანერგვას მოიცავს.", ru: "Проект жилой застройки, в подтверждённый объём работ которого вошло комплексное внедрение слаботочных систем." },
    solution: { en: "The project record confirms complete low-voltage systems implementation for Metropoli.", ka: "პროექტის ჩანაწერში მეტროპოლისთვის დაბალდენიანი სისტემების სრული დანერგვაა მითითებული.", ru: "В проектной записи для Metropoli указано комплексное внедрение слаботочных систем." },
    scope: { en: "Complete low-voltage systems implementation", ka: "დაბალდენიანი სისტემების სრული დანერგვა", ru: "Комплексное внедрение слаботочных систем" },
    imageFile: "metropoli.jpg", imageAlt: { en: "Architectural visualization of the Metropoli residential development", ka: "მეტროპოლის საცხოვრებელი კომპლექსის არქიტექტურული ვიზუალიზაცია", ru: "Архитектурная визуализация жилого комплекса Metropoli" }, featured: false,
  },
  {
    slug: "zioni", title: { en: "Zioni", ka: "ზიონი", ru: "Зиони" }, clientName: "Zioni", categorySlug: "low-voltage-engineering",
    summary: { en: "Low-voltage systems engineering design and implementation for the Zioni project.", ka: "ზიონის პროექტისთვის დაბალდენიანი სისტემების საინჟინრო პროექტირება და დანერგვა.", ru: "Инженерное проектирование и внедрение слаботочных систем для проекта Zioni." },
    solution: { en: "The recorded scope combines engineering design with implementation of low-voltage systems for Zioni.", ka: "პროექტის ჩანაწერში ზიონის დაბალდენიანი სისტემებისთვის საინჟინრო პროექტირება და დანერგვაა მითითებული.", ru: "В проектной записи для Zioni указаны инженерное проектирование и внедрение слаботочных систем." },
    scope: { en: "Low-voltage systems engineering design and implementation", ka: "დაბალდენიანი სისტემების საინჟინრო პროექტირება და დანერგვა", ru: "Инженерное проектирование и внедрение слаботочных систем" },
    imageFile: "zioni.png", imageAlt: { en: "Architectural visualization of the Zioni building", ka: "ზიონის შენობის არქიტექტურული ვიზუალიზაცია", ru: "Архитектурная визуализация здания Zioni" }, featured: false,
  },
  {
    slug: "vako-motors", title: { en: "Vako Motors", ka: "ვაკო მოტორსი", ru: "Вако Моторс" }, clientName: "Vako Motors", categorySlug: "low-voltage-engineering",
    summary: { en: "A low-voltage systems project for an automotive business, covering complete implementation.", ka: "საავტომობილო ბიზნესისთვის განკუთვნილი პროექტი, რომელიც დაბალდენიანი სისტემების სრულ დანერგვას მოიცავს.", ru: "Проект для автомобильной компании, включавший комплексное внедрение слаботочных систем." },
    solution: { en: "Vako Motors' confirmed scope is complete implementation of low-voltage systems.", ka: "ვაკო მოტორსის დადასტურებული სამუშაოების მოცულობა დაბალდენიანი სისტემების სრულ დანერგვას მოიცავს.", ru: "Подтверждённый объём работ для Vako Motors — комплексное внедрение слаботочных систем." },
    scope: { en: "Complete low-voltage systems implementation", ka: "დაბალდენიანი სისტემების სრული დანერგვა", ru: "Комплексное внедрение слаботочных систем" },
    imageFile: "vako.png", imageAlt: { en: "Vako Motors logo", ka: "ვაკო მოტორსის ლოგო", ru: "Логотип Vako Motors" }, featured: false,
  },
  {
    slug: "sakeni-commercial", title: { en: "Sakeni Commercial", ka: "საქენი კომერციული", ru: "Сакени Коммершиал" }, clientName: "Sakeni Commercial", categorySlug: "low-voltage-engineering",
    summary: { en: "A commercial development project with low-voltage systems engineering design and implementation in scope.", ka: "კომერციული პროექტი, რომლის მოცულობა დაბალდენიანი სისტემების საინჟინრო პროექტირებასა და დანერგვას მოიცავს.", ru: "Коммерческий проект, включавший инженерное проектирование и внедрение слаботочных систем." },
    solution: { en: "The documented work for Sakeni Commercial combines low-voltage systems design and implementation.", ka: "საქენი კომერციულის დოკუმენტირებული სამუშაოები დაბალდენიანი სისტემების პროექტირებასა და დანერგვას აერთიანებს.", ru: "Документированный объём работ Sakeni Commercial объединяет проектирование и внедрение слаботочных систем." },
    scope: { en: "Low-voltage systems engineering design and implementation", ka: "დაბალდენიანი სისტემების საინჟინრო პროექტირება და დანერგვა", ru: "Инженерное проектирование и внедрение слаботочных систем" },
    imageFile: "sakeni.png", imageAlt: { en: "Architectural visualization of the Sakeni Commercial building", ka: "საქენი კომერციულის შენობის არქიტექტურული ვიზუალიზაცია", ru: "Архитектурная визуализация здания Sakeni Commercial" }, featured: false,
  },
  {
    slug: "gmp", title: { en: "GMP", ka: "GMP", ru: "GMP" }, clientName: "GMP", categorySlug: "power-ups-solutions",
    summary: { en: "A power continuity project centered on a confirmed 1 MW uninterruptible power supply system.", ka: "ელექტრომომარაგების პროექტი, რომლის დადასტურებული მოცულობა 1 MW სიმძლავრის უწყვეტი კვების სისტემაა.", ru: "Проект электропитания с подтверждённой системой бесперебойного питания мощностью 1 МВт." },
    solution: { en: "The stated scope for GMP is a 1 MW uninterruptible power supply system.", ka: "GMP-ისთვის მითითებული სამუშაოს მოცულობა 1 MW სიმძლავრის უწყვეტი კვების სისტემაა.", ru: "Указанный объём работ для GMP — система бесперебойного питания мощностью 1 МВт." },
    scope: { en: "1 megawatt (1 MW) uninterruptible power supply system", ka: "1 მეგავატიანი (1 MW) უწყვეტი კვების სისტემა", ru: "Система бесперебойного питания мощностью 1 мегаватт (1 МВт)" },
    imageFile: "gmp.jpg", imageAlt: { en: "GMP logo", ka: "GMP-ის ლოგო", ru: "Логотип GMP" }, featured: true,
  },
  {
    slug: "indeco-kvareli-the-house-hotel", title: { en: "Indeco Kvareli — The House Hotel", ka: "ინდეკო ქვარელი — The House Hotel", ru: "Индеко Кварели — The House Hotel" }, clientName: "Indeco Kvareli — The House Hotel", categorySlug: "it-infrastructure",
    summary: { en: "An IT infrastructure project in the hospitality sector, listed under Indeco Kvareli — The House Hotel.", ka: "სასტუმროს სექტორის IT ინფრასტრუქტურის პროექტი, რომელიც ინდეკო ქვარელი — The House Hotel-ის სახელითაა წარმოდგენილი.", ru: "Проект ИТ-инфраструктуры в гостиничном секторе, представленный как Indeco Kvareli — The House Hotel." },
    solution: { en: "The documented scope for The House Hotel project is IT infrastructure.", ka: "The House Hotel-ის პროექტისთვის დოკუმენტირებული სამუშაოს მოცულობა IT ინფრასტრუქტურაა.", ru: "Документированный объём работ для The House Hotel — ИТ-инфраструктура." },
    scope: { en: "IT infrastructure", ka: "IT ინფრასტრუქტურა", ru: "ИТ-инфраструктура" },
    imageFile: "house hotel yvareli.png", imageAlt: { en: "Exterior view of The House Hotel", ka: "The House Hotel-ის ექსტერიერის ხედი", ru: "Внешний вид отеля The House Hotel" }, featured: false,
  },
  {
    slug: "hampton-by-hilton", title: { en: "Hampton by Hilton", ka: "Hampton by Hilton", ru: "Hampton by Hilton" }, clientName: "Hampton by Hilton", categorySlug: "it-infrastructure",
    summary: { en: "IT infrastructure for a hotel environment, with the project scope focused on hospitality operations.", ka: "სასტუმროს გარემოს IT ინფრასტრუქტურა, პროექტის მოცულობით, რომელიც სასტუმროს ოპერაციებს შეესაბამება.", ru: "ИТ-инфраструктура для гостиничной среды с учётом задач гостиничного бизнеса." },
    solution: { en: "The confirmed assignment for Hampton by Hilton covers IT infrastructure.", ka: "Hampton by Hilton-ისთვის დადასტურებული სამუშაოს მოცულობა IT ინფრასტრუქტურაა.", ru: "Подтверждённый объём работ для Hampton by Hilton — ИТ-инфраструктура." },
    scope: { en: "IT infrastructure", ka: "IT ინფრასტრუქტურა", ru: "ИТ-инфраструктура" },
    imageFile: "hilton-hempthon.png", imageAlt: { en: "Hampton by Hilton hotel exterior", ka: "Hampton by Hilton-ის სასტუმროს ექსტერიერი", ru: "Внешний вид отеля Hampton by Hilton" }, featured: true,
  },
  {
    slug: "kutaisi-international-university", title: { en: "Kutaisi International University (KIU)", ka: "ქუთაისის საერთაშორისო უნივერსიტეტი (KIU)", ru: "Кутаисский международный университет (KIU)" }, clientName: "Kutaisi International University", categorySlug: "it-infrastructure",
    summary: { en: "IT infrastructure for an institution in the higher education sector.", ka: "უმაღლესი განათლების დაწესებულებისთვის განკუთვნილი IT ინფრასტრუქტურა.", ru: "ИТ-инфраструктура для учреждения высшего образования." },
    solution: { en: "The recorded scope for Kutaisi International University is IT infrastructure.", ka: "ქუთაისის საერთაშორისო უნივერსიტეტისთვის ჩანაწერში მითითებული სამუშაოს მოცულობა IT ინფრასტრუქტურაა.", ru: "В проектной записи для Кутаисского международного университета указана ИТ-инфраструктура." },
    scope: { en: "IT infrastructure", ka: "IT ინფრასტრუქტურა", ru: "ИТ-инфраструктура" },
    imageFile: "kiu.png", imageAlt: { en: "Kutaisi International University campus buildings", ka: "ქუთაისის საერთაშორისო უნივერსიტეტის კამპუსის შენობები", ru: "Здания кампуса Кутаисского международного университета" }, featured: true,
  },
  {
    slug: "credo-bank", title: { en: "Credo Bank", ka: "კრედო ბანკი", ru: "Банк Credo" }, clientName: "Credo Bank", categorySlug: "power-ups-solutions",
    summary: { en: "An uninterruptible power supply systems project for a banking and financial services client.", ka: "საბანკო და ფინანსური მომსახურების სფეროს კლიენტისთვის უწყვეტი კვების სისტემების პროექტი.", ru: "Проект систем бесперебойного питания для клиента из банковского и финансового сектора." },
    solution: { en: "The documented work for Credo Bank covers uninterruptible power supply systems.", ka: "კრედო ბანკისთვის დოკუმენტირებული სამუშაოები უწყვეტი კვების სისტემებს მოიცავს.", ru: "Документированный объём работ для банка Credo включает системы бесперебойного питания." },
    scope: { en: "Uninterruptible power supply systems (UPS)", ka: "უწყვეტი კვების სისტემები (UPS)", ru: "Системы бесперебойного питания (ИБП)" },
    imageFile: "credo.jpg", imageAlt: { en: "Credo Bank logo", ka: "კრედო ბანკის ლოგო", ru: "Логотип банка Credo" }, featured: false,
  },
  {
    slug: "comcom-communications-commission", title: { en: "ComCom — Communications Commission", ka: "ComCom — კომუნიკაციების კომისია", ru: "ComCom — Комиссия по коммуникациям" }, clientName: "Communications Commission (ComCom)", categorySlug: "it-infrastructure",
    summary: { en: "IT infrastructure for the Communications Commission (ComCom), a regulatory body in the telecommunications sector.", ka: "ტელეკომუნიკაციების სფეროს მარეგულირებელი ორგანოს, კომუნიკაციების კომისიის (ComCom), IT ინფრასტრუქტურა.", ru: "ИТ-инфраструктура для Комиссии по коммуникациям (ComCom), регулирующего органа в сфере телекоммуникаций." },
    solution: { en: "The confirmed project scope for ComCom is IT infrastructure.", ka: "ComCom-ის პროექტისთვის დადასტურებული სამუშაოს მოცულობა IT ინფრასტრუქტურაა.", ru: "Подтверждённый объём проекта ComCom — ИТ-инфраструктура." },
    scope: { en: "IT infrastructure", ka: "IT ინფრასტრუქტურა", ru: "ИТ-инфраструктура" },
    imageFile: "comcom.png", imageAlt: { en: "Communications Commission ComCom logo", ka: "კომუნიკაციების კომისია ComCom-ის ლოგო", ru: "Логотип Комиссии по коммуникациям ComCom" }, featured: false,
  },
  {
    slug: "euronews-georgia", title: { en: "Euronews Georgia", ka: "Euronews Georgia", ru: "Euronews Georgia" }, clientName: "Euronews Georgia", categorySlug: "it-infrastructure",
    summary: { en: "IT infrastructure for Euronews Georgia in a media and broadcasting environment.", ka: "Euronews Georgia-ს მედიისა და მაუწყებლობის სფეროს IT ინფრასტრუქტურა.", ru: "ИТ-инфраструктура для Euronews Georgia в сфере медиа и вещания." },
    solution: { en: "The documented scope for Euronews Georgia covers IT infrastructure.", ka: "Euronews Georgia-სთვის დოკუმენტირებული სამუშაოს მოცულობა IT ინფრასტრუქტურაა.", ru: "Документированный объём работ для Euronews Georgia — ИТ-инфраструктура." },
    scope: { en: "IT infrastructure", ka: "IT ინფრასტრუქტურა", ru: "ИТ-инфраструктура" },
    imageFile: "euronews.png", imageAlt: { en: "Euronews Georgia logo", ka: "Euronews Georgia-ს ლოგო", ru: "Логотип Euronews Georgia" }, featured: true,
  },
  {
    slug: "fresco", title: { en: "Fresco", ka: "ფრესკო", ru: "Фреско" }, clientName: "Fresco", categorySlug: "it-infrastructure",
    summary: { en: "IT infrastructure for Fresco, a retail business.", ka: "Fresco-სთვის, საცალო ვაჭრობის სფეროში მოქმედი კომპანიისთვის, განკუთვნილი IT ინფრასტრუქტურა.", ru: "ИТ-инфраструктура для Fresco, компании розничной торговли." },
    solution: { en: "The confirmed scope for Fresco is IT infrastructure.", ka: "Fresco-სთვის დადასტურებული სამუშაოს მოცულობა IT ინფრასტრუქტურაა.", ru: "Подтверждённый объём работ для Fresco — ИТ-инфраструктура." },
    scope: { en: "IT infrastructure", ka: "IT ინფრასტრუქტურა", ru: "ИТ-инфраструктура" },
    imageFile: "fresco.jpg", imageAlt: { en: "Fresco retail brand logo", ka: "საცალო ვაჭრობის ბრენდ Fresco-ს ლოგო", ru: "Логотип розничной сети Fresco" }, featured: false,
  },
  {
    slug: "vr", title: { en: "VR", ka: "VR", ru: "VR" }, clientName: "VR", categorySlug: "engineering-design-consulting",
    summary: { en: "Engineering design for low-voltage systems; the confirmed scope covers design only.", ka: "დაბალდენიანი სისტემების საინჟინრო პროექტირება; დადასტურებული სამუშაოს მოცულობა მხოლოდ პროექტირებას მოიცავს.", ru: "Инженерное проектирование слаботочных систем; подтверждённый объём ограничен проектированием." },
    solution: { en: "The project records low-voltage systems engineering design only; implementation is not included in the confirmed scope.", ka: "პროექტის ჩანაწერი მხოლოდ დაბალდენიანი სისტემების საინჟინრო პროექტირებას ადასტურებს; დანერგვა დადასტურებულ სამუშაოებში არ შედის.", ru: "В проектной записи подтверждено только инженерное проектирование слаботочных систем; внедрение в объём не входит." },
    scope: { en: "Low-voltage systems engineering design", ka: "დაბალდენიანი სისტემების საინჟინრო პროექტირება", ru: "Инженерное проектирование слаботочных систем" },
    imageFile: "vr.jpg", imageAlt: { en: "Aerial visualization of a coastal resort development", ka: "სანაპირო საკურორტო კომპლექსის აეროხედი", ru: "Вид сверху на визуализацию приморского курортного комплекса" }, featured: false,
  },
  {
    slug: "tbilisi-energy", title: { en: "Tbilisi Energy", ka: "თბილისი ენერჯი", ru: "Тбилиси Энерджи" }, clientName: "Tbilisi Energy", categorySlug: "low-voltage-engineering",
    summary: { en: "A utility-sector project covering complete low-voltage systems implementation for Tbilisi Energy.", ka: "კომუნალური მომსახურების სფეროს პროექტი, რომელიც Tbilisi Energy-სთვის დაბალდენიანი სისტემების სრულ დანერგვას მოიცავს.", ru: "Проект для коммунальной компании Tbilisi Energy, включавший комплексное внедрение слаботочных систем." },
    solution: { en: "The confirmed Tbilisi Energy scope covers complete low-voltage systems implementation.", ka: "Tbilisi Energy-ს დადასტურებული სამუშაოების მოცულობა დაბალდენიანი სისტემების სრულ დანერგვას მოიცავს.", ru: "Подтверждённый объём работ Tbilisi Energy — комплексное внедрение слаботочных систем." },
    scope: { en: "Complete low-voltage systems implementation", ka: "დაბალდენიანი სისტემების სრული დანერგვა", ru: "Комплексное внедрение слаботочных систем" },
    imageFile: "tbilisi_energy.jpg", imageAlt: { en: "Tbilisi Energy logo", ka: "თბილისი ენერჯის ლოგო", ru: "Логотип Tbilisi Energy" }, featured: true,
  },
  {
    slug: "logos-school", title: { en: "Logos School", ka: "ლოგოსის სკოლა", ru: "Школа Logos" }, clientName: "Logos School", categorySlug: "it-infrastructure",
    summary: { en: "IT infrastructure for an educational institution identified as Logos School.", ka: "საგანმანათლებლო დაწესებულების, ლოგოსის სკოლის, IT ინფრასტრუქტურა.", ru: "ИТ-инфраструктура для образовательного учреждения Logos School." },
    solution: { en: "The project record identifies IT infrastructure as the scope for Logos School.", ka: "პროექტის ჩანაწერში ლოგოსის სკოლისთვის სამუშაოს მოცულობად IT ინფრასტრუქტურაა მითითებული.", ru: "В проектной записи для школы Logos указана ИТ-инфраструктура." },
    scope: { en: "IT infrastructure", ka: "IT ინფრასტრუქტურა", ru: "ИТ-инфраструктура" },
    imageFile: "logos.jpg", imageAlt: { en: "Architectural visualization of the Logos School campus", ka: "ლოგოსის სკოლის კამპუსის არქიტექტურული ვიზუალიზაცია", ru: "Архитектурная визуализация кампуса школы Logos" }, featured: false,
  },
  {
    slug: "tbilisi-dry-port", title: { en: "Tbilisi Dry Port", ka: "თბილისის მშრალი პორტი", ru: "Тбилисский сухой порт" }, clientName: "Tbilisi Dry Port", categorySlug: "it-infrastructure",
    summary: { en: "IT infrastructure for Tbilisi Dry Port in a logistics and transportation setting.", ka: "ლოგისტიკისა და ტრანსპორტის სფეროში მოქმედი Tbilisi Dry Port-ის IT ინფრასტრუქტურა.", ru: "ИТ-инфраструктура для Tbilisi Dry Port в сфере логистики и транспорта." },
    solution: { en: "The documented project scope for Tbilisi Dry Port is IT infrastructure.", ka: "Tbilisi Dry Port-ის პროექტისთვის დოკუმენტირებული სამუშაოს მოცულობა IT ინფრასტრუქტურაა.", ru: "Документированный объём проекта Tbilisi Dry Port — ИТ-инфраструктура." },
    scope: { en: "IT infrastructure", ka: "IT ინფრასტრუქტურა", ru: "ИТ-инфраструктура" },
    imageFile: "Tbilisi-Dry-Port.jpg", imageAlt: { en: "Aerial architectural visualization of Tbilisi Dry Port", ka: "თბილისის მშრალი პორტის არქიტექტურული აეროვიზუალიზაცია", ru: "Аэровизуализация проекта Тбилисского сухого порта" }, featured: true,
  },
];

const buknari = { slug: "buknari-it-infrastructure", titlePrefix: "buknari", imageFile: "buknari.jpeg" };
const inputDirectory = path.resolve(process.cwd(), "../projects");
const db = new PrismaClient();
const contentTypes: Record<string, { contentType: string; extension: string }> = {
  jpeg: { contentType: "image/jpeg", extension: "jpg" },
  png: { contentType: "image/png", extension: "png" },
  webp: { contentType: "image/webp", extension: "webp" },
  avif: { contentType: "image/avif", extension: "avif" },
  gif: { contentType: "image/gif", extension: "gif" },
};

function slugify(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function hash(bytes: Uint8Array, algorithm: "sha256" | "md5" = "sha256") {
  return createHash(algorithm).update(bytes).digest("hex");
}

function dbHost(value: string | undefined) {
  if (!value) return null;
  try { return new URL(value).hostname; } catch { return null; }
}

function getFlag(name: string) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

function assertTranslations(value: LocalizedText, label: string) {
  for (const locale of ["ka", "en", "ru"] as const) {
    if (!value[locale]?.trim()) throw new Error(`${label} is missing its ${locale.toUpperCase()} translation.`);
  }
}

async function prepareImage(projectSlug: string, filename: string, alt: LocalizedText): Promise<PreparedImage> {
  const input = await readFile(path.join(inputDirectory, filename));
  if (!input.length || input.length > 8 * 1024 * 1024) throw new Error(`${filename} is empty or exceeds the 8 MB image limit.`);
  const source = sharp(input, { failOn: "error" });
  const sourceMetadata = await source.metadata();
  await source.stats();
  if (!sourceMetadata.width || !sourceMetadata.height || !sourceMetadata.format) throw new Error(`${filename} has no readable image dimensions or format.`);

  let bytes = input;
  let format = sourceMetadata.format;
  if (!contentTypes[format]) {
    bytes = await sharp(input, { failOn: "error" }).webp({ quality: 90, effort: 5 }).toBuffer();
    format = "webp";
  }
  const outputMetadata = await sharp(bytes, { failOn: "error" }).metadata();
  await sharp(bytes, { failOn: "error" }).stats();
  if (outputMetadata.width !== sourceMetadata.width || outputMetadata.height !== sourceMetadata.height) {
    throw new Error(`${filename} changed dimensions during format normalization.`);
  }
  if (bytes.length > 8 * 1024 * 1024) throw new Error(`${filename} exceeds the 8 MB upload limit after processing.`);

  const type = contentTypes[format];
  if (!type) throw new Error(`${filename} uses unsupported image format ${format}.`);
  const sha256 = hash(bytes);
  const pathname = `netpoint/projects/${projectSlug}/${sha256}.${type.extension}`;
  const config = getR2Config();
  if (!config) throw new Error("Cloudflare R2 is not configured in the current environment.");
  return {
    slug: projectSlug, filename, inputBytes: input.length, bytes: Buffer.from(bytes), size: bytes.length,
    contentType: type.contentType, extension: type.extension, sha256, alt,
    width: sourceMetadata.width, height: sourceMetadata.height,
    pathname, url: getR2ObjectUrl(config, pathname), mediaAssetId: null,
    needsMediaAsset: true, needsUpload: true, reused: false,
  };
}

function sameImportedProject(existing: Project & { category: ProjectCategory }, item: PortfolioProject, imageUrl: string) {
  return existing.title === item.title.en && existing.titleKa === item.title.ka && existing.titleRu === item.title.ru
    && existing.summary === item.summary.en && existing.summaryKa === item.summary.ka && existing.summaryRu === item.summary.ru
    && existing.solution === item.solution.en && existing.solutionKa === item.solution.ka && existing.solutionRu === item.solution.ru
    && existing.scope === item.scope.en && existing.scopeKa === item.scope.ka && existing.scopeRu === item.scope.ru
    && existing.challenge === null && existing.challengeKa === null && existing.challengeRu === null
    && existing.results === null && existing.resultsKa === null && existing.resultsRu === null
    && existing.clientName === item.clientName && existing.category.slug === item.categorySlug
    && existing.coverImage === imageUrl && existing.featured === item.featured && existing.status === "PUBLISHED"
    && existing.coverImageAlt === item.imageAlt.en && existing.coverImageAltKa === item.imageAlt.ka && existing.coverImageAltRu === item.imageAlt.ru
    && existing.technologies.length === 0 && existing.location === null && existing.completedAt === null;
}

function safeError(error: unknown) {
  const message = error instanceof Error ? error.message : "Unknown error";
  return message.replace(/postgres(?:ql)?:\/\/[^\s"']+/gi, "postgresql://[redacted]").slice(0, 500);
}

async function main() {
  const apply = process.argv.includes("--apply");
  const dryRun = !apply;
  const allowedFlags = new Set(["--apply", "--dry-run"]);
  if (process.argv.some((arg) => arg.startsWith("--") && !allowedFlags.has(arg) && arg !== "--confirm-database-host" && arg !== "--confirm-storage-bucket")) {
    throw new Error("Use --dry-run or --apply with the required target confirmations.");
  }
  if (apply && process.argv.includes("--dry-run")) throw new Error("Choose either --dry-run or --apply, not both.");
  if (!process.env.DATABASE_URL || !process.env.DIRECT_URL) throw new Error("DATABASE_URL and DIRECT_URL are required.");
  const configuredStorage = getR2Config();
  if (!configuredStorage) throw new Error("The production Cloudflare R2 configuration is incomplete.");
  const storage: NonNullable<typeof configuredStorage> = configuredStorage;
  const host = dbHost(process.env.DIRECT_URL);
  if (!host?.endsWith(".neon.tech")) throw new Error("The direct database connection does not point to Neon.");
  if (apply && getFlag("--confirm-database-host") !== host) throw new Error("Apply stopped: pass --confirm-database-host with the exact verified Neon host.");
  if (apply && getFlag("--confirm-storage-bucket") !== storage.bucketName) throw new Error("Apply stopped: pass --confirm-storage-bucket with the exact verified R2 bucket.");

  if (projects.length !== 16) throw new Error("The import manifest must contain exactly 16 new projects.");
  if (new Set(projects.map((item) => item.slug)).size !== projects.length) throw new Error("The project manifest contains duplicate slugs.");
  if (new Set(projects.map((item) => item.imageFile)).size !== projects.length) throw new Error("The project manifest contains duplicate image mappings.");
  for (const item of projects) {
    assertTranslations(item.title, `${item.slug} title`);
    assertTranslations(item.summary, `${item.slug} summary`);
    assertTranslations(item.solution, `${item.slug} description`);
    assertTranslations(item.scope, `${item.slug} scope`);
    assertTranslations(item.imageAlt, `${item.slug} image alt text`);
    if (!categories.some((category) => category.slug === item.categorySlug)) throw new Error(`${item.slug} refers to an unknown category.`);
  }

  const files = [...projects.map((item) => ({ slug: item.slug, filename: item.imageFile, alt: item.imageAlt })), {
    slug: buknari.slug,
    filename: buknari.imageFile,
    alt: { en: "Buknari project image", ka: "ბუქნარის პროექტის გამოსახულება", ru: "Изображение проекта Buknari" },
  }];
  const prepared = await Promise.all(files.map((file) => prepareImage(file.slug, file.filename, file.alt)));
  if (new Set(prepared.map((image) => image.sha256)).size !== prepared.length) throw new Error("Two supplied image files contain identical image data; resolve the mapping before import.");
  const imageBySlug = new Map(prepared.map((image) => [image.slug, image]));
  console.info(`Validated ${prepared.length} supplied images (16 new projects plus Buknari); files are readable and aspect ratios are preserved.`);

  const categoryRows = await db.projectCategory.findMany({ orderBy: { sortOrder: "asc" } });
  const categoryBySlug = new Map(categoryRows.map((category) => [category.slug, category]));
  const categoryPlans = categories.map((wanted) => {
    const existing = categoryBySlug.get(wanted.slug);
    if (existing) {
      if (existing.name !== wanted.name.en || (existing.nameRu && existing.nameRu !== wanted.name.ru)) {
        throw new Error(`Category conflict for ${wanted.slug}; existing translations were left unchanged.`);
      }
      return { wanted, existing, add: false, fillRussian: !existing.nameRu };
    }
    const sameName = categoryRows.find((category) => slugify(category.name) === slugify(wanted.name.en));
    if (sameName) throw new Error(`Category name conflict for ${wanted.name.en}; existing category ${sameName.slug} was left unchanged.`);
    return { wanted, existing: null, add: true, fillRussian: false };
  });
  const targetSlugs = new Set(projects.map((item) => item.slug));
  const allProjects = await db.project.findMany({ include: { category: true } });
  const projectMatches = new Map<string, (typeof allProjects)[number] | null>();
  for (const item of projects) {
    const matches = allProjects.filter((existing) => existing.slug === item.slug || slugify(existing.title) === slugify(item.title.en));
    if (matches.length > 1) throw new Error(`Multiple existing records match ${item.slug}; no data was changed.`);
    const match = matches[0] ?? null;
    if (match && match.slug !== item.slug) throw new Error(`Project title conflict for ${item.slug} with existing slug ${match.slug}; no data was changed.`);
    projectMatches.set(item.slug, match);
  }
  const buknariMatches = allProjects.filter((item) => item.slug === buknari.slug || slugify(item.title).startsWith(buknari.titlePrefix));
  if (buknariMatches.length !== 1) throw new Error(`Expected exactly one existing Buknari project; found ${buknariMatches.length}.`);

  const { HeadBucketCommand, S3Client } = await import("@aws-sdk/client-s3");
  const s3 = new S3Client({
    region: "auto", endpoint: `https://${storage.accountId}.r2.cloudflarestorage.com`, forcePathStyle: true,
    credentials: { accessKeyId: storage.accessKeyId, secretAccessKey: storage.secretAccessKey },
  });
  await s3.send(new HeadBucketCommand({ Bucket: storage.bucketName }));

  const assetRows = await db.mediaAsset.findMany();
  async function availableFor(url: string, allowedProjectId?: string) {
    const [projectRefs, galleryRefs] = await Promise.all([
      db.project.findMany({ where: { coverImage: url }, select: { id: true } }),
      db.projectImage.findMany({ where: { url }, select: { projectId: true } }),
    ]);
    const refs = [...projectRefs.map((ref) => ref.id), ...galleryRefs.map((ref) => ref.projectId)];
    return refs.every((id) => id === allowedProjectId);
  }
  async function resolveStoredImage(image: PreparedImage, targetProjectId?: string) {
    const byPath = assetRows.find((asset) => asset.pathname === image.pathname);
    if (byPath) {
      if (byPath.url !== image.url || byPath.filename !== image.filename || byPath.size !== image.size) throw new Error(`Stored image metadata conflicts for ${image.filename}.`);
      const remote = await readR2Object(storage, image.pathname);
      if (hash(remote) !== image.sha256) throw new Error(`Stored image bytes conflict for ${image.filename}; existing data was not overwritten.`);
      if (!(await availableFor(byPath.url, targetProjectId))) throw new Error(`${image.filename} is already referenced by another project.`);
      image.mediaAssetId = byPath.id;
      image.needsMediaAsset = false;
      image.needsUpload = false;
      image.reused = true;
      return;
    }
    const candidates = assetRows.filter((asset) => asset.filename === image.filename && asset.size === image.size);
    for (const candidate of candidates) {
      if (!isR2ObjectUrl(storage, candidate.pathname, candidate.url)) continue;
      if (!(await availableFor(candidate.url, targetProjectId))) continue;
      const remote = await readR2Object(storage, candidate.pathname);
      if (hash(remote) !== image.sha256) continue;
      image.pathname = candidate.pathname;
      image.url = candidate.url;
      image.mediaAssetId = candidate.id;
      image.needsMediaAsset = false;
      image.needsUpload = false;
      image.reused = true;
      return;
    }
    const head = await headR2Object(storage, image.pathname).catch((error: unknown) => {
      const status = (error as { $metadata?: { httpStatusCode?: number } })?.$metadata?.httpStatusCode;
      const name = (error as { name?: string })?.name;
      if (status === 404 || name === "NotFound" || name === "NoSuchKey") return null;
      throw error;
    });
    if (!head) return;
    if (head.ContentLength !== image.size || head.ContentType !== image.contentType) throw new Error(`An unrelated object already occupies the import path for ${image.filename}.`);
    const remote = await readR2Object(storage, image.pathname);
    if (hash(remote) !== image.sha256) throw new Error(`An unrelated object already occupies the import path for ${image.filename}.`);
    if (!(await availableFor(image.url, targetProjectId))) throw new Error(`${image.filename} is already referenced by another project.`);
    image.needsUpload = false;
    image.reused = true;
  }

  for (const image of prepared) {
    const targetId = image.slug === buknari.slug ? buknariMatches[0].id : projectMatches.get(image.slug)?.id;
    await resolveStoredImage(image, targetId);
  }
  for (const item of projects) {
    const existing = projectMatches.get(item.slug);
    if (existing && !sameImportedProject(existing, item, imageBySlug.get(item.slug)!.url)) {
      throw new Error(`Existing project ${item.slug} has different content or metadata; it was not overwritten.`);
    }
  }

  const featuredOrder = ["gmp", "hampton-by-hilton", "kutaisi-international-university", "tbilisi-dry-port", "tbilisi-energy", "euronews-georgia"];
  const ordered = [...featuredOrder.map((slug) => projects.find((item) => item.slug === slug)!), ...projects.filter((item) => !featuredOrder.includes(item.slug))];
  const unrelatedOrders = allProjects.filter((item) => !targetSlugs.has(item.slug)).map((item) => item.displayOrder);
  const baseOrder = Math.max(0, ...unrelatedOrders);
  const displayOrder = new Map(ordered.map((item, index) => [item.slug, baseOrder + index + 1]));
  const buknariImage = imageBySlug.get(buknari.slug)!;
  const buknariUpdateRequired = buknariMatches[0].coverImage !== buknariImage.url;
  const plannedProjects = projects.map((item) => ({ item, exists: Boolean(projectMatches.get(item.slug)), image: imageBySlug.get(item.slug)! }));
  const plannedUploads = prepared.filter((image) => image.needsUpload);
  console.info(`Target verified: Neon host ${host}; R2 bucket ${storage.bucketName}; ${allProjects.length} existing projects; ${categoryPlans.filter((item) => item.add).length} categories to add.`);
  console.info(`Plan: ${plannedProjects.filter((item) => !item.exists).length} new projects, ${plannedProjects.filter((item) => item.exists).length} exact duplicate(s) to preserve, Buknari cover ${buknariUpdateRequired ? "will update" : "already matches"}, ${plannedUploads.length} image upload(s), ${prepared.length - plannedUploads.length} image reuse(s).`);
  for (const { item, exists, image } of plannedProjects) console.info(`${exists ? "KEEP" : "CREATE"} ${item.slug} | ${item.categorySlug} | ${image.filename} | ${item.featured ? "featured" : "standard"}`);
  if (dryRun) {
    console.info("Dry run complete. No database rows or objects were changed. To apply, pass --apply --confirm-database-host <verified-direct-host> --confirm-storage-bucket <verified-bucket>.");
    return;
  }

  let uploadedCount = 0;
  for (const image of plannedUploads) {
    await putR2Object(storage, image.pathname, image.bytes, image.contentType);
    image.needsUpload = false;
    image.reused = false;
    uploadedCount += 1;
  }
  for (const image of prepared) {
    const response = await fetch(image.url, { method: "HEAD", signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`Public image verification failed for ${image.filename} (HTTP ${response.status}).`);
    if (!response.headers.get("content-type")?.startsWith(image.contentType)) throw new Error(`Public image ${image.filename} returned an unexpected content type.`);
  }

  const insertedSlugs: string[] = [];
  const updatedMediaAssetIds: string[] = [];
  let buknariUpdated = false;
  let categoryUpdates = 0;
  await db.$transaction(async (tx) => {
    const categoryIds = new Map<string, string>();
    const latestCategories = await tx.projectCategory.findMany();
    let nextCategoryOrder = Math.max(0, ...latestCategories.filter((row) => !categories.some((wanted) => wanted.slug === row.slug)).map((row) => row.sortOrder));
    for (const plan of categoryPlans) {
      let category = await tx.projectCategory.findUnique({ where: { slug: plan.wanted.slug } });
      if (!category) {
        category = await tx.projectCategory.create({ data: { slug: plan.wanted.slug, name: plan.wanted.name.en, nameKa: plan.wanted.name.ka, nameRu: plan.wanted.name.ru, sortOrder: ++nextCategoryOrder } });
      } else if (!category.nameRu) {
        category = await tx.projectCategory.update({ where: { id: category.id }, data: { nameRu: plan.wanted.name.ru } });
        categoryUpdates += 1;
      }
      categoryIds.set(category.slug, category.id);
    }

    for (const image of prepared) {
      let asset = await tx.mediaAsset.findUnique({ where: { pathname: image.pathname } });
      if (asset) {
        if (asset.url !== image.url || asset.filename !== image.filename || asset.size !== image.size) throw new Error(`Media asset row conflict for ${image.filename}.`);
      } else if (image.mediaAssetId) {
        asset = await tx.mediaAsset.findUnique({ where: { id: image.mediaAssetId } });
        if (!asset || asset.url !== image.url) throw new Error(`Reused media asset row disappeared for ${image.filename}.`);
      } else {
        asset = await tx.mediaAsset.create({ data: { url: image.url, pathname: image.pathname, filename: image.filename, contentType: image.contentType, size: image.size, alt: image.alt.en } });
        updatedMediaAssetIds.push(asset.id);
      }
    }

    for (const { item, image } of plannedProjects) {
      const current = await tx.project.findUnique({ where: { slug: item.slug }, include: { category: true } });
      if (current) {
        if (!sameImportedProject(current, item, image.url)) throw new Error(`Project ${item.slug} changed after preflight; no project fields were overwritten.`);
        continue;
      }
      const saved = await tx.project.create({
        data: {
          title: item.title.en, titleKa: item.title.ka, titleRu: item.title.ru, slug: item.slug,
          clientName: item.clientName, summary: item.summary.en, summaryKa: item.summary.ka, summaryRu: item.summary.ru,
          challenge: null, challengeKa: null, challengeRu: null,
          solution: item.solution.en, solutionKa: item.solution.ka, solutionRu: item.solution.ru,
          scope: item.scope.en, scopeKa: item.scope.ka, scopeRu: item.scope.ru,
          results: null, resultsKa: null, resultsRu: null,
          technologies: [], coverImage: image.url, coverImageAlt: item.imageAlt.en, coverImageAltKa: item.imageAlt.ka, coverImageAltRu: item.imageAlt.ru,
          featured: item.featured, status: "PUBLISHED", displayOrder: displayOrder.get(item.slug)!, publishedAt: new Date(),
          categoryId: categoryIds.get(item.categorySlug)!,
        },
      });
      insertedSlugs.push(saved.slug);
      await tx.auditLog.create({ data: { action: "portfolio_import", entity: "project", entityId: saved.id, metadata: { title: saved.title, status: saved.status } } });
    }

    const currentBuknari = await tx.project.findUnique({ where: { id: buknariMatches[0].id }, select: { id: true, coverImage: true } });
    if (!currentBuknari) throw new Error("Buknari disappeared after preflight; no cover was changed.");
    if (currentBuknari.coverImage !== buknariImage.url) {
      await tx.project.update({ where: { id: currentBuknari.id }, data: { coverImage: buknariImage.url } });
      buknariUpdated = true;
      await tx.auditLog.create({ data: { action: "portfolio_import_cover_update", entity: "project", entityId: currentBuknari.id, metadata: { title: "Buknari", field: "coverImage" } } });
    }

    for (const assetId of updatedMediaAssetIds) {
      const asset = await tx.mediaAsset.findUniqueOrThrow({ where: { id: assetId }, select: { filename: true, size: true } });
      await tx.auditLog.create({ data: { action: "portfolio_import", entity: "media_asset", entityId: assetId, metadata: { filename: asset.filename, size: asset.size } } });
    }
  }, { maxWait: 15_000, timeout: 60_000 });

  const finalProjects = await db.project.findMany({ where: { slug: { in: projects.map((item) => item.slug) } }, include: { category: true }, orderBy: { displayOrder: "asc" } });
  const finalBuknari = await db.project.findUnique({ where: { id: buknariMatches[0].id }, select: { id: true, coverImage: true } });
  if (finalProjects.length !== projects.length || !finalBuknari || finalBuknari.coverImage !== buknariImage.url) throw new Error("Post-import database verification failed; inspect the production rows before retrying.");
  for (const item of projects) {
    const saved = finalProjects.find((project) => project.slug === item.slug);
    if (!saved || !sameImportedProject(saved, item, imageBySlug.get(item.slug)!.url)) throw new Error(`Post-import project verification failed for ${item.slug}.`);
  }
  const totalProjects = await db.project.count();
  console.info(JSON.stringify({
    result: "success", insertedProjects: insertedSlugs.length, skippedDuplicates: plannedProjects.length - insertedSlugs.length,
    existingProjectsUpdated: buknariUpdated ? 1 : 0, categoriesAdded: categoryPlans.filter((plan) => plan.add).length,
    categoryTranslationsFilled: categoryUpdates, imagesUploaded: uploadedCount, imagesReused: prepared.length - uploadedCount,
    totalProjects, translationsVerified: finalProjects.length * 3, brokenImageUrls: 0,
  }));
}

main().catch((error: unknown) => {
  console.error("Portfolio import failed:", safeError(error));
  process.exitCode = 1;
}).finally(async () => db.$disconnect());
