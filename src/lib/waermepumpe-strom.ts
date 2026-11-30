/**
 * Wärmepumpen-Stromverbrauch und -Stromkosten pro Jahr (Richtwerte).
 *
 * Strom = Heizwärmebedarf ÷ JAZ + Warmwasser ÷ JAZ_WW. Die Kennwerte sind so
 * gewählt, dass ein 150-m²-Haus mit Luft-Wasser-Wärmepumpe die Tabelle auf
 * /ratgeber/waermepumpe-stromverbrauch trifft (Heizstrom ohne Warmwasser):
 * Neubau ≈ 2.600 kWh mit Fußbodenheizung bzw. ≈ 3.000 kWh mit Heizkörpern,
 * teilsaniert mit Heizkörpern ≈ 4.700 kWh (wie das #pro-tag-Modell: ≈ 4.600),
 * unsaniert mit Heizkörpern ≈ 9.300 kWh. Der Januar-Anteil stammt aus der
 * Modellrechnung im #pro-tag-Abschnitt (Hamburger Monatsmittel), siehe
 * DECISIONS.md vom 2026-11-27 und 2026-11-30.
 */

export type Zustand = "neubau" | "teilsaniert" | "unsaniert";
export type WpTyp = "luft" | "erde";
export type Heizflaeche = "fussboden" | "heizkoerper";

/** Heizwärmebedarf in kWh pro m² und Jahr. */
const HEIZWAERME: Record<Zustand, number> = {
  neubau: 65,
  teilsaniert: 100,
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

/**
 * Anteil des Heizstroms im Januar (Modell, Hamburger Klima). Luft-Wasser: die
 * Leistungszahl sinkt im Frost, daher mehr als der Wärmeanteil. Erdwärme: fast
 * konstante Leistungszahl, also etwa der Anteil der Heizgradtage (≈ 19 %).
 */
const JANUAR_ANTEIL_HEIZSTROM: Record<WpTyp, number> = { luft: 0.2, erde: 0.19 };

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
    // Sum of the shown parts, so the breakdown always adds up to the total.
    gesamt: auf100(heizstrom) + auf100(warmwasserstrom),
    gesamtVon: auf100(kwh * SPANNE_UNTEN),
    gesamtBis: auf100(kwh * SPANNE_OBEN),
    kostenJahr: auf10(euro(kwh)),
    kostenVon: auf10(euro(kwh * SPANNE_UNTEN)),
    kostenBis: auf10(euro(kwh * SPANNE_OBEN)),
    kostenMonat: auf10(euro(kwh) / 12),
    kostenJanuar: auf10(
      euro(heizstrom * JANUAR_ANTEIL_HEIZSTROM[e.typ] + warmwasserstrom / 12),
    ),
  };
}

const nf = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
export const formatKwh = (n: number) => `${nf.format(n)} kWh`;
export const formatEuro = (n: number) => `${nf.format(n)} €`;
export const formatJaz = (n: number) => nf.format(n);
