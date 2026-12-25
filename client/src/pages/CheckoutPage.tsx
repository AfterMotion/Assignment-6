import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ReceiptText,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { GadgetImage } from '../components/common/GadgetImage';
import {
  clearCart,
  decrementQuantity,
  incrementQuantity,
  removeFromCart,
  setItemQuantity,
  syncCartWithInventory,
} from '../redux/features/cart/cartSlice';
import { useGetGadgetsQuery } from '../redux/features/gadget/gadgetApi';
import { useCreateSaleMutation } from '../redux/features/sale/saleApi';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { CreateSaleResult } from '../types';
import { formatCurrency, formatDateShort, getApiErrorMessage } from '../utils/constants';

export function CheckoutPage() {
  const cartItems = useAppSelector((state) => state.cart.items);
  const dispatch = useAppDispatch();

  const { data: gadgetsResponse } = useGetGadgetsQuery();
  const [createSale, { isLoading: isSubmitting }] = useCreateSaleMutation();

  const [buyerName, setBuyerName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [sellingDate, setSellingDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [receipt, setReceipt] = useState<CreateSaleResult | null>(null);

  useEffect(() => {
    if (gadgetsResponse?.data) {
      dispatch(syncCartWithInventory(gadgetsResponse.data));
    }
  }, [gadgetsResponse, dispatch]);

  const totals = useMemo(() => {
    const totalUnits = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    return { totalUnits, totalAmount };
  }, [cartItems]);

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    try {
      const response = await createSale({
        buyerName: buyerName.trim(),
        contactNumber: contactNumber.trim(),
        sellingDate,
        items: cartItems.map((item) => ({
          gadgetId: item.gadgetId,
          quantity: item.quantity,
        })),
      }).unwrap();

      setReceipt(response.data);
      dispatch(clearCart());
      setBuyerName('');
      setContactNumber('');
      toast.success('Sale completed and inventory updated.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Checkout failed. Please review stock limits.'));
    }
  };

  if (receipt) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="rounded-lg border border-emerald-200 bg-white p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" aria-hidden="true" />
            <div>
              <h2 className="font-heading text-xl font-semibold text-slate-900">
                Sale Completed Successfully
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Transaction recorded for {receipt.sale.buyerName} on{' '}
                {formatDateShort(receipt.sale.sellingDate)}.
              </p>
            </div>
          </div>

          {receipt.removedFromInventory.length > 0 && (
            <div className="mt-4 flex items-start gap-2.5 rounded-md border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">Stock depleted and removed from inventory:</p>
                <p className="mt-0.5 text-xs">
                  {receipt.removedFromInventory.join(', ')}
                </p>
              </div>
            </div>
          )}

          <div className="mt-6 rounded-md border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap justify-between gap-4 border-b border-slate-200 pb-3 text-xs text-slate-600">
              <div>
                <span className="block font-semibold text-slate-800">Buyer</span>
                <span>{receipt.sale.buyerName}</span>
              </div>
              <div>
                <span className="block font-semibold text-slate-800">Contact</span>
                <span className="font-mono-num">{receipt.sale.contactNumber}</span>
              </div>
              <div>
                <span className="block font-semibold text-slate-800">Date</span>
                <span>{formatDateShort(receipt.sale.sellingDate)}</span>
              </div>
              <div>
                <span className="block font-semibold text-slate-800">Total Units</span>
                <span className="font-mono-num">{receipt.sale.totalUnits}</span>
              </div>
            </div>

            <div className="mt-3 divide-y divide-slate-200">
              {receipt.sale.items.map((item) => (
                <div
                  key={item.gadgetId}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <div>
                    <p className="font-medium text-slate-900">{item.name}</p>
                    <p className="font-mono-num text-xs text-slate-500">
                      {item.modelNumber} | {item.quantity} x {formatCurrency(item.unitPrice)}
                    </p>
                  </div>
                  <span className="font-mono-num font-semibold text-slate-900">
                    {formatCurrency(item.subtotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-slate-300 pt-3">
              <span className="font-heading text-sm font-semibold text-slate-900">
                Total Paid
              </span>
              <span className="font-mono-num text-xl font-bold text-emerald-700">
                {formatCurrency(receipt.sale.totalAmount)}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Return to Inventory
            </Link>
            <Link
              to="/sales"
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <ReceiptText className="h-4 w-4" aria-hidden="true" />
              View Sales History
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
        <ShoppingBag className="h-10 w-10 text-slate-400" aria-hidden="true" />
        <h2 className="font-heading mt-3 text-base font-semibold text-slate-900">
          Your checkout cart is empty
        </h2>
        <p className="mt-1 max-w-md text-sm text-slate-600">
          Select electric gadgets from the inventory dashboard using "Add to Cart" to prepare a sale transaction.
        </p>
        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Browse Inventory
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Continue Selecting Gadgets
        </Link>
        <button
          type="button"
          onClick={() => dispatch(clearCart())}
          className="cursor-pointer text-xs font-semibold text-red-600 hover:text-red-700"
        >
          Clear All Items
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Cart Items List */}
        <section className="space-y-3 lg:col-span-2" aria-label="Cart summary">
          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h2 className="font-heading text-base font-semibold text-slate-900">
                Cart Contents ({cartItems.length} {cartItems.length === 1 ? 'product' : 'products'})
              </h2>
            </div>

            <div className="divide-y divide-slate-200">
              {cartItems.map((item) => {
                const reachesZero = item.quantity >= item.availableStock;
                return (
                  <div
                    key={item.gadgetId}
                    className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                  >
                    <div className="flex items-center gap-3.5">
                      <GadgetImage
                        src={item.image}
                        alt={item.name}
                        category={item.category}
                        className="h-16 w-20 shrink-0 rounded border border-slate-200 bg-slate-100 object-cover"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-slate-600">
                            {item.brand}
                          </span>
                          <span className="font-mono-num rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-700">
                            {item.modelNumber}
                          </span>
                        </div>
                        <h3 className="font-heading mt-0.5 text-sm font-semibold text-slate-900">
                          {item.name}
                        </h3>
                        <p className="font-mono-num mt-1 text-xs text-slate-600">
                          Unit price: {formatCurrency(item.price)} | Available stock:{' '}
                          <span className="font-semibold text-slate-900">
                            {item.availableStock}
                          </span>
                        </p>
                        {reachesZero && (
                          <p className="mt-1 text-[11px] font-medium text-amber-700">
                            Selling full stock will remove this item from inventory.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      {/* Quantity Stepper */}
                      <div className="flex items-center rounded-md border border-slate-300 bg-white">
                        <button
                          type="button"
                          onClick={() => dispatch(decrementQuantity(item.gadgetId))}
                          disabled={item.quantity <= 1}
                          aria-label={`Decrease quantity for ${item.name}`}
                          className="cursor-pointer p-2 text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={item.availableStock}
                          value={item.quantity}
                          aria-label={`Quantity for ${item.name}`}
                          onChange={(e) =>
                            dispatch(
                              setItemQuantity({
                                gadgetId: item.gadgetId,
                                quantity: Number(e.target.value),
                              })
                            )
                          }
                          className="font-mono-num w-12 border-x border-slate-200 py-1.5 text-center text-sm font-semibold text-slate-900 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => dispatch(incrementQuantity(item.gadgetId))}
                          disabled={item.quantity >= item.availableStock}
                          aria-label={`Increase quantity for ${item.name}`}
                          className="cursor-pointer p-2 text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="min-w-22 text-right">
                        <p className="font-mono-num text-sm font-bold text-slate-900">
                          {formatCurrency(item.price * item.quantity)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => dispatch(removeFromCart(item.gadgetId))}
                        aria-label={`Remove ${item.name} from cart`}
                        className="cursor-pointer rounded-md border border-slate-200 p-2 text-red-600 transition-colors hover:border-red-200 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right: Buyer Information & Sale Summary */}
        <aside>
          <form
            onSubmit={handleCheckout}
            className="sticky top-22 rounded-lg border border-slate-200 bg-white p-5 sm:p-6"
          >
            <h2 className="font-heading text-base font-semibold text-slate-900">
              Sale Transaction Details
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Enter buyer record to finalize checkout and update stock.
            </p>

            <div className="mt-4 space-y-3.5">
              <div>
                <label htmlFor="buyer-name" className="block text-sm font-medium text-slate-700">
                  Buyer Name *
                </label>
                <input
                  id="buyer-name"
                  type="text"
                  required
                  minLength={2}
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="e.g. Mahmudul Hasan"
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="buyer-contact" className="block text-sm font-medium text-slate-700">
                  Contact Number *
                </label>
                <input
                  id="buyer-contact"
                  type="tel"
                  required
                  minLength={6}
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  placeholder="e.g. +8801712345678"
                  className="font-mono-num mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="selling-date" className="block text-sm font-medium text-slate-700">
                  Selling Date *
                </label>
                <input
                  id="selling-date"
                  type="date"
                  required
                  value={sellingDate}
                  onChange={(e) => setSellingDate(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Products</span>
                <span className="font-mono-num font-medium text-slate-900">
                  {cartItems.length}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Total Units</span>
                <span className="font-mono-num font-medium text-slate-900">
                  {totals.totalUnits}
                </span>
              </div>
              <div className="flex items-baseline justify-between border-t border-slate-200 pt-2.5">
                <span className="font-heading font-semibold text-slate-900">Total Amount</span>
                <span className="font-mono-num text-xl font-bold text-emerald-700">
                  {formatCurrency(totals.totalAmount)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="cursor-pointer mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {isSubmitting ? 'Completing Sale...' : 'Complete Sale'}
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
