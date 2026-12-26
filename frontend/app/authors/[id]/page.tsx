"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ColumnChart, RankedBars } from "@/components/BarChart";
import { PublicationsTable } from "@/components/PublicationsTable";
import { api, canRefresh, type AuthorDetail } from "@/lib/api";

function Stat({ label, value, note }: { label: string; value: number | null; note?: string }) {
  return (
    <div className="card stat">
      <span className="muted">{label}</span>
      <strong>{value?.toLocaleString("en-US") ?? "—"}</strong>
      {note && <span className="muted">{note}</span>}
    </div>
  );
}

export default function AuthorPage() {
  const { id } = useParams<{ id: string }>();
  const [author, setAuthor] = useState<AuthorDetail | null>(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    api
      .getAuthor(id)
      .then(setAuthor)
      .catch((e: Error) => setError(e.message));
  }, [id]);

  async function refresh(authorId: number) {
    setRefreshing(true);
    setError("");
    try {
      setAuthor(await api.refreshAuthor(authorId));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Refresh failed.");
    } finally {
      setRefreshing(false);
    }
  }

  if (!author) {
    return (
      <main>
        <Link href="/">← All authors</Link>
        <p className={error ? "error" : "muted"}>{error || "Loading…"}</p>
      </main>
    );
  }

  const stats = author.analytics;
  const recent = (value: number | null) => (value === null ? undefined : `${value} recent`);

  return (
    <main>
      <Link href="/">← All authors</Link>
      <header className="profile">
        {author.photo_url && <img src={author.photo_url} alt="" width={72} height={72} referrerPolicy="no-referrer" />}
        <div>
          <h1>{author.name}</h1>
          <p>{author.affiliation}</p>
          <p className="muted">
            {author.email_domain && `Verified email at ${author.email_domain} · `}
            Imported {new Date(author.imported_at).toLocaleString()} from{" "}
            {author.source === "live" ? "Google Scholar" : "a saved page"}
          </p>
          <ul className="tags">
            {author.interests.map((interest) => (
              <li key={interest}>{interest}</li>
            ))}
          </ul>
        </div>
        {canRefresh(author) && (
          <button type="button" disabled={refreshing} onClick={() => refresh(author.id)}>
            {refreshing ? "Refreshing…" : "Refresh"}
          </button>
        )}
        <a className="button" href={api.exportUrl(author.id)}>
          Export CSV
        </a>
      </header>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {author.truncated && (
        <p className="error">Only the first {stats.publication_count} publications were imported (page limit).</p>
      )}

      <div className="stats">
        <Stat label="Citations" value={author.citations} note={recent(author.citations_recent)} />
        <Stat label="h-index" value={author.h_index} note={recent(author.h_index_recent)} />
        <Stat label="i10-index" value={author.i10_index} note={recent(author.i10_index_recent)} />
        <Stat label="Publications imported" value={stats.publication_count} />
        <Stat label="Mean citations" value={stats.mean_citations} note={`median ${stats.median_citations}`} />
        <Stat label="Uncited papers" value={stats.uncited_count} />
      </div>

      <div className="grid">
        <ColumnChart title="Citations per year" unit="citations" data={stats.citations_per_year} />
        <ColumnChart title="Publications per year" unit="publications" data={stats.publications_per_year} />
        <RankedBars title="Top venues" data={stats.top_venues} />
        <RankedBars title="Frequent co-authors" data={stats.top_coauthors} />
      </div>

      <PublicationsTable publications={author.publications} />
    </main>
  );
}
