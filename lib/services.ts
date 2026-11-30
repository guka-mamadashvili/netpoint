import { db } from "@/lib/db";
import type { Locale } from "@/lib/i18n";

export type ServiceContent = {
  id: string;
  title: string;
  titleKa: string;
  slug: string;
  excerpt: string;
  excerptKa: string;
  body: string;
  bodyKa: string;
  icon: string;
  heroImage: string | null;
  imageAlt: string;
  featured: boolean;
  displayOrder: number;
  capabilities: { id: string; title: string; titleKa: string; description: string; descriptionKa: string }[];
};

export const serviceSeed: ServiceContent[] = [
  { id: "seed-it-infrastructure", title: "IT Infrastructure", titleKa: "IT ინფრასტრუქტურა", slug: "it-infrastructure", excerpt: "Plan and integrate the core systems that keep business operations connected.", excerptKa: "დაგეგმეთ და გააერთიანეთ სისტემები, რომლებიც ბიზნეს ოპერაციებს აკავშირებს.", body: "From requirements and technical design through installation and handover, NETPOINT supports the infrastructure that business operations depend on.", bodyKa: "მოთხოვნების განსაზღვრიდან და ტექნიკური პროექტირებიდან მონტაჟამდე და ჩაბარებამდე, NETPOINT მხარს უჭერს ინფრასტრუქტურას, რომელზეც ბიზნესის ყოველდღიური საქმიანობაა დამოკიდებული.", icon: "server", heroImage: "/images/hero-datacenter.png", imageAlt: "Modern server racks in a dark data center", featured: true, displayOrder: 1, capabilities: [] },
  { id: "seed-enterprise-networking", title: "Enterprise Networking", titleKa: "კორპორაციული ქსელები", slug: "enterprise-networking", excerpt: "Reliable wired and wireless networks designed around real operating needs.", excerptKa: "სადენიანი და უსადენო ქსელები, დაპროექტებული რეალური ოპერაციული საჭიროებებისთვის.", body: "Network architecture, switching, routing and wireless coverage are planned as one dependable system, with clear documentation for the teams who operate it.", bodyKa: "ქსელის არქიტექტურა, კომუტაცია, მარშრუტიზაცია და უსადენო დაფარვა იგეგმება როგორც ერთიანი სისტემა, რომელსაც ახლავს ოპერირებისათვის საჭირო მკაფიო დოკუმენტაცია.", icon: "network", heroImage: "/images/hero-datacenter.png", imageAlt: "Data center network infrastructure", featured: true, displayOrder: 2, capabilities: [] },
  { id: "seed-cybersecurity", title: "Cybersecurity", titleKa: "კიბერუსაფრთხოება", slug: "cybersecurity", excerpt: "Practical security controls for connected infrastructure and critical systems.", excerptKa: "პრაქტიკული უსაფრთხოების კონტროლები დაკავშირებული ინფრასტრუქტურისა და კრიტიკული სისტემებისთვის.", body: "Security needs to be considered across the infrastructure lifecycle. NETPOINT helps plan controls that fit the operating environment and its risk profile.", bodyKa: "უსაფრთხოება ინფრასტრუქტურის მთელი სასიცოცხლო ციკლის განმავლობაში უნდა იყოს გათვალისწინებული. NETPOINT ეხმარება გარემოსა და რისკებზე მორგებული კონტროლების დაგეგმვაში.", icon: "shield", heroImage: "/images/hero-datacenter.png", imageAlt: "Secure server room infrastructure", featured: true, displayOrder: 3, capabilities: [] },
  { id: "seed-low-voltage", title: "Low-Voltage Engineering", titleKa: "დაბალდენიანი სისტემები", slug: "low-voltage-engineering", excerpt: "Integrated low-voltage systems designed with the building and its users in mind.", excerptKa: "ინტეგრირებული დაბალდენიანი სისტემები, შენობისა და მისი მომხმარებლების გათვალისწინებით.", body: "Low-voltage design coordinates the systems that support safety, communications and daily building operations, with attention to routing, maintainability and future change.", bodyKa: "დაბალდენიანი სისტემების პროექტირება აერთიანებს უსაფრთხოების, კომუნიკაციისა და შენობის ყოველდღიური ოპერირების სისტემებს, მარშრუტების, მომსახურებისა და მომავალი ცვლილებების გათვალისწინებით.", icon: "circuit", heroImage: "/images/hero-datacenter.png", imageAlt: "Technical infrastructure detail", featured: true, displayOrder: 4, capabilities: [] },
  { id: "seed-structured-cabling", title: "Structured Cabling", titleKa: "სტრუქტურირებული საკაბელო სისტემები", slug: "structured-cabling", excerpt: "A documented cabling foundation for voice, data and connected building systems.", excerptKa: "დოკუმენტირებული საკაბელო საფუძველი ხმოვანი, მონაცემთა და შენობის დაკავშირებული სისტემებისთვის.", body: "Structured cabling is planned to support present requirements, clean installation and manageable expansion as the environment changes.", bodyKa: "სტრუქტურირებული საკაბელო სისტემა იგეგმება მიმდინარე მოთხოვნების, მოწესრიგებული მონტაჟისა და გარემოს ცვლილებასთან ერთად მართვადი გაფართოების მხარდასაჭერად.", icon: "cable", heroImage: null, imageAlt: "", featured: false, displayOrder: 5, capabilities: [] },
  { id: "seed-data-center", title: "Data Center Solutions", titleKa: "მონაცემთა ცენტრის გადაწყვეტილებები", slug: "data-center-solutions", excerpt: "Infrastructure planning for resilient, serviceable data center environments.", excerptKa: "ინფრასტრუქტურის დაგეგმვა მდგრადი და მარტივად მოსავლელი მონაცემთა ცენტრებისთვის.", body: "A data center depends on coordinated power, cooling, network and physical security systems. Design and implementation are planned with the whole operating environment in view.", bodyKa: "მონაცემთა ცენტრი ეყრდნობა ენერგიის, გაგრილების, ქსელისა და ფიზიკური უსაფრთხოების შეთანხმებულ სისტემებს. პროექტირება და დანერგვა მთლიანი ოპერაციული გარემოს გათვალისწინებით იგეგმება.", icon: "server", heroImage: null, imageAlt: "", featured: false, displayOrder: 6, capabilities: [] },
  { id: "seed-cctv-security", title: "CCTV & Physical Security", titleKa: "ვიდეომეთვალყურეობა და ფიზიკური უსაფრთხოება", slug: "cctv-physical-security", excerpt: "Clear, maintainable camera and security infrastructure for commercial spaces.", excerptKa: "მკაფიო და მარტივად მოსავლელი კამერებისა და უსაფრთხოების ინფრასტრუქტურა კომერციული სივრცეებისთვის.", body: "Video surveillance and physical security systems are designed to suit site conditions, privacy requirements and the needs of the people who operate them.", bodyKa: "ვიდეომეთვალყურეობისა და ფიზიკური უსაფრთხოების სისტემები იგეგმება ობიექტის პირობების, კონფიდენციალურობის მოთხოვნებისა და ოპერატორების საჭიროებების შესაბამისად.", icon: "camera", heroImage: null, imageAlt: "", featured: false, displayOrder: 7, capabilities: [] },
  { id: "seed-access-control", title: "Access Control Systems", titleKa: "წვდომის კონტროლის სისტემები", slug: "access-control-systems", excerpt: "Integrated access systems that support secure, orderly movement through a site.", excerptKa: "წვდომის ინტეგრირებული სისტემები ობიექტზე უსაფრთხო და მოწესრიგებული გადაადგილებისთვის.", body: "Access control is coordinated with doors, site operations and security requirements, with a focus on clear administration and dependable operation.", bodyKa: "წვდომის კონტროლი შეთანხმებულია კარებთან, ობიექტის ოპერაციებსა და უსაფრთხოების მოთხოვნებთან, მკაფიო ადმინისტრირებისა და საიმედო მუშაობის გათვალისწინებით.", icon: "lock", heroImage: null, imageAlt: "", featured: false, displayOrder: 8, capabilities: [] },
  { id: "seed-wireless", title: "Wireless Infrastructure", titleKa: "უსადენო ინფრასტრუქტურა", slug: "wireless-infrastructure", excerpt: "Wireless coverage planned around occupancy, performance and the built environment.", excerptKa: "უსადენო დაფარვა, დაგეგმილი დატვირთვის, წარმადობისა და შენობის გარემოს გათვალისწინებით.", body: "Wireless systems are surveyed and planned to deliver useful coverage, consistent performance and manageable operations across each space.", bodyKa: "უსადენო სისტემები იკვლევა და იგეგმება თითოეულ სივრცეში საჭირო დაფარვის, სტაბილური წარმადობისა და მარტივი ოპერირების მისაღწევად.", icon: "wifi", heroImage: null, imageAlt: "", featured: false, displayOrder: 9, capabilities: [] },
  { id: "seed-consulting", title: "IT Consulting & Engineering Design", titleKa: "IT კონსულტაცია და საინჟინრო პროექტირება", slug: "it-consulting-engineering-design", excerpt: "Technical planning that turns requirements into coordinated, buildable systems.", excerptKa: "ტექნიკური დაგეგმვა, რომელიც მოთხოვნებს შეთანხმებულ და განხორციელებად სისტემებად აქცევს.", body: "Engineering design clarifies constraints, options and interfaces before implementation, helping stakeholders make informed decisions and coordinate delivery.", bodyKa: "საინჟინრო პროექტირება დანერგვამდე აზუსტებს პირობებს, ვარიანტებსა და სისტემებს შორის კავშირებს, რათა მონაწილეებმა მიიღონ ინფორმირებული გადაწყვეტილებები და შეათანხმონ სამუშაოები.", icon: "ruler", heroImage: null, imageAlt: "", featured: false, displayOrder: 10, capabilities: [] },
];

export async function getServices(options: { featured?: boolean; locale?: Locale } = {}): Promise<ServiceContent[]> {
  try {
    const rows = await db.service.findMany({
      where: { status: "PUBLISHED", ...(options.featured ? { featured: true } : {}) },
      include: { capabilities: { orderBy: { sortOrder: "asc" } } },
      orderBy: [{ displayOrder: "asc" }, { title: "asc" }],
    });
    if (rows.length) return rows.map((row) => ({ ...row, titleKa: row.titleKa || "", excerptKa: row.excerptKa || "", bodyKa: row.bodyKa || "", imageAlt: row.imageAlt || "", capabilities: row.capabilities.map((item) => ({ ...item, titleKa: item.titleKa || "", description: item.description || "", descriptionKa: item.descriptionKa || "" })) }));
  } catch {
    // Keep the public brochure useful during first setup; database-backed content takes over when configured.
  }
  return serviceSeed.filter((service) => !options.featured || service.featured);
}

export async function getService(slug: string): Promise<ServiceContent | null> {
  try {
    const row = await db.service.findFirst({ where: { slug, status: "PUBLISHED" }, include: { capabilities: { orderBy: { sortOrder: "asc" } } } });
    if (row) return { ...row, titleKa: row.titleKa || "", excerptKa: row.excerptKa || "", bodyKa: row.bodyKa || "", imageAlt: row.imageAlt || "", capabilities: row.capabilities.map((item) => ({ ...item, titleKa: item.titleKa || "", description: item.description || "", descriptionKa: item.descriptionKa || "" })) };
  } catch {
    // Fall through to brief-defined service copy.
  }
  return serviceSeed.find((service) => service.slug === slug) ?? null;
}

export async function getProjects(featured = false) {
  try {
    return await db.project.findMany({
      where: { status: "PUBLISHED", ...(featured ? { featured: true } : {}) },
      include: { category: true, images: { orderBy: { sortOrder: "asc" } }, services: { select: { id: true, title: true, titleKa: true, slug: true } } },
      orderBy: [{ displayOrder: "asc" }, { publishedAt: "desc" }],
    });
  } catch {
    return [];
  }
}

export async function getPartners() {
  try { return await db.partner.findMany({ where: { status: "PUBLISHED" }, orderBy: [{ displayOrder: "asc" }, { name: "asc" }] }); }
  catch { return []; }
}

export async function getPartnerDirectory() {
  try {
    const [partners, categories] = await Promise.all([
      db.partner.findMany({
        where: { status: "PUBLISHED" },
        select: {
          id: true,
          name: true,
          description: true,
          descriptionKa: true,
          websiteUrl: true,
          logoUrl: true,
          category: true,
          categoryAssignments: {
            where: { category: { isActive: true } },
            select: {
              category: { select: { id: true, slug: true, nameEn: true, nameKa: true, nameRu: true } },
            },
          },
        },
        orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
      }),
      db.partnerCategory.findMany({
        where: { isActive: true, assignments: { some: { partner: { status: "PUBLISHED" } } } },
        select: { id: true, slug: true, nameEn: true, nameKa: true, nameRu: true },
        orderBy: [{ displayOrder: "asc" }, { nameEn: "asc" }],
      }),
    ]);

    return { partners, categories };
  } catch {
    try {
      const partners = await db.partner.findMany({
        where: { status: "PUBLISHED" },
        select: { id: true, name: true, description: true, descriptionKa: true, websiteUrl: true, logoUrl: true, category: true },
        orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
      });
      return { partners: partners.map((partner) => ({ ...partner, categoryAssignments: [] })), categories: [] };
    } catch {
      return { partners: [], categories: [] };
    }
  }
}

export async function getTeam() {
  try { return await db.teamMember.findMany({ where: { status: "PUBLISHED" }, orderBy: [{ displayOrder: "asc" }, { name: "asc" }] }); }
  catch { return []; }
}

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  try {
    const value = await db.siteSetting.findUnique({ where: { key }, select: { value: true } });
    if (value) return value.value as T;
  } catch {
    // Use the supplied default until the database is ready.
  }
  return fallback;
}
