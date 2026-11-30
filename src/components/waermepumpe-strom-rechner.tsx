"use client";

import { useMemo, useState } from "react";
import { NumberField, Segmented, Toggle, clampNumber } from "@/components/calculator-ui";
import { RequestButton } from "@/components/request/request-button";
import { useCalculatorTracking } from "@/lib/use-usage-tracking";
import {
  FLAECHE_MAX,
  FLAECHE_MIN,
  PREIS_MAX,
  PREIS_MIN,
  berechneWaermepumpenStrom,
  formatEuro,
  formatJaz,
  formatKwh,
  type Heizflaeche,
  type WpTyp,
  type Zustand,
} from "@/lib/waermepumpe-strom";

/*
  Wärmepumpen-Stromkosten-Rechner. Die Rechenlogik und alle Kennwerte stehen in
  src/lib/waermepumpe-strom.ts; hier werden nur Eingaben gesammelt und das
  Ergebnis angezeigt.
*/

const ZUSTAND_NAME: Record<Zustand, string> = {
  neubau: "Neubau / gut saniert",
  teilsaniert: "teilsaniert",
  unsaniert: "unsaniert",
};
const TYP_NAME: Record<WpTyp, string> = { luft: "Luft-Wasser", erde: "Erdwärme" };
const HEIZFLAECHE_NAME: Record<Heizflaeche, string> = {
  fussboden: "Fußbodenheizung",
  heizkoerper: "Heizkörper",
};
const PERSONEN = ["1", "2", "3", "4", "5", "6"] as const;
type Personen = (typeof PERSONEN)[number];

export function WaermepumpeStromRechner() {
  const [flaecheRaw, setFlaecheRaw] = useState("150");
  const [zustand, setZustand] = useState<Zustand>("teilsaniert");
  const [typ, setTyp] = useState<WpTyp>("luft");
  const [heizflaeche, setHeizflaeche] = useState<Heizflaeche>("heizkoerper");
  const [personen, setPersonen] = useState<Personen>("4");
  const [warmwasser, setWarmwasser] = useState(true);
  const [preisRaw, setPreisRaw] = useState("30");

  const flaeche = clampNumber(flaecheRaw, FLAECHE_MIN, FLAECHE_MAX);
  const preis = clampNumber(preisRaw, PREIS_MIN, PREIS_MAX);

  const calc = useMemo(
    () =>
      berechneWaermepumpenStrom({
        flaeche,
        zustand,
        typ,
        heizflaeche,
        personen: Number(personen),
        warmwasser,
        preis,
      }),
    [flaeche, zustand, typ, heizflaeche, personen, warmwasser, preis],
  );

  const request = useMemo(() => {
    const parts = [
      `${flaeche} m² · ${ZUSTAND_NAME[zustand]}`,
      `${TYP_NAME[typ]} · ${HEIZFLAECHE_NAME[heizflaeche]}`,
      warmwasser ? `Warmwasser für ${personen} Pers.` : "ohne Warmwasser",
      `${preis} ct/kWh`,
    ];
    return {
      service: "Wärmepumpe",
      source: "waermepumpe-strom-rechner",
      summary: parts.join(" · "),
      estimate: `${formatKwh(calc.gesamt)} · ${formatEuro(calc.kostenJahr)}/Jahr`,
      details: {
        flaeche,
        zustand,
        typ,
        heizflaeche,
        warmwasser,
        personen: warmwasser ? Number(personen) : null,
        preis,
      },
    };
  }, [flaeche, zustand, typ, heizflaeche, personen, warmwasser, preis, calc.gesamt, calc.kostenJahr]);

  const trackRef = useCalculatorTracking(request);

  return (
    <div ref={trackRef} className="mt-6 grid gap-px overflow-hidden border border-line-strong bg-line lg:grid-cols-[1.3fr_1fr]">
      {/* Inputs */}
      <div className="space-y-6 bg-paper p-6 sm:p-8">
        <NumberField
          label="Beheizte Wohnfläche"
          value={flaecheRaw}
          onChange={setFlaecheRaw}
          min={FLAECHE_MIN}
          max={FLAECHE_MAX}
          step={5}
          unit="m²"
        />
        <Segmented<Zustand>
          label="Gebäudezustand"
          value={zustand}
          onChange={setZustand}
          options={[
            { value: "neubau", label: "Neubau / gut saniert" },
            { value: "teilsaniert", label: "Teilsaniert" },
            { value: "unsaniert", label: "Unsaniert" },
          ]}
        />
        <Segmented<WpTyp>
          label="Wärmepumpe"
          value={typ}
          onChange={setTyp}
          options={[
            { value: "luft", label: "Luft-Wasser" },
            { value: "erde", label: "Erdwärme (Sole)" },
          ]}
        />
        <Segmented<Heizflaeche>
          label="Heizflächen"
          value={heizflaeche}
          onChange={setHeizflaeche}
          options={[
            { value: "heizkoerper", label: "Heizkörper" },
            { value: "fussboden", label: "Fußbodenheizung" },
          ]}
        />
        <fieldset>
          <legend className="label text-ink-soft">Warmwasser</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            <Toggle
              label="Warmwasser über die Wärmepumpe"
              checked={warmwasser}
              onChange={setWarmwasser}
            />
          </div>
        </fieldset>
        {warmwasser && (
          <Segmented<Personen>
            label="Personen im Haushalt"
            value={personen}
            onChange={setPersonen}
            options={PERSONEN.map((p) => ({ value: p, label: p === "6" ? "6+" : p }))}
          />
        )}
        <NumberField
          label="Strompreis"
          value={preisRaw}
          onChange={setPreisRaw}
          min={PREIS_MIN}
          max={PREIS_MAX}
          step={1}
          unit="ct/kWh"
          hint="in Cent, z. B. 30 · Wärmepumpentarif oft 10–30 % günstiger"
        />
      </div>

      {/* Result */}
      <div className="flex flex-col bg-ink p-6 text-paper sm:p-8">
        <p className="label text-accent">Stromkosten pro Jahr</p>
        <div role="status" aria-live="polite">
          <p className="mt-3 font-display text-3xl font-extrabold leading-none sm:text-4xl">
            {formatEuro(calc.kostenVon)}
            <span className="text-paper/50"> – </span>
            {formatEuro(calc.kostenBis)}
          </p>
          <p className="mt-2 text-xs text-paper/50">
            Richtwert: {formatKwh(calc.gesamt)} Strom ({formatKwh(calc.gesamtVon)} –{" "}
            {formatKwh(calc.gesamtBis)}) · {formatEuro(calc.kostenJahr)} pro Jahr
          </p>
        </div>

        <dl className="mt-6 space-y-2 border-t border-white/10 pt-5 text-sm">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-paper/60">Heizen (JAZ {formatJaz(calc.jaz)})</dt>
            <dd className="font-medium tabular-nums">{formatKwh(calc.heizstrom)}</dd>
          </div>
          {warmwasser && (
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-paper/60">Warmwasser</dt>
              <dd className="font-medium tabular-nums">{formatKwh(calc.warmwasserstrom)}</dd>
            </div>
          )}
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-paper/60">Ø pro Monat</dt>
            <dd className="font-medium tabular-nums">{formatEuro(calc.kostenMonat)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-paper/60">Im Januar</dt>
            <dd className="font-medium tabular-nums">{formatEuro(calc.kostenJanuar)}</dd>
          </div>
        </dl>

        <RequestButton
          context={request}
          className="group mt-7 inline-flex items-center justify-center gap-3 bg-accent px-6 py-3.5 font-display text-sm font-bold uppercase tracking-wide text-paper transition-colors hover:bg-paper hover:text-ink"
        >
          Verbrauch vom Fachbetrieb prüfen lassen
          <span className="transition-transform group-hover:translate-x-1">→</span>
        </RequestButton>
        <p className="mt-3 text-xs leading-relaxed text-paper/40">
          Unverbindlicher Richtwert (Stand: November 2026). Der tatsächliche
          Verbrauch hängt von Heizlast, Vorlauftemperatur, Einstellungen und
          Wetter ab. Läuft der elektrische Heizstab oft mit, liegt er höher.
        </p>
      </div>
    </div>
  );
}
