import { useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { GadgetFilters } from '../../types';
import {
  CONNECTIVITY_OPTIONS,
  GADGET_CATEGORIES,
  OPERATING_SYSTEMS,
  POWER_SOURCES,
} from '../../utils/constants';

interface InventoryFiltersPanelProps {
  filters: GadgetFilters;
  onChange: (next: GadgetFilters) => void;
  onReset: () => void;
  activeCount: number;
}

export function InventoryFiltersPanel({
  filters,
  onChange,
  onReset,
  activeCount,
}: InventoryFiltersPanelProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const updateField = (key: keyof GadgetFilters, value: string) => {
    onChange({ ...filters, [key]: value });
  };

  const toggleConnectivity = (option: string) => {
    const current = filters.connectivity || [];
    const next = current.includes(option)
      ? current.filter((item) => item !== option)
      : [...current, option];
    onChange({ ...filters, connectivity: next });
  };

  const handleSortChange = (combined: string) => {
    const [sortBy, sortOrder] = combined.split(':') as [string, 'asc' | 'desc'];
    onChange({ ...filters, sortBy, sortOrder });
  };

  const currentSort = `${filters.sortBy || 'createdAt'}:${filters.sortOrder || 'desc'}`;

  return (
    <section
      aria-label="Filter electric gadgets"
      className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5"
    >
      {/* Primary Filter Row */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <label htmlFor="filter-search" className="block text-xs font-semibold text-slate-700">
            Quick Search
          </label>
          <div className="relative mt-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              id="filter-search"
              type="text"
              value={filters.search || ''}
              onChange={(e) => updateField('search', e.target.value)}
              placeholder="Name, brand, model, or tag"
              className="w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="filter-brand" className="block text-xs font-semibold text-slate-700">
            Brand
          </label>
          <input
            id="filter-brand"
            type="text"
            value={filters.brand || ''}
            onChange={(e) => updateField('brand', e.target.value)}
            placeholder="Apple, Sony, Dell..."
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="filter-model" className="block text-xs font-semibold text-slate-700">
            Model Number
          </label>
          <input
            id="filter-model"
            type="text"
            value={filters.modelNumber || ''}
            onChange={(e) => updateField('modelNumber', e.target.value)}
            placeholder="e.g. APL-IP16P"
            className="font-mono-num mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="filter-category" className="block text-xs font-semibold text-slate-700">
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category || ''}
            onChange={(e) => updateField('category', e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          >
            <option value="">All categories</option>
            {GADGET_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-sort" className="block text-xs font-semibold text-slate-700">
            Sort By
          </label>
          <select
            id="filter-sort"
            value={currentSort}
            onChange={(e) => handleSortChange(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          >
            <option value="createdAt:desc">Newest Added</option>
            <option value="price:asc">Price: Low to High</option>
            <option value="price:desc">Price: High to Low</option>
            <option value="quantity:asc">Stock: Low to High</option>
            <option value="releaseDate:desc">Release Date: Latest</option>
            <option value="name:asc">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Secondary Hardware & Price Row */}
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="filter-min-price" className="block text-xs font-semibold text-slate-700">
              Min Price ($)
            </label>
            <input
              id="filter-min-price"
              type="number"
              min="0"
              value={filters.minPrice || ''}
              onChange={(e) => updateField('minPrice', e.target.value)}
              placeholder="0"
              className="font-mono-num mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="filter-max-price" className="block text-xs font-semibold text-slate-700">
              Max Price ($)
            </label>
            <input
              id="filter-max-price"
              type="number"
              min="0"
              value={filters.maxPrice || ''}
              onChange={(e) => updateField('maxPrice', e.target.value)}
              placeholder="5000"
              className="font-mono-num mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="filter-os" className="block text-xs font-semibold text-slate-700">
            Operating System
          </label>
          <select
            id="filter-os"
            value={filters.operatingSystem || ''}
            onChange={(e) => updateField('operatingSystem', e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          >
            <option value="">Any OS</option>
            {OPERATING_SYSTEMS.map((os) => (
              <option key={os} value={os}>
                {os}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-power" className="block text-xs font-semibold text-slate-700">
            Power Source
          </label>
          <select
            id="filter-power"
            value={filters.powerSource || ''}
            onChange={(e) => updateField('powerSource', e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          >
            <option value="">Any power source</option>
            {POWER_SOURCES.map((ps) => (
              <option key={ps} value={ps}>
                {ps}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-year" className="block text-xs font-semibold text-slate-700">
            Release Year
          </label>
          <input
            id="filter-year"
            type="number"
            min="2010"
            max="2030"
            value={filters.releaseYear || ''}
            onChange={(e) => updateField('releaseYear', e.target.value)}
            placeholder="e.g. 2024"
            className="font-mono-num mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div className="flex items-end gap-2">
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            className="cursor-pointer inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Specs
            {showAdvanced ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {activeCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              title="Reset all filters"
              className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset ({activeCount})
            </button>
          )}
        </div>
      </div>

      {/* Connectivity Chips */}
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
        <span className="text-xs font-semibold text-slate-600">Connectivity:</span>
        {CONNECTIVITY_OPTIONS.map((option) => {
          const selected = (filters.connectivity || []).includes(option);
          return (
            <button
              key={option}
              type="button"
              onClick={() => toggleConnectivity(option)}
              className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                selected
                  ? 'border-sky-700 bg-sky-50 text-sky-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>

      {/* Expandable Feature & Additional Parameter Filters */}
      {showAdvanced && (
        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-200 pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="filter-date-from" className="block text-xs font-semibold text-slate-700">
              Release Date From
            </label>
            <input
              id="filter-date-from"
              type="date"
              value={filters.releaseDateFrom || ''}
              onChange={(e) => updateField('releaseDateFrom', e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="filter-date-to" className="block text-xs font-semibold text-slate-700">
              Release Date To
            </label>
            <input
              id="filter-date-to"
              type="date"
              value={filters.releaseDateTo || ''}
              onChange={(e) => updateField('releaseDateTo', e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="filter-camera" className="block text-xs font-semibold text-slate-700">
              Camera Resolution
            </label>
            <input
              id="filter-camera"
              type="text"
              value={filters.cameraResolution || ''}
              onChange={(e) => updateField('cameraResolution', e.target.value)}
              placeholder="e.g. 48MP, 200MP"
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="filter-storage" className="block text-xs font-semibold text-slate-700">
              Storage Capacity
            </label>
            <input
              id="filter-storage"
              type="text"
              value={filters.storageCapacity || ''}
              onChange={(e) => updateField('storageCapacity', e.target.value)}
              placeholder="e.g. 256GB, 1TB"
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="filter-screen" className="block text-xs font-semibold text-slate-700">
              Screen Size
            </label>
            <input
              id="filter-screen"
              type="text"
              value={filters.screenSize || ''}
              onChange={(e) => updateField('screenSize', e.target.value)}
              placeholder="e.g. 14.2 inch, 6.8"
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="filter-weight" className="block text-xs font-semibold text-slate-700">
              Max Weight (grams)
            </label>
            <input
              id="filter-weight"
              type="number"
              min="1"
              value={filters.maxWeightGrams || ''}
              onChange={(e) => updateField('maxWeightGrams', e.target.value)}
              placeholder="e.g. 700"
              className="font-mono-num mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="filter-compat" className="block text-xs font-semibold text-slate-700">
              Compatibility
            </label>
            <input
              id="filter-compat"
              type="text"
              value={filters.compatibility || ''}
              onChange={(e) => updateField('compatibility', e.target.value)}
              placeholder="e.g. MagSafe, Thunderbolt"
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="filter-tag" className="block text-xs font-semibold text-slate-700">
              Product Tag
            </label>
            <input
              id="filter-tag"
              type="text"
              value={filters.tag || ''}
              onChange={(e) => updateField('tag', e.target.value)}
              placeholder="e.g. flagship, oled"
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>
        </div>
      )}
    </section>
  );
}
