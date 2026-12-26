"use client";

import { useState } from "react";
import type { CountItem } from "@/lib/api";

/** Rounds the axis maximum up to 1, 2, 2.5 or 5 times a power of ten. */
function niceMax(value: number): number {
  if (value <= 4) return 4;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find((s) => s * power >= value) ?? 10;
  return step * power;
}

/** Single-series column chart for values over years, with tooltip and table view. */
export function ColumnChart({ title, unit, data }: { title: string; unit: string; data: CountItem[] }) {
  const [active, setActive] = useState<number | null>(null);
  const max = niceMax(Math.max(0, ...data.map((d) => d.count)));
  const peak = data.reduce((best, d, i) => (d.count > data[best].count ? i : best), 0);

  return (
    <section className="card">
      <h2>{title}</h2>
      {data.length === 0 ? (
        <p className="muted">No data in the imported page.</p>
      ) : (
        <>
          <div className="chart">
            <div className="y-axis" aria-hidden="true">
              <span>{max}</span>
              <span>{max / 2}</span>
              <span>0</span>
            </div>
            <div className="plot">
              {data.map((d, i) => (
                <div
                  key={d.label}
                  className="column"
                  tabIndex={0}
                  aria-label={`${d.label}: ${d.count} ${unit}`}
                  onMouseEnter={() => setActive(i)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                >
                  <div className="bar" style={{ height: `${(d.count / max) * 100}%` }}>
                    {active === i ? (
                      <span className="tooltip">
                        <strong>{d.count}</strong> {unit} in {d.label}
                      </span>
                    ) : (
                      i === peak && d.count > 0 && <span className="value">{d.count}</span>
                    )}
                  </div>
                  <span className="x-label">{data.length > 12 ? `’${d.label.slice(2)}` : d.label}</span>
                </div>
              ))}
            </div>
          </div>
          <details>
            <summary>Show as table</summary>
            <table>
              <thead>
                <tr>
                  <th>Year</th>
                  <th className="num">{unit}</th>
                </tr>
              </thead>
              <tbody>
                {data.map((d) => (
                  <tr key={d.label}>
                    <td>{d.label}</td>
                    <td className="num">{d.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </section>
  );
}

/** Ranked list with horizontal bars; every value is printed, so no tooltip is needed. */
export function RankedBars({ title, data }: { title: string; data: CountItem[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <section className="card">
      <h2>{title}</h2>
      {data.length === 0 && <p className="muted">No data.</p>}
      <ul className="ranked">
        {data.map((d) => (
          <li key={d.label}>
            <span>{d.label}</span>
            <div className="track">
              <div className="fill" style={{ width: `${(d.count / max) * 100}%` }} />
              <span>{d.count}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
