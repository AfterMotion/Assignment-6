import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  LayoutGrid,
  List,
  PackageOpen,
  Pencil,
  Plus,
  RefreshCw,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { GadgetImage } from '../components/common/GadgetImage';
import { GadgetCard } from '../components/inventory/GadgetCard';
import { InventoryFiltersPanel } from '../components/inventory/InventoryFiltersPanel';
import { addToCart, syncCartWithInventory } from '../redux/features/cart/cartSlice';
import {
  useBulkDeleteGadgetsMutation,
  useDeleteGadgetMutation,
  useGetGadgetsQuery,
} from '../redux/features/gadget/gadgetApi';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { Gadget, GadgetFilters } from '../types';
import { formatCurrency, formatDateShort, getApiErrorMessage } from '../utils/constants';

const EMPTY_FILTERS: GadgetFilters = {
  search: '',
  minPrice: '',
  maxPrice: '',
  releaseDateFrom: '',
  releaseDateTo: '',
  releaseYear: '',
  brand: '',
  modelNumber: '',
  category: '',
  operatingSystem: '',
  connectivity: [],
  powerSource: '',
  cameraResolution: '',
  storageCapacity: '',
  screenSize: '',
  maxWeightGrams: '',
  compatibility: '',
  tag: '',
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

export function InventoryPage() {
  const user = useAppSelector((state) => state.auth.user);
  const cartItems = useAppSelector((state) => state.cart.items);
  const dispatch = useAppDispatch();

  const isManager = user?.role === 'manager';

  const [filters, setFilters] = useState<GadgetFilters>(EMPTY_FILTERS);
  const [debouncedFilters, setDebouncedFilters] = useState<GadgetFilters>(EMPTY_FILTERS);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<Gadget | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedFilters(filters);
    }, 200);
    return () => clearTimeout(timer);
  }, [filters]);

  const {
    data: gadgetsResponse,
    isLoading,
    isFetching,
    refetch,
  } = useGetGadgetsQuery(debouncedFilters);

  const [deleteGadget, { isLoading: isDeleting }] = useDeleteGadgetMutation();
  const [bulkDeleteGadgets, { isLoading: isBulkDeleting }] = useBulkDeleteGadgetsMutation();

  const gadgets = useMemo(() => gadgetsResponse?.data || [], [gadgetsResponse]);

  // Keep cart stock counts and availability synchronized when inventory updates
  useEffect(() => {
    if (gadgetsResponse?.data && Object.values(debouncedFilters).every((v) => !v || (Array.isArray(v) && v.length === 0) || v === 'createdAt' || v === 'desc')) {
      dispatch(syncCartWithInventory(gadgetsResponse.data));
    }
  }, [gadgetsResponse, debouncedFilters, dispatch]);

  const cartIdSet = useMemo(() => new Set(cartItems.map((i) => i.gadgetId)), [cartItems]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    Object.entries(filters).forEach(([key, val]) => {
      if (key === 'sortBy' || key === 'sortOrder') return;
      if (Array.isArray(val)) {
        if (val.length > 0) count += 1;
      } else if (val && String(val).trim() !== '') {
        count += 1;
      }
    });
    return count;
  }, [filters]);

  const kpiStats = useMemo(() => {
    const totalSkus = gadgets.length;
    const totalUnits = gadgets.reduce((acc, g) => acc + g.quantity, 0);
    const totalValue = gadgets.reduce((acc, g) => acc + g.price * g.quantity, 0);
    const lowStockCount = gadgets.filter((g) => g.quantity <= 5).length;
    return { totalSkus, totalUnits, totalValue, lowStockCount };
  }, [gadgets]);

  const canModifyGadget = (gadget: Gadget) => {
    if (isManager) return true;
    const ownerId =
      typeof gadget.createdBy === 'object' ? gadget.createdBy._id : gadget.createdBy;
    return ownerId === user?._id;
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allSelected = gadgets.length > 0 && selectedIds.length === gadgets.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(gadgets.map((g) => g._id));
    }
  };

  const handleAddToCart = (gadget: Gadget) => {
    dispatch(addToCart(gadget));
    toast.success(`Added "${gadget.name}" to checkout cart.`);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteGadget(deleteTarget._id).unwrap();
      toast.success(`Deleted "${deleteTarget.name}" from inventory.`);
      setSelectedIds((prev) => prev.filter((id) => id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete gadget.'));
    }
  };

  const handleConfirmBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    try {
      const res = await bulkDeleteGadgets(selectedIds).unwrap();
      toast.success(`${res.data.deletedCount} gadget(s) removed from inventory.`);
      setSelectedIds([]);
      setBulkDeleteOpen(false);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Bulk delete failed.'));
    }
  };

  return (
    <div className="space-y-5">
      {/* KPI Overview Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Visible SKUs</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-slate-900">
            {kpiStats.totalSkus}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Units in Stock</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-slate-900">
            {kpiStats.totalUnits}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Inventory Value</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-emerald-700">
            {formatCurrency(kpiStats.totalValue)}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Low Stock Alerts (&le; 5)</p>
          <p
            className={`font-mono-num mt-1 text-2xl font-bold ${
              kpiStats.lowStockCount > 0 ? 'text-amber-700' : 'text-slate-900'
            }`}
          >
            {kpiStats.lowStockCount}
          </p>
        </div>
      </div>

      {/* Filters Panel */}
      <InventoryFiltersPanel
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(EMPTY_FILTERS)}
        activeCount={activeFilterCount}
      />

      {/* Toolbar: Role scope note, View toggle, Refetch, Add button */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold text-slate-900">
            {gadgets.length} {gadgets.length === 1 ? 'gadget' : 'gadgets'} shown
          </span>
          <span className="text-xs text-slate-500">
            {isManager
              ? 'Manager scope: viewing full store inventory'
              : 'User scope: viewing gadgets you added'}
          </span>
          {isManager && gadgets.length > 0 && (
            <label className="cursor-pointer inline-flex items-center gap-1.5 rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleSelectAll}
                className="h-3.5 w-3.5 cursor-pointer accent-slate-900"
              />
              Select all
            </label>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              className={`cursor-pointer rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                viewMode === 'table'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            {isFetching ? 'Syncing...' : 'Refresh'}
          </button>

          <Link
            to="/gadgets/new"
            className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Gadget
          </Link>
        </div>
      </div>

      {/* Manager Bulk Delete Bar */}
      {isManager && selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-sm font-semibold text-red-900">
            <span className="font-mono-num">{selectedIds.length}</span> gadget(s) selected for bulk removal
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="cursor-pointer rounded-md border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Clear Selection
            </button>
            <button
              type="button"
              onClick={() => setBulkDeleteOpen(true)}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-md bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Delete Selected
            </button>
          </div>
        </div>
      )}

      {/* Loading / Empty / Data Views */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-96 animate-pulse rounded-lg border border-slate-200 bg-white p-4"
            >
              <div className="h-40 rounded bg-slate-200" />
              <div className="mt-4 h-4 w-1/3 rounded bg-slate-200" />
              <div className="mt-2 h-5 w-3/4 rounded bg-slate-200" />
              <div className="mt-4 h-8 w-1/2 rounded bg-slate-200" />
            </div>
          ))}
        </div>
      ) : gadgets.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <PackageOpen className="h-10 w-10 text-slate-400" aria-hidden="true" />
          <h2 className="font-heading mt-3 text-base font-semibold text-slate-900">
            No gadgets match the current view
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-600">
            {activeFilterCount > 0
              ? 'Try clearing or widening your active filters to see available electronics.'
              : 'Add your first electric gadget to begin tracking inventory and recording sales.'}
          </p>
          <div className="mt-5 flex items-center gap-3">
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={() => setFilters(EMPTY_FILTERS)}
                className="cursor-pointer rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Clear Filters
              </button>
            )}
            <Link
              to="/gadgets/new"
              className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Gadget
            </Link>
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {gadgets.map((gadget) => (
            <GadgetCard
              key={gadget._id}
              gadget={gadget}
              isManager={isManager}
              canModify={canModifyGadget(gadget)}
              isSelected={selectedIds.includes(gadget._id)}
              isInCart={cartIdSet.has(gadget._id)}
              onToggleSelect={toggleSelect}
              onAddToCart={handleAddToCart}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full min-w-[920px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                {isManager && (
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                      aria-label="Select all gadgets"
                      className="h-4 w-4 cursor-pointer accent-slate-900"
                    />
                  </th>
                )}
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Model / Brand</th>
                <th className="px-4 py-3">Specs</th>
                <th className="px-4 py-3">Release</th>
                <th className="px-4 py-3 text-right">Price</th>
                <th className="px-4 py-3 text-right">Stock</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {gadgets.map((gadget) => {
                const isInCart = cartIdSet.has(gadget._id);
                const canModify = canModifyGadget(gadget);
                return (
                  <tr key={gadget._id} className="hover:bg-slate-50/80">
                    {isManager && (
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(gadget._id)}
                          onChange={() => toggleSelect(gadget._id)}
                          aria-label={`Select ${gadget.name}`}
                          className="h-4 w-4 cursor-pointer accent-slate-900"
                        />
                      </td>
                    )}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <GadgetImage
                          src={gadget.image}
                          alt={gadget.name}
                          category={gadget.category}
                          className="h-10 w-14 shrink-0 rounded border border-slate-200 object-cover"
                        />
                        <div>
                          <p className="font-semibold text-slate-900">{gadget.name}</p>
                          <p className="text-xs text-slate-500">{gadget.category}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800">{gadget.brand}</p>
                      <p className="font-mono-num text-xs text-slate-500">{gadget.modelNumber}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <p>
                        {gadget.operatingSystem} | {gadget.powerSource}
                      </p>
                      <p className="mt-0.5 text-slate-500">
                        {gadget.connectivity.slice(0, 3).join(', ')}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {formatDateShort(gadget.releaseDate)}
                    </td>
                    <td className="font-mono-num px-4 py-3 text-right font-semibold text-slate-900">
                      {formatCurrency(gadget.price)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className={`font-mono-num inline-block rounded px-2 py-0.5 text-xs font-semibold ${
                          gadget.quantity <= 5
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-emerald-100 text-emerald-900'
                        }`}
                      >
                        {gadget.quantity}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          disabled={isInCart || gadget.quantity <= 0}
                          onClick={() => handleAddToCart(gadget)}
                          className={`cursor-pointer inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-semibold ${
                            isInCart
                              ? 'cursor-not-allowed bg-emerald-50 text-emerald-800'
                              : 'bg-emerald-600 text-white hover:bg-emerald-700'
                          }`}
                        >
                          {isInCart ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              In Cart
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="h-3.5 w-3.5" />
                              Add
                            </>
                          )}
                        </button>
                        <Link
                          to={`/gadgets/new?duplicateFrom=${gadget._id}`}
                          title="Duplicate & Edit"
                          className="inline-flex items-center rounded border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-100"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </Link>
                        {canModify && (
                          <>
                            <Link
                              to={`/gadgets/${gadget._id}/edit`}
                              title="Edit gadget"
                              className="inline-flex items-center rounded border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-100"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Link>
                            <button
                              type="button"
                              title="Delete gadget"
                              onClick={() => setDeleteTarget(gadget)}
                              className="cursor-pointer inline-flex items-center rounded border border-slate-200 bg-white p-1.5 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Single Delete Confirmation */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete gadget from inventory?"
        description={
          deleteTarget
            ? `This will permanently remove "${deleteTarget.name}" (${deleteTarget.modelNumber}) from inventory.`
            : ''
        }
        confirmLabel="Delete Gadget"
        loading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Bulk Delete Confirmation */}
      <ConfirmModal
        open={bulkDeleteOpen}
        title={`Delete ${selectedIds.length} selected gadget(s)?`}
        description="Selected products will be permanently deleted from the store inventory. This action cannot be undone."
        confirmLabel={`Delete ${selectedIds.length} Item(s)`}
        loading={isBulkDeleting}
        onConfirm={handleConfirmBulkDelete}
        onCancel={() => setBulkDeleteOpen(false)}
      />
    </div>
  );
}
