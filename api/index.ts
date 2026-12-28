import express from "express";
import { Router } from "express";
import { Resend } from "resend";

// ─── TYPES (Inline for safety) ──────────────────────────────────────────────
export interface PropertyData {
  id: string;
  title: string;
  slug: string;
  description?: string;
  price: number;
  priceFormatted: string;
  neighborhood: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  parkingSlots: number;
  minParkingSlots?: number;
  maxParkingSlots?: number;
  status: "Pronto" | "Em obras" | "Breve lançamento";
  images: string[];
  url: string;
  developer?: string;
  characteristics: string[];
  units: any[];
  type: string;
  maxBedrooms: number;
  address?: string;
  createdAt?: string;
}

// ─── SERVICES ─────────────────────────────────────────────────────────────
const AOCUBO_API_BASE = "https://api.aocubo.com/api/v1/aocubo/properties";

// Bairros mapeados por região de São Paulo (grafias reais da base AoCubo)
const REGION_NEIGHBORHOODS: Record<string, string[]> = {
  "zona leste": [
    "Tatuapé", "Chácara Tatuapé", "Mooca", "Alto da Mooca", "Vila Formosa", "Jardim Vila Formosa",
    "Anália Franco", "Jardim Anália Franco", "Vila Prudente", "Vila Alpina", "Penha", "Penha de França",
    "Vila Matilde", "Vila Carrão", "Carrão", "Itaquera", "Artur Alvim", "Cidade Líder", "Vila Ré",
    "Aricanduva", "Jardim Aricanduva", "Vila Industrial", "São Mateus", "Sapopemba", "Vila Ema",
    "Belém", "Belenzinho", "Água Rasa", "Vila Guilhermina", "Vila Esperança", "Cangaíba",
    "Ermelino Matarazzo", "Ponte Rasa", "São Miguel Paulista", "Itaim Paulista", "Guaianases",
    "José Bonifácio", "Conjunto Residencial José Bonifácio", "Parque do Carmo", "Vila Jacuí",
    "Vila Curuçá", "Parque São Lucas", "Vila Antonieta", "Vila Nova Manchester", "Vila Gomes Cardim",
    "Vila Azevedo", "Vila Regente Feijó", "Vila Santa Clara", "Vila Diva (Zona Leste)",
    "Vila Invernada", "Cidade Patriarca", "Patriarca", "Parque São Rafael", "Cidade Tiradentes",
    "Vila Campanela", "Colônia (Zona Leste)", "Chácara Santo Antônio (Zona Leste)",
    "Jardim Ângela (Zona Leste)", "Jardim Brasília (Zona Leste)", "Jardim Jaú (Zona Leste)",
    "Jardim Santa Terezinha (Zona Leste)", "Jardim São Carlos (Zona Leste)", "Jardim São Paulo(Zona Leste)",
    "Vila Tolstoi", "São Lucas", "Vila Zelina", "Quinta da Paineira", "Cidade Antônio Estêvão de Carvalho"
  ],
  "zona sul": [
    "Vila Mariana", "Jardim Vila Mariana", "Moema", "Moema Índios", "Moema Pássaros",
    "Itaim Bibi", "Vila Olímpia", "Brooklin", "Brooklin Novo", "Brooklin Paulista",
    "Campo Belo", "Saúde", "Vila da Saúde", "Bosque da Saúde", "Jardim da Saúde", "Jardim Saúde",
    "Ipiranga", "Alto do Ipiranga", "Sacomã", "Jardim Santa Cruz (Sacomã)", "Jardim Vergueiro (Sacomã)",
    "Jabaquara", "Jardim Jabaquara", "Parque Jabaquara", "Vila Parque Jabaquara",
    "Santo Amaro", "Chácara Santo Antônio (Zona Sul)", "Jardim Santo Amaro", "Parque Novo Santo Amaro",
    "Morumbi", "Jardim Morumbi", "Vila Morumbi", "Paraíso do Morumbi", "Fazenda Morumbi",
    "Parque do Morumbi", "Jardim Fonte do Morumbi", "Jardim Parque Morumbi", "Retiro Morumbi",
    "Super Quadra Morumbi", "Vila Andrade", "Panamby", "Vila Suzana", "Interlagos",
    "Terceira Divisão de Interlagos", "Chácara Santo Amaro", "Socorro", "Campo Grande",
    "Campo Limpo", "Capão Redondo", "Cidade Ademar", "Pedreira", "Cidade Dutra",
    "Grajaú", "Cursino", "Vila Guarani (Zona Sul)", "Vila Guarani -  Jabaquara",
    "Vila Clementino", "Mirandópolis", "Vila Gumercindo", "Vila Nova Conceição",
    "Jardim Paulista", "Jardim Europa", "Jardim América", "Jardim Paulistano",
    "Paraíso", "Chácara Klabin", "Klabin", "Vila Mascote", "Vila Santa Catarina",
    "Vila Sofia", "Veleiros", "Jurubatuba", "Jardim Marajoara", "Jardim Prudência",
    "Jardim Brasil (Zona Sul)", "Jardim Ipanema (Zona Sul)", "Jardim Lourdes (Zona Sul)",
    "Jardim Palmares (Zona Sul)", "Jardim Primavera (Zona Sul)", "Jardim Ubirajara (Zona Sul)",
    "Planalto Paulista", "Indianópolis", "Vila Uberabinha", "Parque Ibirapuera"
  ],
  "zona norte": [
    "Santana", "Alto de Santana", "Parque Santana", "Tucuruvi", "Vila Mazzei / Tucuruvi",
    "Vila Guilherme", "Vila Maria", "Vila Maria Alta", "Vila Maria Baixa",
    "Casa Verde", "Casa Verde Alta", "Casa Verde Média", "Limão", "Bairro do Limão",
    "Freguesia do Ó", "Jardim Macedo Soares (Freguesia do Ó)", "Pirituba", "Jardim Pirituba",
    "Jardim Cidade Pirituba", "Chácara Inglesa (Zona Norte) - Pirituba",
    "Mandaqui", "Parque Mandaqui", "Sítio do Mandaqui", "Tremembé", "Jardim Tremembé",
    "Parque Palmas do Tremembé", "Jaçanã", "Vila Medeiros", "Vila Gustavo", "Parada Inglesa",
    "Jardim São Paulo (Zona Norte)", "Água Fria", "Horto Florestal", "Lauzane Paulista",
    "Cachoeirinha", "Vila Nova Cachoeirinha", "Brasilândia", "Jaraguá", "Perus",
    "Vila Amélia (Zona Norte)", "Vila Aurora (Zona Norte)", "Vila Diva (Zona Norte)",
    "Vila Ester (Zona Norte)", "Jardim Brasil (Zona Norte)", "Jardim Brasília (Zona Norte)",
    "Jardim das Rosas (Zona Norte)", "Jardim do Colégio (Zona Norte)", "Jardim Paulistano (Zona Norte)",
    "Jardim Primavera (Zona Norte)", "Jardim São João (Zona Norte)", "Jardim São José (Zona Norte)",
    "Carandiru", "Vila Sabrina", "Parque Novo Mundo", "Edu Chaves", "Imirim", "Santa Terezinha",
    "Chora Menino", "Vila Albertina", "Parque Edu Chaves", "Canindé"
  ],
  "zona oeste": [
    "Pinheiros", "Alto de Pinheiros", "Jardim das Bandeiras/Pinheiros",
    "Perdizes", "Jardim das Perdizes", "Pompeia", "Vila Pompéia", "Pompéia",
    "Lapa", "Alto da Lapa", "Lapa de Baixo", "Parque da Lapa", "Parque Residencial da Lapa",
    "Vila Ipojuca - Lapa", "Vila Romana", "Vila Leopoldina", "Barra Funda", "Várzea da Barra Funda",
    "Água Branca", "Butantã", "Conjunto Residencial Butantã", "Vila Butantã",
    "Jaguaré", "Rio Pequeno", "Raposo Tavares", "Vila Sônia", "Vila Sonia do Taboao",
    "Jardim Guedala", "Cidade Jardim", "Sumaré", "Sumarezinho", "Vila Madalena",
    "Cerqueira César", "Pacaembu", "Jardim Boa Vista (Zona Oeste)",
    "Jardim Felicidade (Zona Oeste)", "Jardim Ipanema (Zona Oeste)",
    "City América", "Parque São Domingos", "Jardim Bonfiglioli", "Caxingui",
    "Previdência", "Vila Progredior", "Ferreira", "Jardim Everest", "Boaçava"
  ],
  "região central": [
    "Centro", "centro", "Centro Histórico", "Centro | Santa Ifigênia",
    "Bela Vista", "Morro Dos Ingleses - Bela Vista", "Consolação",
    "Higienópolis", "Nova Higienópolis", "Santa Cecília", "Campos Elíseos",
    "República", "Sé", "Liberdade", "Aclimação", "Aclimação / Liberdade",
    "Cambuci", "Brás", "Pari", "Bom Retiro", "Luz", "Santa Ifigênia",
    "Vila Buarque", "Glicério", "Parque Dom Pedro"
  ]
};

function resolveRegionKey(input: string): string | null {
  const normalized = input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

  if (normalized === "zona leste" || normalized === "zl") return "zona leste";
  if (normalized === "zona sul" || normalized === "zs") return "zona sul";
  if (normalized === "zona norte" || normalized === "zn") return "zona norte";
  if (normalized === "zona oeste" || normalized === "zo") return "zona oeste";
  if (normalized === "regiao central" || normalized === "centro" || normalized === "zona central") {
    return "região central";
  }
  return null;
}

// ─── CACHE & RATE-LIMIT PROTECTION ────────────────────────────────────────
const cache = new Map<string, { data: any; timestamp: number }>();
const staleCache = new Map<string, any>();
const inFlight = new Map<string, Promise<any>>();
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes
const nameBedroomCache = new Map<string, { max: number; timestamp: number }>();

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function getAggregatedMaxBedrooms(name: string): Promise<number> {
  if (!name || name === "Imóvel Premium" || name.startsWith("Usado -")) return 0;

  const cached = nameBedroomCache.get(name);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.max;
  }

  try {
    const url = new URL(AOCUBO_API_BASE);
    url.searchParams.set("search[property.name][value]", name);
    url.searchParams.set("search[property.name][type]", "EQUAL");
    url.searchParams.set("size", "20");

    const res = await fetch(url.toString(), {
      headers: { Accept: "application/json", "X-Platform": "web" },
    });
    if (!res.ok) return 0;

    const data = await res.json();
    const items = data.content || [];
    const counts = items
      .flatMap((item: any) => [
        ...(item.units || []).map((u: any) => Number(u.bedrooms)),
        Number(item.bedrooms),
      ])
      .filter((n: any) => !isNaN(n));

    const max = counts.length > 0 ? Math.max(0, ...counts) : 0;
    nameBedroomCache.set(name, { max, timestamp: Date.now() });
    return max;
  } catch {
    return 0;
  }
}

async function fetchAocubo(
  endpoint: string,
  params: Record<string, string | number> = {},
  bypassCache = false
) {
  const url = new URL(`${AOCUBO_API_BASE}${endpoint}`);
  const staleUrl = new URL(`${AOCUBO_API_BASE}${endpoint}`);

  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined) {
      url.searchParams.set(key, String(val));
      if (key !== "_t") {
        staleUrl.searchParams.set(key, String(val));
      }
    }
  });

  const cacheKey = url.toString();
  const staleKey = staleUrl.toString();

  if (!bypassCache) {
    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return cached.data;
    }
  }

  const existingPromise = inFlight.get(cacheKey);
  if (existingPromise) {
    return existingPromise;
  }

  const requestPromise = (async () => {
    let lastStatus = 0;

    for (let attempt = 0; attempt < 2; attempt++) {
      if (attempt > 0) {
        await sleep(750 * attempt);
      }

      const response = await fetch(url.toString(), {
        headers: {
          Accept: "application/json",
          "X-Platform": "web",
        },
      });

      if (response.ok) {
        const data = await response.json();
        cache.set(cacheKey, { data, timestamp: Date.now() });
        staleCache.set(staleKey, data);
        return data;
      }

      lastStatus = response.status;
      if (response.status !== 429 && response.status < 500) {
        break;
      }
    }

    const fallback = cache.get(cacheKey)?.data ?? staleCache.get(staleKey);
    if (fallback) {
      return fallback;
    }

    throw new Error(`AoCubo API error: ${lastStatus}`);
  })();

  inFlight.set(cacheKey, requestPromise);
  try {
    return await requestPromise;
  } finally {
    inFlight.delete(cacheKey);
  }
}

function parseDescription(desc: any): string {
  if (!desc) return "";
  if (typeof desc !== "string") return "";
  if (desc.startsWith("[{") || desc.startsWith('{"')) {
    try {
      const parsed = JSON.parse(desc);
      if (Array.isArray(parsed)) {
        return parsed.map((op: any) => op.insert ?? "").join("").trim();
      }
    } catch {}
  }
  return desc;
}

function normalizeProperty(
  raw: any,
  _aggregatedMax?: number,
  filterBedrooms?: number,
  filterParkingSlots?: number
): PropertyData {
  if (!raw || typeof raw !== "object") {
    return {
      id: "err-" + Math.random().toString(36).slice(2, 6),
      title: "Erro ao carregar imóvel",
      slug: "erro",
      price: 0,
      priceFormatted: "R$ 0",
      neighborhood: "São Paulo",
      bedrooms: 0,
      bathrooms: 0,
      area: 0,
      parkingSlots: 0,
      status: "Pronto",
      images: [
        "https://d2xsxph8kpxj0f.cloudfront.net/310519663366689293/jsiKnDEmDWyHsAZxshzkFX/apartment-interior-AsrdjbkKxpBi7u6wHztwSk.webp",
      ],
      url: "",
      characteristics: [],
      units: [],
      maxBedrooms: 0,
      type: "Apartamento",
    } as any;
  }

  const id = raw.id ? String(raw.id) : raw.slug ? raw.slug : "unidentified";
  const units = Array.isArray(raw.units) ? raw.units : [];
  const mainUnit = units[0] || {};

  const getString = (val: any, fallback: string): string => {
    if (typeof val === "string") return val;
    if (val && typeof val === "object") return val.name || val.title || fallback;
    return fallback;
  };

  const normalizedUnits = units.map((u: any) => ({
    id: String(u.id),
    price: parseFloat(String(u.price)) || 0,
    bedrooms: u.bedrooms ?? 0,
    bathrooms: u.bathrooms ?? 0,
    livingArea: u.livingArea ?? 0,
    parkingSlots: u.parkingSlots ?? 0,
    type: (() => {
      const rawType = u.unitType?.name;
      if (!rawType || rawType === "NR" || rawType === "N/A" || rawType === "undefined") {
        return u.bedrooms === 0 ? "Studio" : "Apartamento";
      }
      return rawType;
    })(),
    slug: u.slug || "",
    attachments: Array.isArray(u.attachments)
      ? u.attachments
          .filter((a: any) => {
            const url = typeof a === "string" ? a : a?.url;
            return typeof url === "string" && /\.(jpg|jpeg|png|webp|gif)/i.test(url);
          })
          .map((a: any) => ({ id: a.id, url: typeof a === "string" ? a : a.url }))
      : [],
  }));

  let targetUnits = normalizedUnits;
  if (filterBedrooms !== undefined) {
    targetUnits = targetUnits.filter((u: any) => u.bedrooms === filterBedrooms);
  }
  if (filterParkingSlots !== undefined) {
    if (filterParkingSlots >= 4) {
      targetUnits = targetUnits.filter((u: any) => u.parkingSlots >= filterParkingSlots);
    } else {
      targetUnits = targetUnits.filter((u: any) => u.parkingSlots === filterParkingSlots);
    }
  }
  if (targetUnits.length === 0) targetUnits = normalizedUnits;

  const pricedUnits = targetUnits.filter((u: any) => u.price > 0);
  const refUnit =
    pricedUnits.length > 0
      ? pricedUnits.reduce((min: any, curr: any) => (curr.price < min.price ? curr : min))
      : targetUnits[0] ||
        normalizedUnits[0] || {
          price: 0,
          bedrooms: 0,
          bathrooms: 0,
          livingArea: 0,
          parkingSlots: 0,
        };

  const pVal = Number(refUnit.price || raw.price || mainUnit.price || 0);

  const parkCounts = targetUnits
    .map((u: any) => Number(u.parkingSlots))
    .filter((n: any) => !isNaN(n));
  const computedMinParking = parkCounts.length > 0 ? Math.min(...parkCounts) : 0;
  const computedMaxParking = parkCounts.length > 0 ? Math.max(0, ...parkCounts) : 0;

  const propertyImages: { url: string; name: string }[] = [];
  const unitImages: { url: string; name: string }[] = [];
  const urlSet = new Set<string>();

  const processAttachment = (a: any, isUnit: boolean) => {
    const url = typeof a === "string" ? a : a?.url;
    const name = typeof a === "object" && a?.name ? String(a.name) : "";
    if (typeof url === "string" && /\.(jpg|jpeg|png|webp|gif)/i.test(url)) {
      if (!urlSet.has(url)) {
        urlSet.add(url);
        if (isUnit) {
          unitImages.push({ url, name });
        } else {
          propertyImages.push({ url, name });
        }
      }
    }
  };

  if (Array.isArray(raw.attachments)) {
    raw.attachments.forEach((a: any) => processAttachment(a, false));
  }

  units.forEach((u: any) => {
    if (Array.isArray(u.attachments)) {
      u.attachments.forEach((a: any) => processAttachment(a, true));
    }
    if (Array.isArray(u.images)) {
      u.images.forEach((a: any) => processAttachment(a, true));
    }
  });

  const catFacade: string[] = [];
  const catInterior: string[] = [];
  const catLeisure: string[] = [];
  const catPlans: string[] = [];
  const catOther: string[] = [];

  const planKeywords = [
    "planta",
    "pavimento",
    "implanta",
    "floorplan",
    "layout",
    "humanizada",
    "unidade",
    "unid-",
    "unid_",
    "loca",
    "impl",
    "plant",
    "floor",
    "layo",
    "croqui",
  ];
  const leisureKeywords = [
    "academia",
    "fitness",
    "ginastica",
    "kids",
    "brinquedo",
    "play",
    "piscina",
    "pool",
    "lazer",
    "salao",
    "jogos",
    "quadra",
    "churrasqueira",
    "festa",
    "pet",
    "solarium",
    "deck",
    "fire",
    "recre",
    "bike",
    "sauna",
    "gourmet",
    "spa",
    "coworking",
    "lavanderia",
    "esporte",
  ];
  const facadeKeywords = ["fachada", "perspectiva", "vista", "frente", "externa", "aerea", "drone", "predio"];
  const interiorKeywords = [
    "living",
    "sala",
    "dormitorio",
    "quarto",
    "suite",
    "cozinha",
    "banheiro",
    "hall",
    "decorado",
    "interior",
    "varanda",
    "sacada",
    "dorm",
    "wc",
    "area de servico",
  ];

  const allAttachments = [...propertyImages, ...unitImages];
  allAttachments.forEach((item) => {
    const text = (item.url + " " + item.name).toLowerCase();

    if (planKeywords.some((k) => text.includes(k))) {
      catPlans.push(item.url);
    } else if (leisureKeywords.some((k) => text.includes(k))) {
      catLeisure.push(item.url);
    } else if (facadeKeywords.some((k) => text.includes(k))) {
      catFacade.push(item.url);
    } else if (interiorKeywords.some((k) => text.includes(k))) {
      catInterior.push(item.url);
    } else {
      catOther.push(item.url);
    }
  });

  const uFacade = [...new Set(catFacade)];
  const uInterior = [...new Set(catInterior)];
  const uLeisure = [...new Set(catLeisure)];
  const uPlans = [...new Set(catPlans)];
  const uOther = [...new Set(catOther)];

  const images: string[] = [];
  if (uFacade.length > 0) images.push(uFacade.shift()!);
  else if (uInterior.length > 0) images.push(uInterior.shift()!);

  if (uInterior.length > 0) images.push(uInterior.shift()!);
  if (uFacade.length > 0) images.push(uFacade.shift()!);
  if (uInterior.length > 0) images.push(uInterior.shift()!);

  images.push(...uInterior, ...uFacade, ...uOther, ...uLeisure, ...uPlans);

  const finalImages = [...new Set(images)].slice(0, 40);

  const statusRaw = raw.constructionStatus || raw.status || "";
  let status: "Pronto" | "Em obras" | "Breve lançamento" = "Em obras";
  if (statusRaw === "READY" || statusRaw === "ready" || statusRaw === "COMPLETE") status = "Pronto";
  else if (statusRaw === "UNDER_CONSTRUCTION") status = "Em obras";
  else if (statusRaw === "NEW_DEVELOPMENT" || statusRaw === "COMING_SOON") status = "Breve lançamento";

  const characteristics = Array.isArray(raw.characteristics)
    ? raw.characteristics.map((c: any) => getString(c, ""))
    : Array.isArray(raw.features)
      ? raw.features.map((f: any) => getString(f, ""))
      : [];

  return {
    id: id,
    title: getString(raw.title || raw.name, "Imóvel Premium"),
    slug: raw.slug || id,
    description: parseDescription(raw.description),
    price: pVal,
    priceFormatted: pVal > 0 ? pVal.toLocaleString("pt-BR") : "Sob consulta",
    neighborhood: getString(raw.neighborhood || raw.address?.neighborhood, "São Paulo"),
    bedrooms: Number(refUnit.bedrooms ?? raw.bedrooms ?? mainUnit.bedrooms ?? 0),
    maxBedrooms: (() => {
      const counts = [
        ...normalizedUnits.map((u: any) => Number(u.bedrooms)),
        Number(raw.bedrooms),
      ].filter((n) => !isNaN(n));
      return counts.length > 0 ? Math.max(0, ...counts) : 0;
    })(),
    bathrooms: Number(refUnit.bathrooms ?? raw.bathrooms ?? mainUnit.bathrooms ?? 0),
    area: Number(refUnit.livingArea ?? raw.area ?? mainUnit.livingArea ?? 0),
    parkingSlots: Number(refUnit.parkingSlots ?? raw.parkingSlots ?? mainUnit.parkingSlots ?? 0),
    minParkingSlots: computedMinParking,
    maxParkingSlots: computedMaxParking,
    status,
    images:
      finalImages.length > 0
        ? finalImages
        : [
            "https://d2xsxph8kpxj0f.cloudfront.net/310519663366689293/jsiKnDEmDWyHsAZxshzkFX/apartment-interior-AsrdjbkKxpBi7u6wHztwSk.webp",
          ],
    url: `https://www.aocubo.com/imovel/${raw.slug || id}/${id}`,
    developer: getString(raw.developer, ""),
    characteristics,
    units: normalizedUnits,
    type: raw.propertyType?.name || (refUnit.bedrooms === 0 ? "Studio" : "Apartamento"),
    address: (() => {
      const addr = raw.address || {};
      const street = addr.address || addr.street || addr.publicPlace || "";
      const number = addr.number || addr.streetNumber || "";
      return street ? (number ? `${street}, ${number}` : street) : "";
    })(),
    createdAt: raw.createdAt || raw.created_at || undefined,
  };
}

// ─── ROUTERS ──────────────────────────────────────────────────────────────

const propertiesRouter = Router();
propertiesRouter.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 6;
    const sort = req.query.sort as string | undefined;
    const isRefresh = req.query.refresh === "true";

    const params: any = {
      page: page,
      size: limit,
    };

    if (sort === "popular" || sort === "views") {
      params["order[property.views]"] = "DESC";
    } else {
      params["order[property.createdAt]"] = "DESC";
    }

    if (req.query.bedrooms) {
      params["search[units.bedrooms][value]"] = req.query.bedrooms;
      params["search[units.bedrooms][type]"] = "EQUAL";
    }

    if (req.query.parkingSlots) {
      params["search[units.parkingSlots][value]"] = req.query.parkingSlots;
      if (Number(req.query.parkingSlots) >= 4) {
        params["search[units.parkingSlots][type]"] = "GREATER_THAN_EQUAL";
      } else {
        params["search[units.parkingSlots][type]"] = "EQUAL";
      }
    }

    const ignoredTerms = [
      "são paulo",
      "sao paulo",
      "sp",
      "são paulo - sp",
      "sao paulo - sp",
      "são paulo/sp",
      "sao paulo/sp",
    ];
    const rawNeighborhood = req.query.neighborhood ? String(req.query.neighborhood).trim() : "";
    const rawRegion = req.query.region ? String(req.query.region).trim() : "";

    let appliedRegionFilter = false;
    let appliedSpecificNeighborhood = false;

    if (rawNeighborhood && !ignoredTerms.includes(rawNeighborhood.toLowerCase())) {
      const regionFromText = resolveRegionKey(rawNeighborhood);
      if (regionFromText && REGION_NEIGHBORHOODS[regionFromText]) {
        params["search[neighborhood.name][value]"] = REGION_NEIGHBORHOODS[regionFromText].join(",");
        params["search[neighborhood.name][type]"] = "IN";
        appliedRegionFilter = true;
      } else {
        params["search[neighborhood.name][value]"] = rawNeighborhood;
        params["search[neighborhood.name][type]"] = "ILIKE";
        appliedSpecificNeighborhood = true;
      }
    }

    if (!appliedSpecificNeighborhood && !appliedRegionFilter && rawRegion) {
      const regionKey = resolveRegionKey(rawRegion);
      if (regionKey && REGION_NEIGHBORHOODS[regionKey]) {
        params["search[neighborhood.name][value]"] = REGION_NEIGHBORHOODS[regionKey].join(",");
        params["search[neighborhood.name][type]"] = "IN";
        appliedRegionFilter = true;
      }
    }

    const priceMin = req.query.minPrice || 0;
    const priceMax = req.query.maxPrice || req.query.price || 99999999;
    if (req.query.minPrice || req.query.maxPrice || req.query.price) {
      params["search[units.price][value]"] = `${priceMin},${priceMax}`;
      params["search[units.price][type]"] = "BETWEEN";
    }

    if (req.query.status) {
      const statusMap: Record<string, string> = {
        Pronto: "COMPLETE",
        "Pronto para Morar": "COMPLETE",
        "Em obras": "UNDER_CONSTRUCTION",
        "Breve lançamento": "NEW_DEVELOPMENT",
      };
      const statusCode = statusMap[String(req.query.status)];
      if (statusCode) {
        params["search[property.constructionStatus][value]"] = statusCode;
        params["search[property.constructionStatus][type]"] = "EQUAL";
      }
    }

    let data = await fetchAocubo("", params, isRefresh);

    // Smart Fallback: If searching by specific neighborhood yielded 0 items, retry by property name
    const searchTerm = (req.query.neighborhood || req.query.q || req.query.search) as string | undefined;
    if (!appliedRegionFilter && (!data.content || data.content.length === 0) && searchTerm) {
      const cleanTerm = String(searchTerm).trim();
      if (!ignoredTerms.includes(cleanTerm.toLowerCase())) {
        const fallbackParams = { ...params };
        delete fallbackParams["search[neighborhood.name][value]"];
        delete fallbackParams["search[neighborhood.name][type]"];
        fallbackParams["search[property.name][value]"] = cleanTerm;
        fallbackParams["search[property.name][type]"] = "ILIKE";
        const fallbackData = await fetchAocubo("", fallbackParams, isRefresh);
        if (fallbackData.content && fallbackData.content.length > 0) {
          data = fallbackData;
        }
      }
    }

    const rawItems = (data.content || data.items || data.data || []).filter(
      (item: any) => item && (item.id || item.slug)
    );
    const total = data.totalElements || data.total || rawItems.length || 0;
    const currentPage = data.page ?? data.currentPage ?? page;
    const totalPages = data.totalPages || Math.ceil(total / limit) || 1;

    const filterBedrooms = req.query.bedrooms ? Number(req.query.bedrooms) : undefined;
    const filterParkingSlots =
      req.query.parkingSlots !== undefined ? Number(req.query.parkingSlots) : undefined;

    // Normalize immediately using list payload to avoid N+1 bursts (429 Too Many Requests).
    // Only enrich up to 3 items when price AND area are missing in the list response.
    let enrichCount = 0;
    const properties: PropertyData[] = [];
    for (const raw of rawItems) {
      const normalized = normalizeProperty(raw, undefined, filterBedrooms, filterParkingSlots);
      if (normalized.price === 0 && normalized.area === 0 && enrichCount < 3) {
        enrichCount++;
        try {
          const fullData = await fetchAocubo(`/${raw.id}`, {}, isRefresh);
          properties.push(normalizeProperty(fullData, undefined, filterBedrooms, filterParkingSlots));
          continue;
        } catch {
          // Keep normalized item from list
        }
      }
      properties.push(normalized);
    }

    if (!isRefresh) {
      res.setHeader("Cache-Control", "public, s-maxage=120, stale-while-revalidate=600");
    }

    res.json({
      properties,
      total,
      page: currentPage,
      totalPages,
    });
  } catch (error: any) {
    console.error("Properties Error:", error);
    res.status(500).json({ error: error.message });
  }
});

propertiesRouter.get("/i/:id", async (req, res) => {
  try {
    const data = await fetchAocubo(`/${req.params.id}`);
    const name = data.name || data.title;
    const aggregatedMax = await getAggregatedMaxBedrooms(name);
    res.setHeader("Cache-Control", "public, s-maxage=120, stale-while-revalidate=600");
    res.json(normalizeProperty(data, aggregatedMax));
  } catch (error: any) {
    console.error("Property ID lookup error:", error);
    res.status(404).json({ error: "Imóvel não encontrado" });
  }
});

propertiesRouter.get("/s/:slug", async (req, res) => {
  try {
    const slug = req.params.slug;

    const searchData = await fetchAocubo("", {
      page: 1,
      size: 1,
      "search[property.slug][value]": slug,
      "search[property.slug][type]": "EQUAL",
    });

    const items = searchData.content || [];
    if (items.length === 0) {
      return res.status(404).json({ error: "Imóvel não encontrado" });
    }

    const basicProperty = items[0];

    try {
      const fullData = await fetchAocubo(`/${basicProperty.id}`);
      res.setHeader("Cache-Control", "public, s-maxage=120, stale-while-revalidate=600");
      return res.json(normalizeProperty(fullData));
    } catch {
      return res.json(normalizeProperty(basicProperty));
    }
  } catch (error: any) {
    console.error("Property slug lookup error:", error);
    res.status(404).json({ error: "Imóvel não encontrado" });
  }
});

propertiesRouter.get("/:slug", async (req, res) => {
  try {
    const data = await fetchAocubo(`/${req.params.slug}`);
    const name = data.name || data.title;
    const aggregatedMax = await getAggregatedMaxBedrooms(name);
    res.setHeader("Cache-Control", "public, s-maxage=120, stale-while-revalidate=600");
    res.json(normalizeProperty(data, aggregatedMax));
  } catch (error: any) {
    res.status(404).json({ error: "Imóvel não encontrado" });
  }
});

propertiesRouter.post("/batch", async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) return res.json({ properties: [] });

    const cleanIds = ids.filter((id) => id && String(id).trim().length > 0);
    if (cleanIds.length === 0) return res.json({ properties: [] });

    const properties = await Promise.all(
      cleanIds.map(async (id: string) => {
        try {
          const data = await fetchAocubo(`/${id}`);
          return normalizeProperty(data);
        } catch (err) {
          console.error(`Error fetching property ${id} in batch:`, err);
          return null;
        }
      })
    );

    res.json({ properties: properties.filter((p) => p !== null) });
  } catch (error: any) {
    console.error("Batch Error:", error);
    res.status(500).json({ error: error.message });
  }
});

const contactRouter = Router();
contactRouter.post("/", async (req, res) => {
  try {
    const { name, email, phone, message, favorites } = req.body;
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) return res.json({ success: true, message: "No API Key" });

    const resend = new Resend(apiKey);
    await resend.emails.send({
      from: "ADJ'S Imóveis <onboarding@resend.dev>",
      to: [process.env.CONTACT_EMAIL || "galdinojc.jc@gmail.com"],
      subject: `Novo Lead: ${name}`,
      html: `
        <div style="font-family: sans-serif; color: #333;">
          <h2>Novo Lead Recebido</h2>
          <p><strong>Nome:</strong> ${name}</p>
          <p><strong>Telefone:</strong> ${phone}</p>
          <p><strong>E-mail:</strong> ${email}</p>
          <p><strong>Favoritos:</strong> ${favorites?.length || 0} imóveis</p>
          <hr />
          <p><strong>Mensagem:</strong></p>
          <p>${message}</p>
        </div>
      `,
    });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ─── APP ──────────────────────────────────────────────────────────────────

const app = express();
app.use(express.json());
app.use((_req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "*");
  next();
});

app.use("/api/properties", propertiesRouter);
app.use("/api/contact", contactRouter);
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

export default app;
