import { Link } from 'react-router-dom';
import { Check, Copy, Pencil, ShoppingCart, Trash2 } from 'lucide-react';
import { Gadget } from '../../types';
import { formatCurrency, formatDateShort } from '../../utils/constants';
import { GadgetImage } from '../common/GadgetImage';

interface GadgetCardProps {
  gadget: Gadget;
  isManager: boolean;
  canModify: boolean;
  isSelected: boolean;
  isInCart: boolean;
  onToggleSelect: (id: string) => void;
  onAddToCart: (gadget: Gadget) => void;
  onDelete: (gadget: Gadget) => void;
}

export function GadgetCard({
  gadget,
  isManager,
  canModify,
  isSelected,
  isInCart,
  onToggleSelect,
  onAddToCart,
  onDelete,
}: GadgetCardProps) {
  const isLowStock = gadget.quantity <= 5;
  const specSummary = [
    gadget.features?.storageCapacity,
    gadget.features?.screenSize,
    gadget.features?.cameraResolution,
  ].filter(Boolean);

  return (
    <article
      className={`flex flex-col justify-between rounded-lg border bg-white transition-colors ${
        isSelected ? 'border-slate-900 ring-1 ring-slate-900' : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      <div>
        {/* Image Header */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-t-lg border-b border-slate-100 bg-slate-100">
          <GadgetImage
            src={gadget.image}
            alt={gadget.name}
            category={gadget.category}
            className="h-full w-full object-cover"
          />

          {isManager && (
            <label className="cursor-pointer absolute left-3 top-3 flex h-6 w-6 items-center justify-center rounded border border-slate-300 bg-white/95">
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => onToggleSelect(gadget._id)}
                aria-label={`Select ${gadget.name} for bulk action`}
                className="h-4 w-4 cursor-pointer accent-slate-900"
              />
            </label>
          )}

          <span
            className={`font-mono-num absolute right-3 top-3 rounded px-2 py-0.5 text-xs font-semibold ${
              isLowStock
                ? 'bg-amber-100 text-amber-900'
                : 'bg-emerald-100 text-emerald-900'
            }`}
          >
            {gadget.quantity} in stock
          </span>
        </div>

        {/* Core Metadata */}
        <div className="p-4">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-800">{gadget.brand}</span>
            <span className="font-mono-num rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700">
              {gadget.modelNumber}
            </span>
          </div>

          <h2 className="font-heading mt-1.5 line-clamp-1 text-base font-semibold text-slate-900">
            {gadget.name}
          </h2>

          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono-num text-lg font-bold text-slate-900">
              {formatCurrency(gadget.price)}
            </span>
            <span className="text-xs text-slate-500">
              {gadget.category} / {formatDateShort(gadget.releaseDate)}
            </span>
          </div>

          {/* Hardware Spec Chips */}
          <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
            <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
              OS: {gadget.operatingSystem}
            </span>
            <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
              {gadget.powerSource}
            </span>
            {gadget.features?.weightGrams ? (
              <span className="font-mono-num rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                {gadget.features.weightGrams}g
              </span>
            ) : null}
          </div>

          {specSummary.length > 0 && (
            <p className="mt-2.5 line-clamp-1 text-xs text-slate-600">
              {specSummary.join(' | ')}
            </p>
          )}

          {gadget.connectivity.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1">
              {gadget.connectivity.slice(0, 4).map((conn) => (
                <span
                  key={conn}
                  className="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-600"
                >
                  {conn}
                </span>
              ))}
              {gadget.connectivity.length > 4 && (
                <span className="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                  +{gadget.connectivity.length - 4}
                </span>
              )}
            </div>
          )}

          {gadget.tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {gadget.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-medium text-sky-800"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Card Actions */}
      <div className="space-y-2 border-t border-slate-100 bg-slate-50/70 p-3.5">
        <button
          type="button"
          disabled={isInCart || gadget.quantity <= 0}
          onClick={() => onAddToCart(gadget)}
          className={`cursor-pointer inline-flex w-full items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
            isInCart
              ? 'cursor-not-allowed border border-emerald-200 bg-emerald-50 text-emerald-800'
              : gadget.quantity <= 0
              ? 'cursor-not-allowed bg-slate-200 text-slate-500'
              : 'bg-emerald-600 text-white hover:bg-emerald-700'
          }`}
        >
          {isInCart ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              In Cart
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              Add to Cart
            </>
          )}
        </button>

        <div className="flex items-center gap-1.5">
          <Link
            to={`/gadgets/new?duplicateFrom=${gadget._id}`}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            Duplicate & Edit
          </Link>

          {canModify && (
            <>
              <Link
                to={`/gadgets/${gadget._id}/edit`}
                aria-label={`Edit ${gadget.name}`}
                className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white p-1.5 text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={() => onDelete(gadget)}
                aria-label={`Delete ${gadget.name}`}
                className="cursor-pointer inline-flex items-center justify-center rounded-md border border-slate-200 bg-white p-1.5 text-red-600 transition-colors hover:border-red-200 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
