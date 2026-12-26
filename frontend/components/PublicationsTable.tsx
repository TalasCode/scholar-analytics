"use client";

import { useState } from "react";
import type { Publication } from "@/lib/api";

type SortKey = "title" | "year" | "citations";

export function PublicationsTable({ publications }: { publications: Publication[] }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; ascending: boolean }>({ key: "citations", ascending: false });

  const needle = query.trim().toLowerCase();
  const rows = publications
    .filter((p) => `${p.title} ${p.authors} ${p.venue} ${p.year ?? ""}`.toLowerCase().includes(needle))
    .sort((a, b) => {
      const order =
        sort.key === "title" ? a.title.localeCompare(b.title) : (a[sort.key] ?? 0) - (b[sort.key] ?? 0);
      return sort.ascending ? order : -order;
    });

  const header = (key: SortKey, label: string, className?: string) => (
    <th className={className} aria-sort={sort.key === key ? (sort.ascending ? "ascending" : "descending") : "none"}>
      <button
        type="button"
        className="link"
        onClick={() => setSort({ key, ascending: sort.key === key ? !sort.ascending : key === "title" })}
      >
        {label} {sort.key === key ? (sort.ascending ? "↑" : "↓") : ""}
      </button>
    </th>
  );

  return (
    <section className="card">
      <h2>Publications</h2>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Filter by title, author, venue or year"
        aria-label="Filter publications"
      />
      <p className="muted">
        {rows.length} of {publications.length}
      </p>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {header("title", "Title")}
              {header("year", "Year", "num")}
              {header("citations", "Cited by", "num")}
            </tr>
          </thead>
          <tbody>
            {rows.map((p, i) => (
              <tr key={`${p.title}-${i}`}>
                <td>
                  {p.url ? (
                    <a href={p.url} target="_blank" rel="noreferrer">
                      {p.title}
                    </a>
                  ) : (
                    p.title
                  )}
                  <div className="muted">{[p.authors, p.venue].filter(Boolean).join(" · ")}</div>
                </td>
                <td className="num">{p.year ?? "—"}</td>
                <td className="num">{p.citations}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
