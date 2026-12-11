"use client";

export type SortValue =
  | "featured"
  | "newest"
  | "price-asc"
  | "price-desc"
<<<<<<< HEAD
=======
  | "rating"
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
  | "popular"
  | "discount";

const OPTIONS: { value: SortValue; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
<<<<<<< HEAD
=======
  { value: "rating", label: "Best Rated" },
>>>>>>> 6bbdfd8b4da42a3da9c959b55d97fb679006ed86
  { value: "popular", label: "Most Popular" },
  { value: "discount", label: "Discount" },
];

export default function SortDropdown({
  value,
  onChange,
}: {
  value: SortValue;
  onChange: (v: SortValue) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="hidden text-muted sm:inline">Sort by</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as SortValue)}
        className="border border-line/40 bg-white px-3 py-2 text-sm font-medium text-ink focus:border-brand-blue"
      >
        {OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
