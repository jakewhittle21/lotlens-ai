'use client';

import { RecommendationCard } from '@/components/RecommendationCard';
import { useInventory } from '@/context/InventoryContext';

export default function ActionCenterPage() {
  const { inventory, loading, error } = useInventory();

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>Action Center</h2>
          <p>Prioritized moves for your team to execute this week.</p>
        </div>
      </div>

      {error ? <div className="status-pill">{error}</div> : null}
      {loading ? <div className="empty-state" style={{ marginBottom: 16 }}>Processing uploaded inventory…</div> : null}

      <div className="grid-2">
        <div className="panel">
          <h3>Immediate follow-up</h3>
          <div style={{ display: 'grid', gap: 12, marginTop: 12 }}>
            {inventory.filter((vehicle) => vehicle.recommendation === 'Needs Attention').map((vehicle) => (
              <RecommendationCard key={vehicle.stockNumber} vehicle={vehicle} />
            ))}
          </div>
        </div>
        <div className="panel">
          <h3>Suggested tasks</h3>
          <div className="detail-list">
            <div><span>Reprice under-market units</span><strong>{inventory.filter((v) => v.marketPosition === 'Under Market').length}</strong></div>
            <div><span>Refresh condition photos</span><strong>{inventory.filter((v) => v.recommendation === 'Ready to Retail').length}</strong></div>
            <div><span>Confirm live market comps</span><strong>{inventory.filter((v) => v.recommendation === 'Hold').length}</strong></div>
            <div><span>Escalate high-risk units</span><strong>{inventory.filter((v) => v.recommendation === 'Needs Attention').length}</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
}
