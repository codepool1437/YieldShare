import { Search, X } from "lucide-react";
import { EQUIPMENT_CATEGORIES, type EquipmentCategory } from "../types/equipment";

export default function MarketplaceFilters({
  search,
  category,
  onSearchChange,
  onCategoryChange,
}: {
  search: string;
  category: EquipmentCategory | "";
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: EquipmentCategory | "") => void;
}) {
  return (
    <div className="marketplace-filters" role="search">
      <label className="marketplace-search">
        <Search aria-hidden="true" size={19} />
        <span className="sr-only">Search equipment listings</span>
        <input
          type="search"
          maxLength={100}
          placeholder="Search equipment, details, or location"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
        {search && (
          <button type="button" onClick={() => onSearchChange("")} aria-label="Clear search">
            <X size={17} />
          </button>
        )}
      </label>
      <label className="sr-only" htmlFor="marketplace-category">Filter by category</label>
      <select
        id="marketplace-category"
        className="form-input marketplace-category-select"
        value={category}
        onChange={(event) => onCategoryChange(event.target.value as EquipmentCategory | "")}
      >
        <option value="">All categories</option>
        {EQUIPMENT_CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
      </select>
    </div>
  );
}
