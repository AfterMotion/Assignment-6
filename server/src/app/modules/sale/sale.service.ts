import { Types } from 'mongoose';
import { AppError } from '../../errors/AppError';
import { UserRole } from '../auth/auth.interface';
import { Gadget } from '../gadget/gadget.model';
import { ISaleItem, SalesPeriod } from './sale.interface';
import { Sale } from './sale.model';

interface CreateSaleItemInput {
  gadgetId: string;
  quantity: number;
}

interface CreateSaleInput {
  buyerName: string;
  contactNumber: string;
  sellingDate: string;
  items: CreateSaleItemInput[];
}

function getPeriodWindow(period: SalesPeriod): { start: Date; end: Date } {
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);

  const start = new Date(now);
  start.setHours(0, 0, 0, 0);

  if (period === 'daily') {
    return { start, end };
  }

  if (period === 'weekly') {
    start.setDate(start.getDate() - 6);
    return { start, end };
  }

  if (period === 'monthly') {
    start.setDate(1);
    return { start, end };
  }

  // yearly
  start.setMonth(0, 1);
  return { start, end };
}

function buildChartBuckets(
  sales: Array<{ sellingDate: Date; totalAmount: number; totalUnits: number }>,
  period: SalesPeriod
) {
  const now = new Date();

  if (period === 'daily') {
    // Last 7 days daily breakdown so user sees today alongside recent daily trend
    const buckets = new Map<string, { label: string; revenue: number; units: number; orders: number }>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      buckets.set(key, { label, revenue: 0, units: 0, orders: 0 });
    }
    for (const s of sales) {
      const key = new Date(s.sellingDate).toISOString().slice(0, 10);
      const bucket = buckets.get(key);
      if (bucket) {
        bucket.revenue = Number((bucket.revenue + s.totalAmount).toFixed(2));
        bucket.units += s.totalUnits;
        bucket.orders += 1;
      }
    }
    return Array.from(buckets.values());
  }

  if (period === 'weekly') {
    // Last 6 weeks breakdown
    const buckets: Array<{ label: string; start: Date; end: Date; revenue: number; units: number; orders: number }> = [];
    for (let w = 5; w >= 0; w--) {
      const weekEnd = new Date(now);
      weekEnd.setDate(weekEnd.getDate() - w * 7);
      weekEnd.setHours(23, 59, 59, 999);
      const weekStart = new Date(weekEnd);
      weekStart.setDate(weekStart.getDate() - 6);
      weekStart.setHours(0, 0, 0, 0);

      const label = `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
      buckets.push({ label, start: weekStart, end: weekEnd, revenue: 0, units: 0, orders: 0 });
    }

    for (const s of sales) {
      const dt = new Date(s.sellingDate);
      const match = buckets.find((b) => dt >= b.start && dt <= b.end);
      if (match) {
        match.revenue = Number((match.revenue + s.totalAmount).toFixed(2));
        match.units += s.totalUnits;
        match.orders += 1;
      }
    }

    return buckets.map(({ label, revenue, units, orders }) => ({ label, revenue, units, orders }));
  }

  if (period === 'monthly') {
    // 12 months of current year
    const year = now.getFullYear();
    const months = Array.from({ length: 12 }, (_, idx) => {
      const d = new Date(year, idx, 1);
      return {
        label: d.toLocaleDateString('en-US', { month: 'short' }),
        month: idx,
        year,
        revenue: 0,
        units: 0,
        orders: 0,
      };
    });

    for (const s of sales) {
      const dt = new Date(s.sellingDate);
      if (dt.getFullYear() === year) {
        const m = months[dt.getMonth()];
        m.revenue = Number((m.revenue + s.totalAmount).toFixed(2));
        m.units += s.totalUnits;
        m.orders += 1;
      }
    }

    return months.map(({ label, revenue, units, orders }) => ({ label, revenue, units, orders }));
  }

  // yearly: last 4 years up to current year
  const currentYear = now.getFullYear();
  const years = new Map<number, { label: string; revenue: number; units: number; orders: number }>();
  for (let y = currentYear - 3; y <= currentYear; y++) {
    years.set(y, { label: String(y), revenue: 0, units: 0, orders: 0 });
  }
  for (const s of sales) {
    const y = new Date(s.sellingDate).getFullYear();
    const bucket = years.get(y);
    if (bucket) {
      bucket.revenue = Number((bucket.revenue + s.totalAmount).toFixed(2));
      bucket.units += s.totalUnits;
      bucket.orders += 1;
    }
  }
  return Array.from(years.values());
}

export const SaleService = {
  async createSale(payload: CreateSaleInput, userId: string, role: UserRole) {
    // Merge duplicate gadgetId lines safely if any
    const requestedMap = new Map<string, number>();
    for (const item of payload.items) {
      const current = requestedMap.get(item.gadgetId) || 0;
      requestedMap.set(item.gadgetId, current + item.quantity);
    }

    const saleItems: ISaleItem[] = [];
    const stockUpdates: Array<{
      gadgetId: Types.ObjectId;
      name: string;
      remainingQuantity: number;
      removed: boolean;
    }> = [];

    let totalAmount = 0;
    let totalUnits = 0;

    // First pass: validate existence, ownership, and stock
    const gadgetDocs = [];
    for (const [gadgetId, qty] of requestedMap.entries()) {
      const gadget = await Gadget.findById(gadgetId);
      if (!gadget) {
        throw new AppError(404, `One of the gadgets in your cart is no longer available in inventory.`);
      }

      if (role !== 'manager' && gadget.createdBy.toString() !== userId) {
        throw new AppError(403, `You do not have permission to sell "${gadget.name}".`);
      }

      if (qty > gadget.quantity) {
        throw new AppError(
          400,
          `Requested quantity (${qty}) for "${gadget.name}" exceeds available stock (${gadget.quantity}).`
        );
      }

      gadgetDocs.push({ gadget, qty });
    }

    // Second pass: apply stock updates and remove gadgets whose quantity reaches zero
    for (const { gadget, qty } of gadgetDocs) {
      const subtotal = Number((gadget.price * qty).toFixed(2));
      totalAmount = Number((totalAmount + subtotal).toFixed(2));
      totalUnits += qty;

      saleItems.push({
        gadgetId: gadget._id,
        name: gadget.name,
        brand: gadget.brand,
        modelNumber: gadget.modelNumber,
        category: gadget.category,
        image: gadget.image,
        unitPrice: gadget.price,
        quantity: qty,
        subtotal,
      });

      const remaining = gadget.quantity - qty;
      if (remaining <= 0) {
        await Gadget.findByIdAndDelete(gadget._id);
        stockUpdates.push({
          gadgetId: gadget._id,
          name: gadget.name,
          remainingQuantity: 0,
          removed: true,
        });
      } else {
        await Gadget.findByIdAndUpdate(gadget._id, { quantity: remaining });
        stockUpdates.push({
          gadgetId: gadget._id,
          name: gadget.name,
          remainingQuantity: remaining,
          removed: false,
        });
      }
    }

    const sale = await Sale.create({
      buyerName: payload.buyerName.trim(),
      contactNumber: payload.contactNumber.trim(),
      sellingDate: new Date(payload.sellingDate),
      items: saleItems,
      totalAmount,
      totalUnits,
      soldBy: new Types.ObjectId(userId),
    });

    const populatedSale = await sale.populate('soldBy', 'name email role');

    return {
      sale: populatedSale,
      removedFromInventory: stockUpdates.filter((u) => u.removed).map((u) => u.name),
      stockUpdates,
    };
  },

  async getSalesHistory(period: SalesPeriod, userId: string, role: UserRole) {
    const baseFilter: Record<string, unknown> = {};
    if (role !== 'manager') {
      baseFilter.soldBy = new Types.ObjectId(userId);
    }

    const allSales = await Sale.find(baseFilter)
      .populate('soldBy', 'name email role')
      .sort({ sellingDate: -1, createdAt: -1 });

    const { start, end } = getPeriodWindow(period);
    const periodSales = allSales.filter((sale) => {
      const dt = new Date(sale.sellingDate);
      return dt >= start && dt <= end;
    });

    const totalRevenue = Number(
      periodSales.reduce((acc, s) => acc + s.totalAmount, 0).toFixed(2)
    );
    const totalUnits = periodSales.reduce((acc, s) => acc + s.totalUnits, 0);
    const totalOrders = periodSales.length;
    const averageOrderValue =
      totalOrders > 0 ? Number((totalRevenue / totalOrders).toFixed(2)) : 0;

    const chartData = buildChartBuckets(allSales, period);

    return {
      period,
      summary: {
        totalRevenue,
        totalUnits,
        totalOrders,
        averageOrderValue,
      },
      chartData,
      sales: periodSales,
      allSalesCount: allSales.length,
    };
  },
};
