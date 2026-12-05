"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { HeartHandshake, Upload } from "lucide-react";

// A one-a-day appeal before a student opens study resources, in the spirit of a
// donation banner: RateMyUnits is free and runs on volunteers, so we ask for a file,
// never money. Closing it always takes the student straight to what they came for.
const SEEN_KEY = "rmu-resource-appeal";
const ONE_DAY = 24 * 60 * 60 * 1000;

export default function ResourceAppeal({ unitCode, submitHref }: { unitCode: string; submitHref: string }) {
  const dialog = useRef<HTMLDialogElement>(null);

  // Opens the first time the student scrolls down the page, not on load, so the
  // resources show first (and page-speed tools measure the page, not the dialog).
  useEffect(() => {
    try {
      const last = Number(localStorage.getItem(SEEN_KEY) || 0);
      if (Date.now() - last < ONE_DAY) return;
    } catch {
      return; // Private mode or storage blocked: don't risk showing it on every page.
    }
    // A short page may not scroll at all; there a wheel or swipe gesture counts.
    const events = ["scroll", "wheel", "touchmove"] as const;
    const stop = () => events.forEach((e) => window.removeEventListener(e, onScroll));
    function onScroll() {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      if (room > 40 && window.scrollY < Math.min(120, room / 2)) return;
      stop();
      try {
        localStorage.setItem(SEEN_KEY, String(Date.now()));
      } catch {}
      if (!dialog.current?.open) dialog.current?.showModal();
    }
    events.forEach((e) => window.addEventListener(e, onScroll, { passive: true }));
    return stop;
  }, []);

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      className="appeal"
      aria-labelledby="appeal-title"
      onClick={(e) => e.target === dialog.current && close()}
    >
      <div className="appeal-body">
        <HeartHandshake className="appeal-icon" aria-hidden="true" size={30} />
        <p className="appeal-kicker">A quick favour before you go in</p>
        <h2 id="appeal-title">These notes were shared by students like you.</h2>
        <p>
          RateMyUnits has no paywall and no subscription. Every file here was uploaded by a student who
          remembered what it was like to start a unit with nothing. Nobody is paid to do it.
        </p>
        <p>
          If you have old notes, a summary sheet or a practice exam for <strong>{unitCode}</strong> or any
          other unit, sharing one takes about two minutes, and it means the next student in that unit
          doesn’t start from scratch.
        </p>
        <p className="appeal-small">
          You never have to upload anything to use the site. Guests can share too, and every file is
          checked by the team before it goes up.
        </p>
        <div className="appeal-actions">
          <Link className="nd-primary" href={submitHref} data-google-vignette="false" onClick={close}>
            <Upload size={16} aria-hidden="true" />
            Share a resource
          </Link>
          <button type="button" className="appeal-skip" onClick={close} autoFocus>
            Not today, take me to the resource
          </button>
        </div>
      </div>
    </dialog>
  );
}
