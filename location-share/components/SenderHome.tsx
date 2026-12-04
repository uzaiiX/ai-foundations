"use client";

import { useEffect, useState } from "react";
import { createId } from "@/lib/id";
import { WatchPanel } from "@/components/WatchPanel";

const STORAGE_KEY = "location-share-id";

export function SenderHome() {
  const [id, setId] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  const [durable, setDurable] = useState(true);
  const [copied, setCopied] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setOrigin(window.location.origin);
    setId(window.localStorage.getItem(STORAGE_KEY));
    setReady(true);
    void fetch("/api/status", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { durable?: boolean }) => {
        setDurable(data.durable !== false);
      })
      .catch(() => {
        setDurable(true);
      });
  }, []);

  function saveId(nextId: string) {
    window.localStorage.setItem(STORAGE_KEY, nextId);
    setId(nextId);
    setCopied(false);
  }

  function createLink() {
    if (id && !window.confirm("Create a new link? This page will stop watching the old one.")) {
      return;
    }
    saveId(createId());
  }

  async function copyShareLink() {
    if (!id || !origin) {
      return;
    }
    await navigator.clipboard.writeText(`${origin}/s/${id}`);
    setCopied(true);
  }

  const shareUrl = id && origin ? `${origin}/s/${id}` : "";
  const watchUrl = id && origin ? `${origin}/watch/${id}` : "";

  return (
    <main className="wrap">
      <p className="eyebrow">Send a link</p>
      <h1>Ask for a location</h1>
      <p className="lede">
        Send one link. The other person sees a clear request, and their browser asks permission.
        You only get a location if they tap Allow.
      </p>

      {ready && !durable ? (
        <div className="banner warn">
          This deployment is not saving locations yet. In the Vercel project, open Storage, add
          Upstash Redis, connect it, and redeploy. Until then, the watch page on the deployed site
          will stay empty.
        </div>
      ) : null}

      {!ready ? <p className="status">Loading…</p> : null}

      {ready && !id ? (
        <section className="card stack">
          <ol className="steps">
            <li>Create a link on this page.</li>
            <li>Send the share link to one person.</li>
            <li>Leave this page open. It updates when they allow location.</li>
          </ol>
          <button className="button" type="button" onClick={createLink}>
            Create a link
          </button>
        </section>
      ) : null}

      {ready && id ? (
        <div className="stack">
          <section className="card">
            <h2>Link to send</h2>
            <p className="status">This is the only link the other person should get.</p>
            <div className="url-row">
              <input className="url" readOnly value={shareUrl} onFocus={(event) => event.currentTarget.select()} />
              <button className="button" type="button" onClick={() => void copyShareLink()}>
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </section>

          <section className="card">
            <h2>Their location</h2>
            <WatchPanel id={id} />
          </section>

          <section className="card">
            <h2>Keep this private</h2>
            <p className="private">
              Anyone with the watch link can see the location they share. Open it on another device
              if you want. Do not send it to them.
            </p>
            <input className="url" readOnly value={watchUrl} onFocus={(event) => event.currentTarget.select()} />
            <button className="ghost spaced" type="button" onClick={createLink}>
              Create a new link
            </button>
          </section>
        </div>
      ) : null}
    </main>
  );
}
