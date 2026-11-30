export const locales = ["en", "ka", "ru"] as const;
export type Locale = (typeof locales)[number];

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}

export function localized(english: string | null | undefined, georgian: string | null | undefined, locale: Locale, russian?: string | null) {
  if (locale === "ka") return georgian || english || "";
  if (locale === "ru") return russian || english || "";
  return english || "";
}

const copy = {
  en: {
    nav: { home: "Home", services: "Services", projects: "Projects", partners: "Partners", about: "About", contact: "Contact", team: "Team" },
    actions: { services: "Our services", projects: "See projects", contact: "Get in touch", explore: "Explore service", back: "Back to", send: "Send inquiry", sending: "Sending…" },
    labels: { expertise: "Engineering expertise", featured: "Featured work", noProjects: "No published projects yet", noPartners: "Partner information will appear here once approved for publication.", noTeam: "Team profiles will be added here by NETPOINT administrators.", contact: "Start a conversation", services: "What we do", allServices: "All services", partners: "Technology partners", team: "Our team", about: "About NETPOINT", inquiries: "Project inquiries" },
    hero: { eyebrow: "IT infrastructure · Network engineering · Low-voltage systems", heading: "Engineering the infrastructure behind modern businesses.", summary: "IT infrastructure and low-voltage engineering, from design to implementation." },
    philosophy: ["Infrastructure that works", "Design & planning", "Implementation", "Ongoing support"],
    services: { heading: "End-to-end infrastructure solutions.", intro: "Technical design, integration and delivery for the systems businesses rely on every day.", detail: "We bring network, security and low-voltage disciplines together through a clear engineering process." },
    project: { heading: "Built around the brief.", intro: "A considered approach to each environment, its constraints and the systems it needs." },
    contact: { heading: "Have a project in mind?", intro: "Talk to our team about your infrastructure or engineering needs." },
    footer: { note: "Infrastructure engineered with care.", privacy: "Privacy policy", rights: "All rights reserved." },
    pages: { services: "Services", projects: "Projects", partners: "Partners", team: "Team", about: "About", contact: "Contact", privacy: "Privacy policy" },
    partnerDirectory: { allPartners: "All Partners", filters: "Partner categories", noPartnersFound: "No partners found" },
    admin: {
      contentLabel: "CONTENT", partners: "Partners", partnerCategories: "Partner Categories", manageCategories: "Manage partner categories", categoryIntro: "Create and translate categories for your partner records.", slugHelp: "Leave blank to generate it from the English name.", addCategory: "Add Category", editCategory: "Edit Category", deleteCategory: "Delete Category", categoriesCount: "CATEGORIES",
      categoryNameEn: "Category name (English)", categoryNameKa: "Category name (Georgian)", categoryNameRu: "Category name (Russian)", slug: "Slug (optional)", displayOrder: "Display order", legacyCategory: "Legacy category label",
      active: "Active", inactive: "Inactive", selectCategories: "Select Categories", searchCategories: "Search categories", noCategories: "No categories available.", removeCategory: "Remove",
      filterCategories: "Filter by category", filterButton: "Apply filter", allPartners: "All partners", uncategorized: "Uncategorized", assignedPartner: "partner", assignedPartners: "partners", records: "PARTNER RECORDS", recordCount: "{count} RECORDS", noPartnerMatches: "No partner records match this filter.", existingUnchanged: "Existing partner records remain unchanged.", addPartner: "Add a partner", publicPage: "View public page", saveCategory: "Save category", createCategory: "Create category", confirmDeleteCategory: "Delete this category? Its partner assignments will be removed, but the partners will remain.",
      language: "Admin language", feedback: { invalid: "Please review the required fields and values.", save: "The change could not be saved. Check the slug and try again.", delete: "This record could not be deleted.", duplicateSlug: "That slug is already in use. Choose another one.", date: "Enter a valid completion date.", image: "Upload a valid HTTPS image.", gallery: "Check the gallery images and add alt text to each one.", other: "Something went wrong. Please try again.", saved: "Changes saved.", recordDeleted: "Record deleted.", categoryDeleted: "Category deleted." },
    },
  },
  ka: {
    nav: { home: "მთავარი", services: "სერვისები", projects: "პროექტები", partners: "პარტნიორები", about: "ჩვენ შესახებ", contact: "კონტაქტი", team: "გუნდი" },
    actions: { services: "ჩვენი სერვისები", projects: "პროექტები", contact: "დაგვიკავშირდით", explore: "სერვისის ნახვა", back: "უკან", send: "მოთხოვნის გაგზავნა", sending: "იგზავნება…" },
    labels: { expertise: "საინჟინრო მიმართულებები", featured: "რჩეული პროექტები", noProjects: "გამოქვეყნებული პროექტები ჯერ არ არის", noPartners: "პარტნიორების ინფორმაცია აქ განთავსდება გამოქვეყნების დამტკიცების შემდეგ.", noTeam: "გუნდის პროფილებს NETPOINT-ის ადმინისტრატორები დაამატებენ.", contact: "დავიწყოთ საუბარი", services: "რას ვაკეთებთ", allServices: "ყველა სერვისი", partners: "ტექნოლოგიური პარტნიორები", team: "ჩვენი გუნდი", about: "NETPOINT-ის შესახებ", inquiries: "პროექტის მოთხოვნები" },
    hero: { eyebrow: "IT ინფრასტრუქტურა · ქსელური ინჟინერია · დაბალდენიანი სისტემები", heading: "ინფრასტრუქტურა, რომელიც თანამედროვე ბიზნესს ამუშავებს.", summary: "IT ინფრასტრუქტურა და დაბალდენიანი სისტემების ინჟინერია — პროექტირებიდან დანერგვამდე." },
    philosophy: ["საიმედო ინფრასტრუქტურა", "დიზაინი და დაგეგმვა", "დანერგვა", "უწყვეტი მხარდაჭერა"],
    services: { heading: "ინფრასტრუქტურული გადაწყვეტილებები სრულ ციკლში.", intro: "ტექნიკური პროექტირება, ინტეგრაცია და სისტემების დანერგვა, რომლებსაც ბიზნესი ყოველდღიურად ეყრდნობა.", detail: "ქსელურ, უსაფრთხოებისა და დაბალდენიან სისტემებს ერთიან საინჟინრო პროცესში ვაერთიანებთ." },
    project: { heading: "პროექტის ამოცანაზე მორგებული.", intro: "გააზრებული მიდგომა თითოეული გარემოს, მისი პირობებისა და საჭირო სისტემების მიმართ." },
    contact: { heading: "გაქვთ პროექტი?", intro: "გაესაუბრეთ ჩვენს გუნდს ინფრასტრუქტურის ან საინჟინრო საჭიროებებზე." },
    footer: { note: "ინფრასტრუქტურა, შექმნილი პასუხისმგებლობით.", privacy: "კონფიდენციალურობის პოლიტიკა", rights: "ყველა უფლება დაცულია." },
    pages: { services: "სერვისები", projects: "პროექტები", partners: "პარტნიორები", team: "გუნდი", about: "ჩვენ შესახებ", contact: "კონტაქტი", privacy: "კონფიდენციალურობის პოლიტიკა" },
    partnerDirectory: { allPartners: "ყველა პარტნიორი", filters: "პარტნიორის კატეგორიები", noPartnersFound: "პარტნიორები ვერ მოიძებნა" },
    admin: {
      contentLabel: "შინაარსი", partners: "პარტნიორები", partnerCategories: "პარტნიორის კატეგორიები", manageCategories: "პარტნიორის კატეგორიების მართვა", categoryIntro: "შექმენით და თარგმნეთ პარტნიორების ჩანაწერების კატეგორიები.", slugHelp: "ცარიელი დატოვეთ, რომ ინგლისური სახელიდან შეიქმნას.", addCategory: "კატეგორიის დამატება", editCategory: "კატეგორიის რედაქტირება", deleteCategory: "კატეგორიის წაშლა", categoriesCount: "კატეგორია",
      categoryNameEn: "კატეგორიის სახელი (ინგლისურად)", categoryNameKa: "კატეგორიის სახელი (ქართულად)", categoryNameRu: "კატეგორიის სახელი (რუსულად)", slug: "მისამართის იდენტიფიკატორი (არასავალდებულო)", displayOrder: "ჩვენების რიგი", legacyCategory: "ძველი კატეგორიის ტექსტი",
      active: "აქტიური", inactive: "არააქტიური", selectCategories: "კატეგორიების არჩევა", searchCategories: "კატეგორიების ძიება", noCategories: "კატეგორიები ხელმისაწვდომი არ არის.", removeCategory: "ამოშლა",
      filterCategories: "კატეგორიით გაფილტვრა", filterButton: "გაფილტვრა", allPartners: "ყველა პარტნიორი", uncategorized: "კატეგორიის გარეშე", assignedPartner: "პარტნიორი", assignedPartners: "პარტნიორი", recordCount: "ჩანაწერი: {count}", noPartnerMatches: "ამ ფილტრისთვის პარტნიორის ჩანაწერები ვერ მოიძებნა.", existingUnchanged: "არსებული პარტნიორების ჩანაწერები უცვლელი დარჩა.", addPartner: "პარტნიორის დამატება", publicPage: "საჯარო გვერდის ნახვა", records: "პარტნიორები", saveCategory: "კატეგორიის შენახვა", createCategory: "კატეგორიის შექმნა", confirmDeleteCategory: "წავშალოთ ეს კატეგორია? მასთან დაკავშირებული მინიჭებები წაიშლება, პარტნიორები კი დარჩება.",
      language: "ადმინისტრირების ენა", feedback: { invalid: "შეამოწმეთ სავალდებულო ველები და მნიშვნელობები.", save: "ცვლილების შენახვა ვერ მოხერხდა. შეამოწმეთ მისამართის იდენტიფიკატორი.", delete: "ჩანაწერის წაშლა ვერ მოხერხდა.", duplicateSlug: "ეს იდენტიფიკატორი უკვე გამოყენებულია. აირჩიეთ სხვა.", date: "შეიყვანეთ დასრულების სწორი თარიღი.", image: "ატვირთეთ HTTPS გამოსახულება.", gallery: "შეამოწმეთ გალერეის სურათები და მიუთითეთ ალტერნატიული ტექსტი.", other: "შეცდომა მოხდა. სცადეთ ხელახლა.", saved: "ცვლილებები შენახულია.", recordDeleted: "ჩანაწერი წაიშალა.", categoryDeleted: "კატეგორია წაიშალა." },
    },
  },
  ru: {
    nav: { home: "Главная", services: "Услуги", projects: "Проекты", partners: "Партнёры", about: "О нас", contact: "Контакты", team: "Команда" },
    actions: { services: "Наши услуги", projects: "Посмотреть проекты", contact: "Связаться", explore: "Подробнее об услуге", back: "Назад к", send: "Отправить запрос", sending: "Отправка…" },
    labels: { expertise: "Инженерные компетенции", featured: "Избранные проекты", noProjects: "Опубликованных проектов пока нет", noPartners: "Информация о партнёрах появится после утверждения публикации.", noTeam: "Профили команды добавят администраторы NETPOINT.", contact: "Начать диалог", services: "Чем мы занимаемся", allServices: "Все услуги", partners: "Технологические партнёры", team: "Наша команда", about: "О NETPOINT", inquiries: "Запросы по проектам" },
    hero: { eyebrow: "ИТ-инфраструктура · Сетевые решения · Слаботочные системы", heading: "Инфраструктура для современного бизнеса.", summary: "ИТ-инфраструктура и слаботочные системы: от проектирования до внедрения." },
    philosophy: ["Надёжная инфраструктура", "Проектирование и планирование", "Внедрение", "Постоянная поддержка"],
    services: { heading: "Инфраструктурные решения полного цикла.", intro: "Техническое проектирование, интеграция и внедрение систем, на которые бизнес опирается каждый день.", detail: "Мы объединяем сетевые, охранные и слаботочные системы в единый инженерный процесс." },
    project: { heading: "Решения под задачи проекта.", intro: "Продуманный подход к каждому объекту, его ограничениям и необходимым системам." },
    contact: { heading: "Есть проект?", intro: "Обсудите с нашей командой ваши задачи в области инфраструктуры и инженерных систем." },
    footer: { note: "Инфраструктура, созданная с ответственностью.", privacy: "Политика конфиденциальности", rights: "Все права защищены." },
    pages: { services: "Услуги", projects: "Проекты", partners: "Партнёры", team: "Команда", about: "О нас", contact: "Контакты", privacy: "Политика конфиденциальности" },
    partnerDirectory: { allPartners: "Все партнёры", filters: "Категории партнёров", noPartnersFound: "Партнёры не найдены" },
    admin: {
      contentLabel: "КОНТЕНТ", partners: "Партнёры", partnerCategories: "Категории партнёров", manageCategories: "Управление категориями партнёров", categoryIntro: "Создавайте категории партнёров и добавляйте переводы.", slugHelp: "Оставьте поле пустым, чтобы создать идентификатор по английскому названию.", addCategory: "Добавить категорию", editCategory: "Изменить категорию", deleteCategory: "Удалить категорию", categoriesCount: "КАТЕГОРИИ",
      categoryNameEn: "Название категории (английский)", categoryNameKa: "Название категории (грузинский)", categoryNameRu: "Название категории (русский)", slug: "Адресный идентификатор (необязательно)", displayOrder: "Порядок отображения", legacyCategory: "Прежняя подпись категории",
      active: "Активна", inactive: "Неактивна", selectCategories: "Выберите категории", searchCategories: "Поиск категорий", noCategories: "Нет доступных категорий.", removeCategory: "Убрать",
      filterCategories: "Фильтр по категории", filterButton: "Применить", allPartners: "Все партнёры", uncategorized: "Без категории", assignedPartner: "партнёр", assignedPartners: "партнёров", recordCount: "ЗАПИСЕЙ: {count}", noPartnerMatches: "По этому фильтру партнёры не найдены.", existingUnchanged: "Существующие записи партнёров не изменены.", addPartner: "Добавить партнёра", publicPage: "Открыть сайт", records: "ПАРТНЁРЫ", saveCategory: "Сохранить категорию", createCategory: "Создать категорию", confirmDeleteCategory: "Удалить эту категорию? Её назначения будут удалены, партнёры останутся.",
      language: "Язык панели", feedback: { invalid: "Проверьте обязательные поля и значения.", save: "Не удалось сохранить изменения. Проверьте адресный идентификатор.", delete: "Не удалось удалить запись.", duplicateSlug: "Этот идентификатор уже используется. Выберите другой.", date: "Укажите корректную дату завершения.", image: "Загрузите изображение по HTTPS.", gallery: "Проверьте изображения галереи и добавьте описание для каждого.", other: "Произошла ошибка. Попробуйте ещё раз.", saved: "Изменения сохранены.", recordDeleted: "Запись удалена.", categoryDeleted: "Категория удалена." },
    },
  },
} as const;

export function messages(locale: Locale) {
  return copy[locale];
}
