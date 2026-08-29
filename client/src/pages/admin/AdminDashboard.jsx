import { useEffect, useState } from 'react';
import { Users, Building2, CheckCircle2, Clock, Home, KeyRound, MessageSquare, UserCog } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend } from 'recharts';
import { adminService } from '../../services/adminService';
import { TableSkeleton } from '../../components/common/LoadingSkeleton';

const COLORS = ['#B8863B', '#64785F', '#AE4B3C', '#5B6572', '#D1A254', '#7C9176', '#C4695A', '#1B2430'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.dashboard().then(setData).finally(() => setLoading(false));
  }, []);

  const stats = data?.stats;
  const charts = data?.charts;

  const statCards = [
    { icon: Users, label: 'Total Users', value: stats?.totalUsers },
    { icon: UserCog, label: 'Total Owners', value: stats?.totalOwners },
    { icon: Building2, label: 'Total Properties', value: stats?.totalProperties },
    { icon: CheckCircle2, label: 'Approved Properties', value: stats?.approvedProperties },
    { icon: Clock, label: 'Pending Properties', value: stats?.pendingProperties },
    { icon: Home, label: 'Sold Properties', value: stats?.soldProperties },
    { icon: KeyRound, label: 'Rented Properties', value: stats?.rentedProperties },
    { icon: MessageSquare, label: 'Total Inquiries', value: stats?.totalInquiries },
  ];

  return (
    <div>
      <h1 className="section-heading">Admin Dashboard</h1>
      <p className="mt-1 text-sm text-ink-light">Platform-wide overview and analytics.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {statCards.map(({ icon: Icon, label, value }) => (
          <div key={label} className="card p-4">
            <Icon className="h-4 w-4 text-brass" />
            <p className="mt-2 font-display text-2xl text-ink dark:text-ivory">{loading ? '–' : value ?? 0}</p>
            <p className="text-xs text-ink-light">{label}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="mt-8">
          <TableSkeleton rows={6} cols={3} />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ChartCard title="Properties by type">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={charts?.propertiesByType || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="currentColor" opacity={0.6} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="currentColor" opacity={0.6} />
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', fontSize: 12 }} />
                <Bar dataKey="count" fill="#B8863B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Properties by city">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={charts?.propertiesByCity || []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} stroke="currentColor" opacity={0.6} />
                <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 11 }} stroke="currentColor" opacity={0.6} />
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', fontSize: 12 }} />
                <Bar dataKey="count" fill="#64785F" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Listings by month">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={charts?.listingsByMonth || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="currentColor" opacity={0.6} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="currentColor" opacity={0.6} />
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', fontSize: 12 }} />
                <Line type="monotone" dataKey="count" stroke="#B8863B" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Approved vs Pending">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={charts?.approvedVsPending || []} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                  {(charts?.approvedVsPending || []).map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="User registrations" className="lg:col-span-2">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={charts?.userRegistrations || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="currentColor" opacity={0.6} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="currentColor" opacity={0.6} />
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', fontSize: 12 }} />
                <Line type="monotone" dataKey="count" stroke="#64785F" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      )}
    </div>
  );
}

function ChartCard({ title, children, className = '' }) {
  return (
    <div className={`card p-5 ${className}`}>
      <p className="mb-2 font-display text-base text-ink dark:text-ivory">{title}</p>
      <div className="text-ink dark:text-ivory">{children}</div>
    </div>
  );
}
