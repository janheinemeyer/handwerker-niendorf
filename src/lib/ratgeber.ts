/** Topical cluster — drives same-cluster-first ordering of the cross-links. */
export type Cluster =
  | "carport"
  | "aussen"
  | "innen"
  | "energie"
  | "smarthome";

/**
 * Public German label per cluster, and the order categories are listed in.
 * Single source for every surface that groups the catalog (currently the
 * footer) — so a new cluster is named in exactly one place.
 */
export const CLUSTER_LABELS: Record<Cluster, string> = {
  carport: "Carport",
  aussen: "Terrasse & Außenanlagen",
  energie: "Energie & Heizung",
  innen: "Innenausbau",
  smarthome: "Smart Home",
};

const CLUSTER_ORDER: Cluster[] = [
  "carport",
  "aussen",
  "energie",
  "innen",
  "smarthome",
];

export type RatgeberPage = {
  href: string;
  title: string;
  blurb: string;
  /** Short topic name — feeds the Organization `knowsAbout` schema. */
  topic: string;
  /** Topical cluster — `RelatedRatgeber` surfaces same-cluster siblings first. */
  cluster: Cluster;
  /**
   * Last meaningful content change (ISO `YYYY-MM-DD`). Feeds the sitemap's
   * `lastModified` and the page's Article `dateModified`, so it reflects a real
   * date instead of the build timestamp. Bump it (and the page's visible
   * "Aktualisiert" month) when you substantively update a page.
   */
  updated: string;
};

/**
 * Central catalog of Ratgeber cost pages — the single source of truth for
 * cross-linking AND the Organization `knowsAbout` schema. `RatgeberArticle`
 * auto-renders an "Auch interessant" block from this on every page listed here,
 * and `organizationSchema()` derives the company's areas of expertise from the
 * `topic`s — so both update automatically when a page is added here.
 *
 * The `cluster` groups topically related pages: `RelatedRatgeber` lists
 * same-cluster siblings first (so e.g. the Carport pages link tightly to each
 * other), then the rest of the catalog.
 *
 * To add a new Ratgeber page: add it here so siblings link to it, it links back,
 * and its topic appears in the Organization schema. A page not listed renders no
 * cross-links. Set `updated` to the current date for the sitemap.
 */
export const RATGEBER_PAGES: RatgeberPage[] = [
  {
    href: "/ratgeber/carport-bauen-lassen-kosten",
    title: "Carport bauen lassen: Kosten",
    blurb: "Preise nach Größe, Material & Aufbau – inkl. Kostenrechner.",
    topic: "Carport-Bau",
    cluster: "carport",
    updated: "2026-10-11",
  },
  {
    href: "/ratgeber/terrassenueberdachung-kosten",
    title: "Terrassenüberdachung: Kosten",
    blurb: "Was eine Überdachung kostet – Material, Größe und Montage.",
    topic: "Terrassenüberdachung",
    cluster: "aussen",
    updated: "2026-11-27",
  },
  {
    href: "/ratgeber/terrassenueberdachung-gastronomie",
    title: "Terrassenüberdachung Gastronomie",
    blurb: "Außengastronomie überdachen: Netto-Kosten, Markise & Pergola, Antrag in Hamburg & Amortisationsrechner.",
    topic: "Terrassenüberdachung für die Gastronomie",
    cluster: "aussen",
    updated: "2026-09-25",
  },
  {
    href: "/ratgeber/wallbox-installieren-kosten",
    title: "Wallbox installieren: Kosten",
    blurb: "Installationskosten, Förderung und Technik im Überblick.",
    topic: "Wallbox-Installation",
    cluster: "energie",
    updated: "2026-06-12",
  },
  {
    href: "/ratgeber/photovoltaik-kosten",
    title: "Photovoltaik: Kosten",
    blurb: "PV-Anlage mit & ohne Speicher – Preise pro kWp, Steuer, Einspeisevergütung & wann sich Solar lohnt.",
    topic: "Photovoltaik",
    cluster: "energie",
    updated: "2026-06-19",
  },
  {
    href: "/ratgeber/stromspeicher-kosten",
    title: "Stromspeicher: Kosten & Größe",
    blurb: "Preise pro kWh, die richtige Speichergröße, Lebensdauer & ob sich ein PV-Speicher lohnt.",
    topic: "Stromspeicher",
    cluster: "energie",
    updated: "2026-06-19",
  },
  {
    href: "/ratgeber/balkonkraftwerk",
    title: "Balkonkraftwerk 2026",
    blurb: "Kosten, Anmeldung (kostenlos, nur MaStR), 800-Watt-Regel, Mieterrecht & was es im Jahr bringt.",
    topic: "Balkonkraftwerk",
    cluster: "energie",
    updated: "2026-11-27",
  },
  {
    href: "/ratgeber/einspeiseverguetung-2026",
    title: "Einspeisevergütung 2026",
    blurb: "Aktuelle PV-Sätze (ct/kWh), Teil- vs. Volleinspeisung, 20-Jahre-Garantie & die Negativpreis-Regel.",
    topic: "Einspeisevergütung",
    cluster: "energie",
    updated: "2026-06-19",
  },
  {
    href: "/ratgeber/photovoltaik-foerderung",
    title: "Photovoltaik: Förderung & Steuer",
    blurb: "0 % MwSt, Steuerfreiheit bis 30 kWp, KfW 270 & regionale Programme – und warum es keinen Bundes-Zuschuss gibt.",
    topic: "Photovoltaik-Förderung",
    cluster: "energie",
    updated: "2026-06-19",
  },
  {
    href: "/ratgeber/photovoltaik-waermepumpe",
    title: "Photovoltaik & Wärmepumpe",
    blurb: "Lohnt sich die Kombi? Deckungsgrad, Komplettpaket-Kosten, Dimensionierung & der ehrliche Winter-Check.",
    topic: "Photovoltaik & Wärmepumpe",
    cluster: "energie",
    updated: "2026-06-19",
  },
  {
    href: "/ratgeber/klimaanlage-einbauen-kosten",
    title: "Klimaanlage einbauen: Kosten",
    blurb: "Split & Multisplit – Preise mit Montage, Genehmigung, Strom & Wartung.",
    topic: "Klimaanlage",
    cluster: "energie",
    updated: "2026-06-18",
  },
  {
    href: "/ratgeber/klimaanlage-als-heizung",
    title: "Klimaanlage als Heizung & Wärmepumpe",
    blurb: "Heizen mit der Split-Klimaanlage – Effizienz, Kosten, Förderung 2026 & wann es sich lohnt.",
    topic: "Klimaanlage als Heizung",
    cluster: "energie",
    updated: "2026-09-28",
  },
  {
    href: "/ratgeber/waermepumpe-kosten",
    title: "Wärmepumpe: Kosten & Förderung",
    blurb: "Luft-Wasser, Erdwärme & Co. – Preise mit Einbau, KfW-Förderung 2026 & ehrlicher Altbau-Check.",
    topic: "Wärmepumpe",
    cluster: "energie",
    updated: "2026-11-27",
  },
  {
    href: "/ratgeber/waermepumpe-altbau",
    title: "Wärmepumpe im Altbau",
    blurb: "Funktioniert das? Voraussetzungen, Heizkörper ohne Fußbodenheizung, Hochtemperatur & ehrlicher Check.",
    topic: "Wärmepumpe im Altbau",
    cluster: "energie",
    updated: "2026-09-28",
  },
  {
    href: "/ratgeber/waermepumpe-stromverbrauch",
    title: "Wärmepumpe: Stromverbrauch",
    blurb: "Wie viel Strom braucht sie – pro Jahr, Monat und Wintertag? Mit Stromkosten-Rechner & Spartipps (Tarif/PV).",
    topic: "Wärmepumpen-Stromverbrauch",
    cluster: "energie",
    updated: "2026-11-30",
  },
  {
    href: "/ratgeber/warmwasser-waermepumpe",
    title: "Warmwasser-Wärmepumpe",
    blurb: "Effizientes Warmwasser aus der Kellerluft – Funktion, Kosten, Stromverbrauch & wann sie sich lohnt.",
    topic: "Warmwasser-Wärmepumpe",
    cluster: "energie",
    updated: "2026-06-18",
  },
  {
    href: "/ratgeber/waermepumpe-foerderung",
    title: "Wärmepumpe: Förderung 2026/2027",
    blurb: "Bis zu 70 % (bei niedrigem Einkommen und Heizungstausch 80 %) über die KfW 458 – Antrag bis 31.01.2027 sichert 16 % Klimabonus, Antrag Schritt für Schritt.",
    topic: "Wärmepumpen-Förderung",
    cluster: "energie",
    updated: "2026-11-27",
  },
  {
    href: "/ratgeber/bad-renovieren-kosten",
    title: "Bad renovieren: Kosten",
    blurb: "Kosten nach Größe, Umfang & Ausstattung – auch ohne Fliesen abschlagen, inkl. Rechner & Förderung.",
    topic: "Badsanierung",
    cluster: "innen",
    updated: "2026-11-27",
  },
  {
    href: "/ratgeber/fliesen-legen-kosten",
    title: "Fliesen legen lassen: Kosten",
    blurb: "Preise pro m² für Boden, Wand & Bad – mit Abdichtung, Stundenlohn, Beispielrechnung & Spartipps.",
    topic: "Fliesenarbeiten",
    cluster: "innen",
    updated: "2026-09-25",
  },
  {
    href: "/ratgeber/wohnung-streichen-kosten",
    title: "Wohnung streichen lassen: Kosten",
    blurb: "Maler-Preise pro m², nach Größe & pro Zimmer – Streichen beim Auszug, Vorarbeiten & Rechner.",
    topic: "Malerarbeiten",
    cluster: "innen",
    updated: "2026-09-25",
  },
  {
    href: "/ratgeber/wintergarten-kosten",
    title: "Wintergarten: Kosten",
    blurb: "Kalt- oder Warmwintergarten – Preise pro m², Genehmigung & Rechner.",
    topic: "Wintergarten",
    cluster: "aussen",
    updated: "2026-10-08",
  },
  {
    href: "/ratgeber/einfahrt-pflastern-kosten",
    title: "Einfahrt pflastern: Kosten",
    blurb: "Preise pro m², die versteckten Unterbau-Kosten & Rechner.",
    topic: "Pflasterarbeiten",
    cluster: "aussen",
    updated: "2026-06-13",
  },
  {
    href: "/ratgeber/carport-baugenehmigung-hamburg",
    title: "Carport-Baugenehmigung Hamburg",
    blurb: "Wann ist ein Carport genehmigungsfrei? § 61 HBauO, Grenzabstände & Ablauf.",
    topic: "Baugenehmigung Carport",
    cluster: "carport",
    updated: "2026-10-11",
  },
  {
    href: "/ratgeber/carport-bebauungsplan",
    title: "Carport & Bebauungsplan",
    blurb: "Baugrenze, Baufenster, GRZ & Vorgarten – was der B-Plan beim Carport vorgibt.",
    topic: "Carport im Bebauungsplan",
    cluster: "carport",
    updated: "2026-06-15",
  },
  {
    href: "/ratgeber/carport-material-vergleich",
    title: "Carport-Material: Holz, Stahl, Alu",
    blurb: "Holz, Aluminium, Stahl & WPC im Vergleich – Preis, Wartung, Haltbarkeit.",
    topic: "Carport-Material",
    cluster: "carport",
    updated: "2026-06-15",
  },
  {
    href: "/ratgeber/solarcarport-kosten",
    title: "Solarcarport: Kosten & Förderung",
    blurb: "Carport mit Photovoltaik – Kosten, Förderung 2026 & das Duo mit der Wallbox.",
    topic: "Solarcarport",
    cluster: "carport",
    updated: "2026-06-15",
  },
  {
    href: "/ratgeber/doppelcarport-kosten",
    title: "Doppelcarport: Kosten & Maße",
    blurb: "Carport für zwei Autos – Preise nach Material, empfohlene Maße & Kostenfaktoren.",
    topic: "Doppelcarport",
    cluster: "carport",
    updated: "2026-11-27",
  },
  {
    href: "/ratgeber/carport-masse",
    title: "Carport-Maße & Größe",
    blurb: "Breite, Länge und Höhe für 1, 2 & 3 Autos – mit Maße-Rechner und Hamburger Grenzen.",
    topic: "Carport-Maße",
    cluster: "carport",
    updated: "2026-11-27",
  },
  {
    href: "/ratgeber/carport-oder-garage",
    title: "Carport oder Garage?",
    blurb: "Kosten, Vor- & Nachteile und Genehmigung im direkten Vergleich.",
    topic: "Carport oder Garage",
    cluster: "carport",
    updated: "2026-11-27",
  },
  {
    href: "/ratgeber/knx-smart-home-kosten",
    title: "KNX Smart Home: Kosten",
    blurb: "Was KNX im Einfamilienhaus kostet – mit Rechner, Kosten pro Datenpunkt, Neubau vs. Nachrüsten.",
    topic: "KNX Smart Home",
    cluster: "smarthome",
    updated: "2026-11-27",
  },
  {
    href: "/ratgeber/knx-oder-loxone",
    title: "KNX oder Loxone?",
    blurb: "Offener Standard vs. Komplettsystem – Vor- & Nachteile im Vergleich.",
    topic: "KNX oder Loxone",
    cluster: "smarthome",
    updated: "2026-06-16",
  },
];

/**
 * The catalog grouped into its clusters, in `CLUSTER_ORDER`. Page order inside
 * a group follows the catalog. Empty clusters are dropped, so a cluster whose
 * pages are all gone disappears instead of rendering an empty heading.
 */
export function ratgeberByCluster(): {
  cluster: Cluster;
  label: string;
  pages: RatgeberPage[];
}[] {
  return CLUSTER_ORDER.map((cluster) => ({
    cluster,
    label: CLUSTER_LABELS[cluster],
    pages: RATGEBER_PAGES.filter((p) => p.cluster === cluster),
  })).filter((g) => g.pages.length > 0);
}
