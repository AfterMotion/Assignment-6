import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Copy, Save } from 'lucide-react';
import { toast } from 'sonner';
import { GadgetImage } from '../components/common/GadgetImage';
import {
  useCreateGadgetMutation,
  useGetGadgetByIdQuery,
  useUpdateGadgetMutation,
} from '../redux/features/gadget/gadgetApi';
import {
  GadgetCategory,
  GadgetPayload,
  OperatingSystemType,
  PowerSourceType,
} from '../types';
import {
  CATEGORY_FALLBACK_IMAGE,
  CONNECTIVITY_OPTIONS,
  GADGET_CATEGORIES,
  OPERATING_SYSTEMS,
  POWER_SOURCES,
  formatCurrency,
  getApiErrorMessage,
} from '../utils/constants';

export function GadgetFormPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const duplicateFromId = searchParams.get('duplicateFrom');
  const navigate = useNavigate();

  const isEditMode = Boolean(id);
  const sourceId = id || duplicateFromId || '';

  const { data: sourceResponse, isLoading: isFetchingSource } = useGetGadgetByIdQuery(
    sourceId,
    { skip: !sourceId }
  );

  const [createGadget, { isLoading: isCreating }] = useCreateGadgetMutation();
  const [updateGadget, { isLoading: isUpdating }] = useUpdateGadgetMutation();

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [image, setImage] = useState('/gadgets/smartphone.svg');
  const [brand, setBrand] = useState('');
  const [modelNumber, setModelNumber] = useState('');
  const [category, setCategory] = useState<GadgetCategory>('Smartphone');
  const [releaseDate, setReleaseDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [operatingSystem, setOperatingSystem] = useState<OperatingSystemType>('Android');
  const [powerSource, setPowerSource] = useState<PowerSourceType>('Battery');
  const [connectivity, setConnectivity] = useState<string[]>(['Wi-Fi', 'Bluetooth', 'USB-C']);
  const [tagsInput, setTagsInput] = useState('');
  const [description, setDescription] = useState('');

  // Nested specifications
  const [cameraResolution, setCameraResolution] = useState('');
  const [storageCapacity, setStorageCapacity] = useState('');
  const [screenSize, setScreenSize] = useState('');
  const [weightGrams, setWeightGrams] = useState('');
  const [dimensions, setDimensions] = useState('');
  const [compatibility, setCompatibility] = useState('');
  const [batteryLifeHours, setBatteryLifeHours] = useState('');

  useEffect(() => {
    const g = sourceResponse?.data;
    if (!g) return;

    const isDuplicating = Boolean(duplicateFromId && !isEditMode);
    setName(isDuplicating ? `${g.name} Variant` : g.name);
    setPrice(String(g.price));
    setQuantity(String(g.quantity));
    setImage(g.image || CATEGORY_FALLBACK_IMAGE[g.category]);
    setBrand(g.brand);
    setModelNumber(
      isDuplicating
        ? `${g.modelNumber}-V${Math.floor(10 + Math.random() * 89)}`
        : g.modelNumber
    );
    setCategory(g.category);
    setReleaseDate(new Date(g.releaseDate).toISOString().slice(0, 10));
    setOperatingSystem(g.operatingSystem);
    setPowerSource(g.powerSource);
    setConnectivity(g.connectivity || []);
    setTagsInput((g.tags || []).join(', '));
    setDescription(g.description || '');

    setCameraResolution(g.features?.cameraResolution || '');
    setStorageCapacity(g.features?.storageCapacity || '');
    setScreenSize(g.features?.screenSize || '');
    setWeightGrams(
      g.features?.weightGrams !== undefined ? String(g.features.weightGrams) : ''
    );
    setDimensions(g.features?.dimensions || '');
    setCompatibility(g.features?.compatibility || '');
    setBatteryLifeHours(
      g.features?.batteryLifeHours !== undefined ? String(g.features.batteryLifeHours) : ''
    );
  }, [sourceResponse, duplicateFromId, isEditMode]);

  const toggleConnectivity = (option: string) => {
    setConnectivity((prev) =>
      prev.includes(option) ? prev.filter((item) => item !== option) : [...prev, option]
    );
  };

  const handleCategoryChange = (nextCategory: GadgetCategory) => {
    setCategory(nextCategory);
    if (!sourceId && image.startsWith('/gadgets/')) {
      setImage(CATEGORY_FALLBACK_IMAGE[nextCategory]);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload: GadgetPayload = {
      name: name.trim(),
      price: Number(price),
      quantity: Number(quantity),
      image: image.trim() || CATEGORY_FALLBACK_IMAGE[category],
      brand: brand.trim(),
      modelNumber: modelNumber.trim().toUpperCase(),
      category,
      releaseDate,
      operatingSystem,
      powerSource,
      connectivity,
      tags: parsedTags,
      description: description.trim(),
      features: {
        cameraResolution: cameraResolution.trim(),
        storageCapacity: storageCapacity.trim(),
        screenSize: screenSize.trim(),
        weightGrams: weightGrams ? Number(weightGrams) : undefined,
        dimensions: dimensions.trim(),
        compatibility: compatibility.trim(),
        batteryLifeHours: batteryLifeHours ? Number(batteryLifeHours) : undefined,
      },
    };

    try {
      if (isEditMode && id) {
        await updateGadget({ id, body: payload }).unwrap();
        toast.success(`Updated "${payload.name}" specifications.`);
      } else {
        await createGadget(payload).unwrap();
        toast.success(
          duplicateFromId
            ? `Created variant "${payload.name}" in inventory.`
            : `Added "${payload.name}" to inventory.`
        );
      }
      navigate('/');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not save gadget.'));
    }
  };

  const isSaving = isCreating || isUpdating;

  if (sourceId && isFetchingSource) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-8 text-sm text-slate-600">
        Loading gadget specification sheet...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Inventory
          </Link>
          {duplicateFromId && !isEditMode && (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800">
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Creating variant from existing gadget
            </span>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Two Columns: Form Fields */}
        <div className="space-y-6 lg:col-span-2">
          {/* Section 1: Core Product Information */}
          <section className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="font-heading text-base font-semibold text-slate-900">
              Core Product Information
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Required inventory identity, pricing, and stock level.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="gadget-name" className="block text-sm font-medium text-slate-700">
                  Product Name *
                </label>
                <input
                  id="gadget-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Pixel 9 Pro Fold"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="gadget-brand" className="block text-sm font-medium text-slate-700">
                  Brand *
                </label>
                <input
                  id="gadget-brand"
                  type="text"
                  required
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="e.g. Google"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="gadget-model" className="block text-sm font-medium text-slate-700">
                  Unique Model Number *
                </label>
                <input
                  id="gadget-model"
                  type="text"
                  required
                  value={modelNumber}
                  onChange={(e) => setModelNumber(e.target.value.toUpperCase())}
                  placeholder="e.g. GOG-P9PF-256"
                  className="font-mono-num mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm uppercase text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="gadget-price" className="block text-sm font-medium text-slate-700">
                  Unit Price (USD) *
                </label>
                <input
                  id="gadget-price"
                  type="number"
                  required
                  min="0.01"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="999"
                  className="font-mono-num mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="gadget-qty" className="block text-sm font-medium text-slate-700">
                  Stock Quantity *
                </label>
                <input
                  id="gadget-qty"
                  type="number"
                  required
                  min="1"
                  step="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="font-mono-num mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="gadget-category" className="block text-sm font-medium text-slate-700">
                  Category *
                </label>
                <select
                  id="gadget-category"
                  value={category}
                  onChange={(e) => handleCategoryChange(e.target.value as GadgetCategory)}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                >
                  {GADGET_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="gadget-release" className="block text-sm font-medium text-slate-700">
                  Release Date *
                </label>
                <input
                  id="gadget-release"
                  type="date"
                  required
                  value={releaseDate}
                  onChange={(e) => setReleaseDate(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="gadget-image" className="block text-sm font-medium text-slate-700">
                  Product Image URL (ImgBB or direct link) *
                </label>
                <input
                  id="gadget-image"
                  type="text"
                  required
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://i.ibb.co/... or /gadgets/smartphone.svg"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-medium text-slate-500">Presets:</span>
                  {GADGET_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setImage(CATEGORY_FALLBACK_IMAGE[cat])}
                      className="cursor-pointer rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-600 hover:bg-slate-100"
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: Hardware, OS & Connectivity */}
          <section className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="font-heading text-base font-semibold text-slate-900">
              Platform & Connectivity
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="gadget-os" className="block text-sm font-medium text-slate-700">
                  Operating System
                </label>
                <select
                  id="gadget-os"
                  value={operatingSystem}
                  onChange={(e) => setOperatingSystem(e.target.value as OperatingSystemType)}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                >
                  {OPERATING_SYSTEMS.map((os) => (
                    <option key={os} value={os}>
                      {os}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="gadget-power" className="block text-sm font-medium text-slate-700">
                  Power Source
                </label>
                <select
                  id="gadget-power"
                  value={powerSource}
                  onChange={(e) => setPowerSource(e.target.value as PowerSourceType)}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                >
                  {POWER_SOURCES.map((ps) => (
                    <option key={ps} value={ps}>
                      {ps}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <span className="block text-sm font-medium text-slate-700">
                  Connectivity Interfaces
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {CONNECTIVITY_OPTIONS.map((opt) => {
                    const active = connectivity.includes(opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => toggleConnectivity(opt)}
                        className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="gadget-tags" className="block text-sm font-medium text-slate-700">
                  Tags (comma separated)
                </label>
                <input
                  id="gadget-tags"
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="flagship, titanium, fast-charge"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Section 3: Technical Specifications */}
          <section className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="font-heading text-base font-semibold text-slate-900">
              Technical Specifications
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="spec-camera" className="block text-sm font-medium text-slate-700">
                  Camera Resolution
                </label>
                <input
                  id="spec-camera"
                  type="text"
                  value={cameraResolution}
                  onChange={(e) => setCameraResolution(e.target.value)}
                  placeholder="e.g. 48MP Triple"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="spec-storage" className="block text-sm font-medium text-slate-700">
                  Storage Capacity
                </label>
                <input
                  id="spec-storage"
                  type="text"
                  value={storageCapacity}
                  onChange={(e) => setStorageCapacity(e.target.value)}
                  placeholder="e.g. 512GB"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="spec-screen" className="block text-sm font-medium text-slate-700">
                  Screen Size
                </label>
                <input
                  id="spec-screen"
                  type="text"
                  value={screenSize}
                  onChange={(e) => setScreenSize(e.target.value)}
                  placeholder="e.g. 6.7 inch"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="spec-weight" className="block text-sm font-medium text-slate-700">
                  Weight (grams)
                </label>
                <input
                  id="spec-weight"
                  type="number"
                  min="0"
                  value={weightGrams}
                  onChange={(e) => setWeightGrams(e.target.value)}
                  placeholder="e.g. 210"
                  className="font-mono-num mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="spec-dimensions" className="block text-sm font-medium text-slate-700">
                  Dimensions
                </label>
                <input
                  id="spec-dimensions"
                  type="text"
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                  placeholder="e.g. 159 x 76 x 8.1 mm"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="spec-battery" className="block text-sm font-medium text-slate-700">
                  Battery Life (hours)
                </label>
                <input
                  id="spec-battery"
                  type="number"
                  min="0"
                  value={batteryLifeHours}
                  onChange={(e) => setBatteryLifeHours(e.target.value)}
                  placeholder="e.g. 24"
                  className="font-mono-num mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="spec-compat" className="block text-sm font-medium text-slate-700">
                  Compatibility
                </label>
                <input
                  id="spec-compat"
                  type="text"
                  value={compatibility}
                  onChange={(e) => setCompatibility(e.target.value)}
                  placeholder="e.g. USB-C PD 3.1, Qi2 Wireless, Windows/macOS"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="spec-desc" className="block text-sm font-medium text-slate-700">
                  Notes / Description
                </label>
                <textarea
                  id="spec-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Summary of hardware highlights or bundle contents"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Live Preview & Submit */}
        <div className="space-y-4">
          <div className="sticky top-22 rounded-lg border border-slate-200 bg-white p-5">
            <h3 className="font-heading text-sm font-semibold text-slate-900">
              Inventory Card Preview
            </h3>
            <div className="mt-3 overflow-hidden rounded-lg border border-slate-200">
              <div className="aspect-[16/10] bg-slate-100">
                <GadgetImage
                  src={image}
                  alt={name || 'Gadget preview'}
                  category={category}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-3.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-slate-800">{brand || 'Brand'}</span>
                  <span className="font-mono-num rounded bg-slate-100 px-1.5 py-0.5 text-[11px]">
                    {modelNumber || 'MODEL-ID'}
                  </span>
                </div>
                <p className="font-heading mt-1 text-base font-semibold text-slate-900">
                  {name || 'Product Name'}
                </p>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="font-mono-num text-lg font-bold text-slate-900">
                    {formatCurrency(Number(price) || 0)}
                  </span>
                  <span className="font-mono-num text-xs font-semibold text-emerald-700">
                    {Number(quantity) || 0} units
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              <button
                type="submit"
                disabled={isSaving}
                className="cursor-pointer inline-flex w-full items-center justify-center gap-2 rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                {isSaving
                  ? 'Saving...'
                  : isEditMode
                  ? 'Save Changes'
                  : duplicateFromId
                  ? 'Create Variant'
                  : 'Add to Inventory'}
              </button>

              <Link
                to="/"
                className="inline-flex w-full items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </Link>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
