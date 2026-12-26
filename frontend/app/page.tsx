"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, canRefresh, type AuthorDetail, type AuthorSummary } from "@/lib/api";

export default function Home() {
  const router = useRouter();
  const [authors, setAuthors] = useState<AuthorSummary[] | null>(null);
  const [profile, setProfile] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [refreshing, setRefreshing] = useState<number | null>(null);

  const fail = (e: unknown) => setError(e instanceof Error ? e.message : "Something went wrong.");

  useEffect(() => {
    api.listAuthors().then(setAuthors).catch(fail);
  }, []);

  async function run(task: () => Promise<AuthorDetail>) {
    setBusy(true);
    setError("");
    try {
      const author = await task();
      router.push(`/authors/${author.id}`);
    } catch (e) {
      fail(e);
      setBusy(false);
    }
  }

  async function refresh(author: AuthorSummary) {
    setRefreshing(author.id);
    setError("");
    setNotice("");
    try {
      await api.refreshAuthor(author.id);
      setAuthors(await api.listAuthors());
      setNotice(`${author.name} is up to date.`);
    } catch (e) {
      fail(e);
    } finally {
      setRefreshing(null);
    }
  }

  async function remove(author: AuthorSummary) {
    if (!window.confirm(`Delete ${author.name} and the stored publications?`)) return;
    try {
      await api.deleteAuthor(author.id);
      setAuthors(await api.listAuthors());
    } catch (e) {
      fail(e);
    }
  }

  return (
    <main>
      <h1>Scholar Analytics</h1>
      <p>Import a Google Scholar author profile and explore their publication record.</p>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {notice && <p className="success" role="status">{notice}</p>}

      <form
        className="card"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => api.importProfile(profile));
        }}
      >
        <h2>Import from Google Scholar</h2>
        <label htmlFor="profile">Profile URL or user id</label>
        <input
          id="profile"
          value={profile}
          onChange={(e) => setProfile(e.target.value)}
          placeholder="https://scholar.google.com/citations?user=…"
          required
        />
        <button type="submit" disabled={busy}>
          {busy ? "Importing…" : "Import profile"}
        </button>
        <p className="muted">Large profiles take a few seconds because requests are deliberately spaced out.</p>
      </form>

      <section className="card">
        <h2>Imported authors</h2>
        {authors === null && !error && <p className="muted">Loading…</p>}
        {authors?.length === 0 && <p className="muted">None yet.</p>}
        {authors && authors.length > 0 && (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Author</th>
                  <th className="num">Citations</th>
                  <th className="num">h-index</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {authors.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <Link href={`/authors/${a.id}`}>{a.name}</Link>
                      <div className="muted">{a.affiliation}</div>
                    </td>
                    <td className="num">{a.citations ?? "—"}</td>
                    <td className="num">{a.h_index ?? "—"}</td>
                    <td className="num actions">
                      {canRefresh(a) && (
                        <button
                          type="button"
                          className="link"
                          disabled={refreshing !== null}
                          onClick={() => refresh(a)}
                        >
                          {refreshing === a.id ? "Refreshing…" : "Refresh"}
                        </button>
                      )}
                      <button type="button" className="link danger" onClick={() => remove(a)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
