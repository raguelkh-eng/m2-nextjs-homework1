"use client";

import * as React from "react";
import { ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { COUNTRIES, getFlagEmoji } from "./countryData";

interface CountrySelectorProps {
  /** Currently selected international dialing code (e.g. "+855"). */
  value: string;
  /** Called with the selected dialing code when the user picks a country. */
  onChange: (code: string) => void;
  className?: string;
  disabled?: boolean;
  /** Mirrors the phone field error state so the selector shows an error border. */
  error?: boolean;
}

/**
 * Searchable country selector with flag, name and dialing code.
 * Defaults to Cambodia (+855) when used with that value.
 * Accessible: keyboard navigable, aria attributes, closes on Escape/outside click.
 */
export function CountrySelector({
  value,
  onChange,
  className,
  disabled = false,
  error = false,
}: CountrySelectorProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [highlightedIndex, setHighlightedIndex] = React.useState(-1);
  const listboxRef = React.useRef<HTMLUListElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  const selectedCountry = React.useMemo(
    () => COUNTRIES.find((c) => c.dialCode === value),
    [value]
  );

  const filteredCountries = React.useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(term) ||
        c.dialCode.includes(term) ||
        c.isoCode.toLowerCase().includes(term)
    );
  }, [search]);

  // Close the dropdown when clicking outside.
  React.useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        listboxRef.current &&
        !listboxRef.current.contains(target)
      ) {
        setIsOpen(false);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const toggle = () => setIsOpen((prev) => !prev);

  const select = (code: string) => {
    onChange(code);
    setIsOpen(false);
    setSearch("");
    setHighlightedIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsOpen(false);
      triggerRef.current?.focus();
      return;
    }
    if (!isOpen) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        toggle();
      }
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const country = filteredCountries[highlightedIndex];
      if (country) select(country.dialCode);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((i) =>
        i + 1 >= filteredCountries.length ? 0 : i + 1
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((i) =>
        i - 1 < 0 ? filteredCountries.length - 1 : i - 1
      );
    }
  };

  const borderClass = error
    ? "border-destructive focus:ring-destructive"
    : "border-input hover:border-primary/50 focus:border-ring focus:ring-ring/50";

  return (
    <div className={cn("relative", className)} onKeyDown={handleKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        onClick={toggle}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls="country-listbox"
        disabled={disabled}
        className={cn(
          "flex w-full items-center gap-2 border rounded-l-lg bg-transparent px-2 py-1 text-sm font-medium text-foreground focus:ring-0 cursor-pointer disabled:opacity-50 disabled:pointer-events-none sm:px-3",
          borderClass,
          disabled && "cursor-not-allowed"
        )}
      >
        {selectedCountry ? (
          <>
            <span className="text-lg shrink-0">{getFlagEmoji(selectedCountry.isoCode)}</span>
            <span className="truncate">{selectedCountry.name}</span>
            <span className="ml-auto shrink-0 text-xs text-muted-foreground">
              {selectedCountry.dialCode}
            </span>
          </>
        ) : (
          <span className="text-sm text-muted-foreground">Select country</span>
        )}
        <ChevronDown
          className={cn("size-4 shrink-0 transition-transform", isOpen && "rotate-180")}
        />
      </button>

      {isOpen && (
        <ul
          ref={listboxRef}
          id="country-listbox"
          role="listbox"
          aria-label="Select a country"
          className="absolute z-50 mt-1 w-full min-w-[240px] max-h-96 overflow-y-auto border rounded-lg bg-background shadow-lg ring-1 ring-border/60 focus:outline-none"
        >
          <div className="px-3 py-2 border-b">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input
                type="text"
                role="combobox"
                aria-controls="country-listbox"
                autoComplete="off"
                autoCapitalize="none"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setHighlightedIndex(-1);
                }}
                placeholder="Search country or dial code..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-transparent border-none outline-none focus:ring-0 disabled:opacity-50"
                disabled={disabled}
              />
            </div>
          </div>
          {filteredCountries.length === 0 ? (
            <div role="none" className="px-3 py-3 text-sm text-muted-foreground">
              No countries found
            </div>
          ) : (
            filteredCountries.map((country, idx) => {
              const isHighlighted = idx === highlightedIndex;
              const isSelected = value === country.dialCode;
              return (
                <li
                  key={country.dialCode}
                  role="option"
                  aria-selected={isSelected}
                  id={`country-${country.dialCode}`}
                  onClick={() => select(country.dialCode)}
                  onMouseMove={() => setHighlightedIndex(idx)}
                  className={cn(
                    "flex w-full items-center gap-3 px-3 py-2 text-sm cursor-pointer select-none transition-colors",
                    disabled && "cursor-not-allowed",
                    isHighlighted
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-muted",
                    isSelected && "bg-muted font-medium"
                  )}
                >
                  <span className="text-lg shrink-0">
                    {getFlagEmoji(country.isoCode)}
                  </span>
                  <span className="truncate">{country.name}</span>
                  <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                    {country.dialCode}
                  </span>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
