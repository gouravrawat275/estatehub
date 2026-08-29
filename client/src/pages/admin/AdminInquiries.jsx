import { useEffect, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { inquiryService } from '../../services/inquiryService';
import { TableSkeleton } from '../../components/common/LoadingSkeleton';
import EmptyState from '../../components/common/EmptyState';
import { StatusBadge } from '../../components/common/Badges';
import { formatDate } from '../../utils/formatters';

export default function AdminInquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    inquiryService.list().then(setInquiries).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="section-heading">Inquiries</h1>
      <p className="mt-1 text-sm text-ink-light">Every inquiry sent across the platform.</p>

      <div className="mt-6">
        {loading ? (
          <TableSkeleton rows={6} cols={5} />
        ) : inquiries.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-stone/70 text-ink-light dark:border-white/10">
                  <th className="py-3 pr-4 font-medium">Property</th>
                  <th className="py-3 pr-4 font-medium">From</th>
                  <th className="py-3 pr-4 font-medium">Owner</th>
                  <th className="py-3 pr-4 font-medium">Date</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {inquiries.map((inq) => (
                  <tr key={inq._id} className="border-b border-stone/50 dark:border-white/5">
                    <td className="line-clamp-1 py-3 pr-4 text-ink dark:text-ivory">{inq.property?.title || 'Property removed'}</td>
                    <td className="py-3 pr-4 text-ink-light">{inq.name}</td>
                    <td className="py-3 pr-4 text-ink-light">{inq.owner?.name}</td>
                    <td className="py-3 pr-4 text-ink-light">{formatDate(inq.createdAt)}</td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={inq.status} kind="inquiry" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={MessageSquare} title="No inquiries yet" description="Inquiries sent by buyers and renters will appear here." />
        )}
      </div>
    </div>
  );
}
