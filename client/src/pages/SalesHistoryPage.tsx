import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Calendar, RefreshCw, Search } from 'lucide-react';
import { useGetSalesHistoryQuery } from '../redux/features/sale/saleApi';
import { useAppSelector } from '../redux/hooks';
import { SalesPeriod } from '../types';
import { formatCurrency, formatDateShort } from '../utils/constants';

const PERIOD_OPTIONS: Array<{ value: SalesPeriod; label: string; description: string }> = [
  { value: 'daily', label: 'Daily', description: 'Transactions recorded today' },
  { value: 'weekly', label: 'Weekly', description: 'Transactions from the last 7 days' },
  { value: 'monthly', label: 'Monthly', description: 'Transactions in the current month' },
  { value: 'yearly', label: 'Yearly', description: 'Transactions in the current year' },
];

export function SalesHistoryPage() {
  const user = useAppSelector((state) => state.auth.user);
  const [period, setPeriod] = useState<SalesPeriod>('monthly');
  const [searchTerm, setSearchTerm] = useState('');

  const {
    data: historyResponse,
    isLoading,
    isFetching,
    refetch,
  } = useGetSalesHistoryQuery(period);

  const history = historyResponse?.data;

  const filteredSales = useMemo(() => {
    const list = history?.sales || [];
    if (!searchTerm.trim()) return list;
    const q = searchTerm.trim().toLowerCase();
    return list.filter(
      (sale) =>
        sale.buyerName.toLowerCase().includes(q) ||
        sale.contactNumber.toLowerCase().includes(q) ||
        sale.items.some(
          (item) =>
            item.name.toLowerCase().includes(q) ||
            item.modelNumber.toLowerCase().includes(q)
        )
    );
  }, [history, searchTerm]);

  const activePeriodMeta = PERIOD_OPTIONS.find((p) => p.value === period)!;

  return (
    <div className="space-y-5">
      {/* Period Selector & Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4">
        <div>
          <div className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-1">
            {PERIOD_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setPeriod(option.value)}
                className={`cursor-pointer rounded px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  period === option.value
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            {activePeriodMeta.description} ({user?.role === 'manager' ? 'All store sales' : 'Your recorded sales'})
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          {isFetching ? 'Updating...' : 'Refresh'}
        </button>
      </div>

      {/* Period Summary KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">
            {activePeriodMeta.label} Revenue
          </p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-emerald-700">
            {formatCurrency(history?.summary.totalRevenue || 0)}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Units Sold</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-slate-900">
            {history?.summary.totalUnits || 0}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Transactions</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-slate-900">
            {history?.summary.totalOrders || 0}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-500">Avg Order Value</p>
          <p className="font-mono-num mt-1 text-2xl font-bold text-slate-900">
            {formatCurrency(history?.summary.averageOrderValue || 0)}
          </p>
        </div>
      </div>

      {/* Revenue Chart */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-base font-semibold text-slate-900">
              {activePeriodMeta.label} Revenue Breakdown
            </h2>
            <p className="text-xs text-slate-500">
              Sales revenue trend across {period} intervals
            </p>
          </div>
          <Calendar className="h-4 w-4 text-slate-400" aria-hidden="true" />
        </div>

        <div className="mt-4 h-68 w-full">
          {isLoading ? (
            <div className="h-full w-full animate-pulse rounded bg-slate-100" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={history?.chartData || []}
                margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: '#475569' }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip
                  formatter={(value: number) => [formatCurrency(value), 'Revenue']}
                  contentStyle={{
                    borderRadius: '6px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="revenue" fill="#059669" radius={[4, 4, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      {/* Transactions Ledger */}
      <section className="rounded-lg border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <h2 className="font-heading text-base font-semibold text-slate-900">
            Transactions ({filteredSales.length})
          </h2>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search buyer, phone, or gadget"
              className="w-full rounded-md border border-slate-300 py-1.5 pl-9 pr-3 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="p-8 text-sm text-slate-500">Loading sales records...</div>
        ) : filteredSales.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-600">
            No sales transactions found for the selected {period} timeframe.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="px-5 py-3">Selling Date</th>
                  <th className="px-5 py-3">Buyer</th>
                  <th className="px-5 py-3">Gadgets Sold</th>
                  <th className="px-5 py-3 text-right">Units</th>
                  <th className="px-5 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSales.map((sale) => (
                  <tr key={sale._id} className="align-top hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-700">
                      {formatDateShort(sale.sellingDate)}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{sale.buyerName}</p>
                      <p className="font-mono-num text-xs text-slate-500">
                        {sale.contactNumber}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <ul className="space-y-1">
                        {sale.items.map((item, idx) => (
                          <li key={`${sale._id}-${idx}`} className="text-xs text-slate-700">
                            <span className="font-medium text-slate-900">{item.name}</span>{' '}
                            <span className="font-mono-num text-slate-500">
                              ({item.modelNumber}) x {item.quantity} @ {formatCurrency(item.unitPrice)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="font-mono-num px-5 py-3.5 text-right font-medium text-slate-800">
                      {sale.totalUnits}
                    </td>
                    <td className="font-mono-num px-5 py-3.5 text-right font-bold text-emerald-700">
                      {formatCurrency(sale.totalAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
