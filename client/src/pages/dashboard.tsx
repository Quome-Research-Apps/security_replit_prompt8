import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Building2,
  Users,
  DollarSign,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Home,
} from "lucide-react";
import { formatCurrency, formatDate, getStatusColor, getPropertyTypeLabel } from "@/lib/utils";
import type { Property, Tenant, Lease, Transaction } from "@shared/schema";
import { Link } from "wouter";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

interface DashboardStats {
  totalProperties: number;
  totalUnits: number;
  totalTenants: number;
  activeLeases: number;
  portfolioValue: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  netCashFlow: number;
  occupancyRate: number;
}

function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  trendValue,
  loading,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  trend?: "up" | "down";
  trendValue?: string;
  loading?: boolean;
}) {
  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-10 w-10 rounded-lg" />
            <Skeleton className="h-4 w-16" />
          </div>
          <div className="mt-4">
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-4 w-20 mt-1" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Icon className="h-5 w-5 text-primary" />
          </div>
          {trend && trendValue && (
            <div
              className={`flex items-center gap-1 text-sm font-medium ${
                trend === "up" ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
              }`}
            >
              {trend === "up" ? (
                <ArrowUpRight className="h-4 w-4" />
              ) : (
                <ArrowDownRight className="h-4 w-4" />
              )}
              {trendValue}
            </div>
          )}
        </div>
        <div className="mt-4">
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-sm text-muted-foreground">{title}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function RecentProperties({ properties, loading }: { properties: Property[]; loading: boolean }) {
  if (loading) {
    return (
      <Card className="col-span-2">
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle className="text-lg font-semibold">Recent Properties</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-12 w-12 rounded-lg" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24 mt-1" />
                </div>
                <Skeleton className="h-6 w-16" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (properties.length === 0) {
    return (
      <Card className="col-span-2">
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle className="text-lg font-semibold">Recent Properties</CardTitle>
          <Link
            href="/properties"
            className="text-sm text-primary hover:underline"
            data-testid="link-view-all-properties"
          >
            View All
          </Link>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Building2 className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="mt-4 font-semibold">No properties yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Add your first property to get started
            </p>
            <Link
              href="/properties"
              className="mt-4 text-sm font-medium text-primary hover:underline"
              data-testid="link-add-first-property"
            >
              Add Property
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="col-span-2">
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle className="text-lg font-semibold">Recent Properties</CardTitle>
        <Link
          href="/properties"
          className="text-sm text-primary hover:underline"
          data-testid="link-view-all-properties"
        >
          View All
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {properties.slice(0, 5).map((property) => (
            <Link
              key={property.id}
              href={`/properties`}
              className="flex items-center gap-4 p-2 -mx-2 rounded-lg hover-elevate cursor-pointer"
              data-testid={`property-item-${property.id}`}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Home className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{property.name}</p>
                <p className="text-sm text-muted-foreground truncate">
                  {property.city}, {property.state}
                </p>
              </div>
              <div className="text-right">
                <p className="font-medium">{formatCurrency(property.currentValue || property.purchasePrice)}</p>
                <Badge variant="secondary" className="text-xs">
                  {getPropertyTypeLabel(property.propertyType)}
                </Badge>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function RecentTransactions({ transactions, loading }: { transactions: Transaction[]; loading: boolean }) {
  if (loading) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle className="text-lg font-semibold">Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-9 w-9 rounded-full" />
                  <div>
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-16 mt-1" />
                  </div>
                </div>
                <Skeleton className="h-5 w-16" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (transactions.length === 0) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle className="text-lg font-semibold">Recent Transactions</CardTitle>
          <Link
            href="/finances"
            className="text-sm text-primary hover:underline"
            data-testid="link-view-all-transactions"
          >
            View All
          </Link>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <DollarSign className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="mt-3 font-medium">No transactions yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Track your income and expenses
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle className="text-lg font-semibold">Recent Transactions</CardTitle>
        <Link
          href="/finances"
          className="text-sm text-primary hover:underline"
          data-testid="link-view-all-transactions"
        >
          View All
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {transactions.slice(0, 5).map((tx) => (
            <div key={tx.id} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full ${
                    tx.type === "income"
                      ? "bg-emerald-500/10"
                      : "bg-red-500/10"
                  }`}
                >
                  {tx.type === "income" ? (
                    <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-600 dark:text-red-400" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-sm">{tx.description || tx.category}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(tx.date)}</p>
                </div>
              </div>
              <p
                className={`font-semibold ${
                  tx.type === "income"
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {tx.type === "income" ? "+" : "-"}
                {formatCurrency(tx.amount)}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function UpcomingLeases({ leases, loading }: { leases: (Lease & { property?: Property; tenant?: Tenant })[]; loading: boolean }) {
  if (loading) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle className="text-lg font-semibold">Upcoming Lease Expirations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-9 w-9 rounded-full" />
                  <div>
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-3 w-20 mt-1" />
                  </div>
                </div>
                <Skeleton className="h-5 w-20" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const now = new Date();
  const threeMonthsFromNow = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
  const upcomingLeases = leases
    .filter((lease) => {
      const endDate = new Date(lease.endDate);
      return endDate >= now && endDate <= threeMonthsFromNow && lease.status === "active";
    })
    .sort((a, b) => new Date(a.endDate).getTime() - new Date(b.endDate).getTime());

  if (upcomingLeases.length === 0) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle className="text-lg font-semibold">Upcoming Lease Expirations</CardTitle>
          <Link
            href="/leases"
            className="text-sm text-primary hover:underline"
            data-testid="link-view-all-leases"
          >
            View All
          </Link>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <Calendar className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="mt-3 font-medium">No upcoming expirations</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              All leases are in good standing
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle className="text-lg font-semibold">Upcoming Lease Expirations</CardTitle>
        <Link
          href="/leases"
          className="text-sm text-primary hover:underline"
          data-testid="link-view-all-leases"
        >
          View All
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {upcomingLeases.slice(0, 5).map((lease) => {
            const daysUntilExpiry = Math.ceil(
              (new Date(lease.endDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
            );
            return (
              <div key={lease.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-500/10">
                    <Calendar className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Unit {lease.unitNumber || "N/A"}</p>
                    <p className="text-xs text-muted-foreground">
                      Expires {formatDate(lease.endDate)}
                    </p>
                  </div>
                </div>
                <Badge
                  variant="secondary"
                  className={
                    daysUntilExpiry <= 30
                      ? "bg-red-500/10 text-red-600 dark:text-red-400"
                      : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  }
                >
                  {daysUntilExpiry} days
                </Badge>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

function CashFlowChart({ transactions, loading }: { transactions: Transaction[]; loading: boolean }) {
  if (loading) {
    return (
      <Card className="col-span-2">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Cash Flow Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[300px] w-full" />
        </CardContent>
      </Card>
    );
  }

  const monthlyData: Record<string, { income: number; expenses: number }> = {};
  const now = new Date();
  
  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = date.toLocaleString("default", { month: "short" });
    monthlyData[key] = { income: 0, expenses: 0 };
  }

  transactions.forEach((tx) => {
    const date = new Date(tx.date);
    const key = date.toLocaleString("default", { month: "short" });
    if (monthlyData[key]) {
      const amount = parseFloat(tx.amount as string);
      if (tx.type === "income") {
        monthlyData[key].income += amount;
      } else {
        monthlyData[key].expenses += amount;
      }
    }
  });

  const chartData = Object.entries(monthlyData).map(([month, data]) => ({
    month,
    income: data.income,
    expenses: data.expenses,
    net: data.income - data.expenses,
  }));

  if (transactions.length === 0) {
    return (
      <Card className="col-span-2">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Cash Flow Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center h-[300px] text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <TrendingUp className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="mt-4 font-semibold">No financial data yet</h3>
            <p className="mt-1 text-sm text-muted-foreground max-w-sm">
              Add transactions to see your cash flow trends over time
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="col-span-2">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Cash Flow Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis dataKey="month" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
            <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(value) => `$${value / 1000}k`} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
              }}
              labelStyle={{ color: 'hsl(var(--foreground))' }}
              formatter={(value: number) => formatCurrency(value)}
            />
            <Bar dataKey="income" name="Income" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
            <Bar dataKey="expenses" name="Expenses" fill="hsl(var(--chart-5))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { data: properties = [], isLoading: propertiesLoading } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
  });

  const { data: tenants = [], isLoading: tenantsLoading } = useQuery<Tenant[]>({
    queryKey: ["/api/tenants"],
  });

  const { data: leases = [], isLoading: leasesLoading } = useQuery<Lease[]>({
    queryKey: ["/api/leases"],
  });

  const { data: transactions = [], isLoading: transactionsLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const loading = propertiesLoading || tenantsLoading || leasesLoading || transactionsLoading;

  const stats: DashboardStats = {
    totalProperties: properties.length,
    totalUnits: properties.reduce((sum, p) => sum + p.units, 0),
    totalTenants: tenants.length,
    activeLeases: leases.filter((l) => l.status === "active").length,
    portfolioValue: properties.reduce(
      (sum, p) => sum + parseFloat((p.currentValue || p.purchasePrice) as string),
      0
    ),
    monthlyIncome: transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + parseFloat(t.amount as string), 0) / 6,
    monthlyExpenses: transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + parseFloat(t.amount as string), 0) / 6,
    netCashFlow: 0,
    occupancyRate: properties.length > 0 
      ? (leases.filter((l) => l.status === "active").length / properties.reduce((sum, p) => sum + p.units, 0)) * 100
      : 0,
  };
  stats.netCashFlow = stats.monthlyIncome - stats.monthlyExpenses;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back. Here's an overview of your portfolio.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Properties"
          value={stats.totalProperties.toString()}
          icon={Building2}
          loading={loading}
        />
        <StatCard
          title="Portfolio Value"
          value={formatCurrency(stats.portfolioValue)}
          icon={TrendingUp}
          loading={loading}
        />
        <StatCard
          title="Monthly Cash Flow"
          value={formatCurrency(stats.netCashFlow)}
          icon={DollarSign}
          trend={stats.netCashFlow >= 0 ? "up" : "down"}
          trendValue={stats.netCashFlow >= 0 ? "Positive" : "Negative"}
          loading={loading}
        />
        <StatCard
          title="Occupancy Rate"
          value={`${stats.occupancyRate.toFixed(0)}%`}
          icon={Users}
          loading={loading}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <RecentProperties properties={properties} loading={propertiesLoading} />
        <RecentTransactions transactions={transactions} loading={transactionsLoading} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <CashFlowChart transactions={transactions} loading={transactionsLoading} />
        <UpcomingLeases leases={leases} loading={leasesLoading} />
      </div>
    </div>
  );
}
