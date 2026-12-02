"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { searchCatalogue } from "@/lib/catalogue-search";

export function CatalogueSearch({
  query = "",
  compact = false,
}: {
  query?: string;
  compact?: boolean;
}) {
  const [value, setValue] = useState(query);
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const suggestions = open && value.trim();
  const hits = suggestions
    ? Object.entries(searchCatalogue(value)).flatMap(([type, items]) =>
        items.slice(0, 2).map((item) => ({ ...item, type })),
      )
    : [];
  return (
    <div
      className={"nd-searchbox" + (compact ? " compact-search" : "")}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          input.current?.focus();
          setOpen(false);
          return;
        }
        if (!suggestions || !["ArrowDown", "ArrowUp"].includes(event.key))
          return;
        event.preventDefault();
        const links = Array.from(
          event.currentTarget.querySelectorAll<HTMLAnchorElement>(
            ".nd-suggestions a",
          ),
        );
        const index = links.indexOf(
          document.activeElement as HTMLAnchorElement,
        );
        if (event.key === "ArrowUp" && index <= 0) input.current?.focus();
        else
          links[
            Math.min(
              links.length - 1,
              index + (event.key === "ArrowDown" ? 1 : -1),
            )
          ]?.focus();
      }}
    >
      <form action="/search" className="nd-search" role="search">
        <Search aria-hidden="true" size={compact ? 16 : 21} />
        <input
          ref={input}
          aria-label="Search universities, degrees, majors and units"
          type="search"
          name="q"
          autoComplete="off"
          placeholder={
            compact
              ? "Search catalogue"
              : "Unit code, major, degree or university"
          }
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setValue(event.target.value);
            setOpen(true);
          }}
        />
        {!compact && <button>Search</button>}
      </form>
      {suggestions && (
        <div className="nd-suggestions">
          {hits.map((hit) => (
            <Link href={hit.href} key={hit.href} onClick={() => setOpen(false)}>
              <strong>{hit.name}</strong>
              <small>
                {hit.type} · {hit.context}
              </small>
            </Link>
          ))}
          {!hits.length && <p>No matching units or programmes.</p>}
          <Link
            href={"/search?q=" + encodeURIComponent(value)}
            onClick={() => setOpen(false)}
          >
            View search results
          </Link>
        </div>
      )}
    </div>
  );
}
