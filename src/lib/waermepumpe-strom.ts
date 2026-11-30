/**
 * Wärmepumpen-Stromverbrauch und -Stromkosten pro Jahr (Richtwerte).
 *
 * Strom = Heizwärmebedarf ÷ JAZ + Warmwasser ÷ JAZ_WW. Die Kennwerte sind so
 * gewählt, dass ein 150-m²-Haus genau die Tabelle auf
 * /ratgeber/waermepumpe-stromverbrauch trifft: Neubau ≈ 2.800 kWh, teilsaniert
 * ≈ 5.600 kWh, unsaniert ≈ 9.300 kWh (Luft-Wasser, jeweils ohne Warmwasser).
 * Der Januar-Anteil (18 %) stammt aus der Modellrechnung im #pro-tag-Abschnitt
 * (Hamburger Monatsmittel, Leistungszahl je Außentemperatur), siehe
 * DECISIONS.md vom 2026-11-27.
 */

export type Zustand = "neubau" | "teilsaniert" | "unsaniert";
export type WpTyp = "luft" | "erde";
export type Heizflaeche = "fussboden" | "heizkoerper";

/** Heizwärmebedarf in kWh pro m² und Jahr. */
const HEIZWAERME: Record<Zustand, number> = {
  neubau: 70,
  teilsaniert: 120,
  unsaniert: 180,
};

/** Jahresarbeitszahl fürs Heizen nach Wärmequelle und Heizflächen. */
const JAZ: Record<WpTyp, Record<Heizflaeche, number>> = {
  luft: { fussboden: 3.8, heizkoerper: 3.2 },
  erde: { fussboden: 4.4, heizkoerper: 3.8 },
};
/** Unsaniert braucht höhere Vorlauftemperaturen: JAZ sinkt. */
const UNSANIERT_JAZ_ABZUG = 0.3;

/** Warmwasser: Wärme pro Person und Jahr, JAZ für 50–55 °C Speichertemperatur. */
const WARMWASSER_WAERME_PRO_PERSON = 700;
const JAZ_WARMWASSER = 2.8;

/** Anteil des Heizstroms im Januar (Modell, Hamburger Klima). */
const JANUAR_ANTEIL_HEIZSTROM = 0.18;

/** Spanne um den Richtwert: Nutzerverhalten, Anlage, Wetter. */
const SPANNE_UNTEN = 0.85;
const SPANNE_OBEN = 1.15;

export const FLAECHE_MIN = 40;
export const FLAECHE_MAX = 400;
export const PREIS_MIN = 15;
export const PREIS_MAX = 60;

export type StromEingabe = {
  flaeche: number;
  zustand: Zustand;
  typ: WpTyp;
  heizflaeche: Heizflaeche;
  personen: number;
  warmwasser: boolean;
  /** Strompreis in ct/kWh. */
  preis: number;
};

export type StromErgebnis = {
  jaz: number;
  heizstrom: number;
  warmwasserstrom: number;
  /** kWh pro Jahr, auf 100 gerundet. */
  gesamt: number;
  gesamtVon: number;
  gesamtBis: number;
  /** € pro Jahr / Monat, auf 10 gerundet. */
  kostenJahr: number;
  kostenVon: number;
  kostenBis: number;
  kostenMonat: number;
  kostenJanuar: number;
};

const auf100 = (n: number) => Math.round(n / 100) * 100;
const auf10 = (n: number) => Math.round(n / 10) * 10;

export function berechneWaermepumpenStrom(e: StromEingabe): StromErgebnis {
  const jaz =
    JAZ[e.typ][e.heizflaeche] - (e.zustand === "unsaniert" ? UNSANIERT_JAZ_ABZUG : 0);

  const heizstrom = (e.flaeche * HEIZWAERME[e.zustand]) / jaz;
  const warmwasserstrom = e.warmwasser
    ? (e.personen * WARMWASSER_WAERME_PRO_PERSON) / JAZ_WARMWASSER
    : 0;
  const kwh = heizstrom + warmwasserstrom;
  const euro = (k: number) => (k * e.preis) / 100;

  return {
    jaz,
    heizstrom: auf100(heizstrom),
    warmwasserstrom: auf100(warmwasserstrom),
    gesamt: auf100(kwh),
    gesamtVon: auf100(kwh * SPANNE_UNTEN),
    gesamtBis: auf100(kwh * SPANNE_OBEN),
    kostenJahr: auf10(euro(kwh)),
    kostenVon: auf10(euro(kwh * SPANNE_UNTEN)),
    kostenBis: auf10(euro(kwh * SPANNE_OBEN)),
    kostenMonat: auf10(euro(kwh) / 12),
    kostenJanuar: auf10(euro(heizstrom * JANUAR_ANTEIL_HEIZSTROM + warmwasserstrom / 12)),
  };
}

const nf = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
export const formatKwh = (n: number) => `${nf.format(n)} kWh`;
export const formatEuro = (n: number) => `${nf.format(n)} €`;
export const formatJaz = (n: number) => nf.format(n);
