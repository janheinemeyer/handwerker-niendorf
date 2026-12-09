"use client";

import { useMemo, useState } from "react";
import { RequestButton } from "@/components/request/request-button";
import { useCalculatorTracking } from "@/lib/use-usage-tracking";
import {
  Segmented,
  Toggle,
  NumberField,
  clampNumber,
  round10,
  round100,
  eur,
  eur10,
} from "@/components/calculator-ui";

/*
  Fliesenleger-Kostenrechner — parametric estimate per m² verlegter Fläche.
  Rates are the midpoints of the page's own CostTable (Stand Juni 2026):
  Boden 30–55, Wand 40–65, Bad inkl. Abdichtung 60–90 €/m² Arbeit; Großformat
  (55–120 €/m²) modelled as +30 €/m² on top of the area rate; alte Fliesen
  entfernen 15–35, Untergrund 10–25, Material 10–60 €/m².
  Checked against the page's 30-m² bath example (Hamburg, ohne Abriss
  ~3.100–6.300 €) and the FAQ's 10 m² Boden (~400–1.150 €). The Ballungsraum
  surcharge (+20–30 %, here 25 %) applies to labour only. Output is a rounded
  range, not a quote.
*/

type Bereich = "boden" | "wand" | "bad";
type Format = "standard" | "gross";

const BEREICH_NAME: Record<Bereich, string> = {
  boden: "Boden",
  wand: "Wand",
  bad: "Bad inkl. Abdichtung",
};

// € per m² (Stand Juni 2026).
const VERLEGUNG: Record<Bereich, number> = { boden: 42, wand: 52, bad: 75 };
const GROSSFORMAT = 30;
const MATERIAL = 35;
const ENTFERNEN = 25;
const UNTERGRUND = 17;
const REGION_SURCHARGE = 0.25;

const M2_MIN = 5;
const M2_MAX = 200;
/** Below this, Anfahrt/Einrichten weigh heavily; some Betriebe bill by the hour. */
const SMALL_AREA = 10;

const m2Format = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });

export function FliesenLegenCalculator() {
  const [flaeche, setFlaeche] = useState("10");
  const [bereich, setBereich] = useState<Bereich>("boden");
  const [format, setFormat] = useState<Format>("standard");
  const [material, setMaterial] = useState(true);
  const [entfernen, setEntfernen] = useState(false);
  const [untergrund, setUntergrund] = useState(false);
  const [region, setRegion] = useState(true);

  const m2 = clampNumber(flaeche, M2_MIN, M2_MAX);

  const calc = useMemo(() => {
    const verlegung = (VERLEGUNG[bereich] + (format === "gross" ? GROSSFORMAT : 0)) * m2;
    const abriss = entfernen ? ENTFERNEN * m2 : 0;
    const vorbereitung = untergrund ? UNTERGRUND * m2 : 0;
    const fliesen = material ? MATERIAL * m2 : 0;
    // Ballungsraum-Aufschlag nur auf die Arbeit – Material wird regional nicht teurer.
    const regionDelta = region ? (verlegung + abriss + vorbereitung) * REGION_SURCHARGE : 0;

    const rawRows: { label: string; value: number }[] = [
      { label: "Verlegung", value: verlegung },
      ...(abriss ? [{ label: "Alte Fliesen entfernen", value: abriss }] : []),
      ...(vorbereitung ? [{ label: "Untergrund vorbereiten", value: vorbereitung }] : []),
      ...(fliesen ? [{ label: "Material (Fliesen, Kleber, Fugen)", value: fliesen }] : []),
      ...(regionDelta ? [{ label: "Aufschlag Ballungsraum", value: regionDelta }] : []),
    ];

    // Line items are small at a few m², so they round to 10 € (not 100 €); the
    // Richtwert is their sum, so the breakdown always adds up to it.
    const rows = rawRows.map((r) => ({ label: r.label, value: round10(r.value) }));
    const total = rows.reduce((sum, r) => sum + r.value, 0);

    return { total, low: round100(total * 0.85), high: round100(total * 1.2), rows };
  }, [m2, bereich, format, material, entfernen, untergrund, region]);

  const request = useMemo(() => {
    const parts = [
      `${m2Format.format(m2)} m² ${BEREICH_NAME[bereich]}`,
      format === "gross" ? "Großformat" : "Standardformat",
      material ? "inkl. Material" : "reine Arbeit",
    ];
    const extras = [entfernen && "alte Fliesen entfernen", untergrund && "Untergrund vorbereiten"].filter(
      Boolean,
    ) as string[];
    if (extras.length) parts.push(extras.join(", "));
    if (region) parts.push("Ballungsraum");
    return {
      service: "Fliesen & Bad",
      source: "fliesen-legen-calculator",
      summary: parts.join(" · "),
      estimate: `${eur(calc.low)} – ${eur(calc.high)}`,
      details: { m2, bereich, format, material, entfernen, untergrund, region },
    };
  }, [m2, bereich, format, material, entfernen, untergrund, region, calc.low, calc.high]);

  const trackRef = useCalculatorTracking(request);

  return (
    <div ref={trackRef} className="mt-6 grid gap-px overflow-hidden border border-line-strong bg-line lg:grid-cols-[1.3fr_1fr]">
      {/* Inputs */}
      <div className="space-y-6 bg-paper p-6 sm:p-8">
        <NumberField
          label="Zu fliesende Fläche"
          value={flaeche}
          onChange={setFlaeche}
          min={M2_MIN}
          max={M2_MAX}
          step={1}
          unit="m²"
          hint="5–200 m², Boden + Wand zusammen"
        />
        <Segmented<Bereich>
          label="Wo wird gefliest?"
          value={bereich}
          onChange={setBereich}
          options={[
            { value: "boden", label: "Boden" },
            { value: "wand", label: "Wand" },
            { value: "bad", label: "Bad / Dusche (mit Abdichtung)" },
          ]}
        />
        <Segmented<Format>
          label="Fliesenformat"
          value={format}
          onChange={setFormat}
          options={[
            { value: "standard", label: "Standard (unter 60 × 60)" },
            { value: "gross", label: "Großformat (ab 60 × 60)" },
          ]}
        />

        <fieldset>
          <legend className="label text-ink-soft">Material & Vorarbeiten</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            <Toggle
              label="Inkl. Material"
              hint="Fliesen, Kleber, Fugen"
              checked={material}
              onChange={setMaterial}
            />
            <Toggle label="Alte Fliesen entfernen" checked={entfernen} onChange={setEntfernen} />
            <Toggle
              label="Untergrund vorbereiten"
              checked={untergrund}
              onChange={setUntergrund}
            />
            <Toggle
              label="Ballungsraum"
              hint="z. B. Hamburg"
              checked={region}
              onChange={setRegion}
            />
          </div>
        </fieldset>
      </div>

      {/* Result */}
      <div className="flex flex-col bg-ink p-6 text-paper sm:p-8">
        <p className="label text-accent">Geschätzte Kosten</p>
        <div role="status" aria-live="polite">
          <p className="mt-3 font-display text-3xl font-extrabold leading-none sm:text-4xl">
            {eur(calc.low)}
            <span className="text-paper/50"> – </span>
            {eur(calc.high)}
          </p>
          <p className="mt-2 text-xs text-paper/50">
            Richtwert: {eur10(calc.total)} · {material ? "inkl. Material" : "reine Arbeit"} · ca.{" "}
            {Math.round(calc.total / m2)} €/m²
          </p>
          {m2 < SMALL_AREA && (
            <p className="mt-2 text-xs text-paper/70">
              Kleine Fläche: Anfahrt und Einrichten fallen unabhängig von der
              Fläche an, manche Betriebe rechnen nach Stunden oder mit einer
              Mindestpauschale – kalkulieren Sie eher mit dem oberen Wert.
            </p>
          )}
        </div>

        <dl className="mt-6 space-y-2 border-t border-white/10 pt-5 text-sm">
          {calc.rows.map((r) => (
            <div key={r.label} className="flex items-baseline justify-between gap-4">
              <dt className="text-paper/60">{r.label}</dt>
              <dd className="font-medium tabular-nums">{eur10(r.value)}</dd>
            </div>
          ))}
        </dl>

        <RequestButton
          context={request}
          className="group mt-7 inline-flex items-center justify-center gap-3 bg-accent px-6 py-3.5 font-display text-sm font-bold uppercase tracking-wide text-paper transition-colors hover:bg-paper hover:text-ink"
        >
          Fliesenleger-Angebote anfragen
          <span className="transition-transform group-hover:translate-x-1">→</span>
        </RequestButton>
        <p className="mt-3 text-xs leading-relaxed text-paper/40">
          Unverbindliche Schätzung (Stand: Juni 2026), kein Angebot. Reale Preise
          hängen von Untergrund, Zuschnitten, Verlegemuster und Region ab.
        </p>
      </div>
    </div>
  );
}
