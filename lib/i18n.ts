export const locales = ["en", "ka"] as const;
export type Locale = (typeof locales)[number];

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}

export function localized(english: string | null | undefined, georgian: string | null | undefined, locale: Locale) {
  return locale === "ka" ? georgian || english || "" : english || "";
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
  },
} as const;

export function messages(locale: Locale) {
  return copy[locale];
}
