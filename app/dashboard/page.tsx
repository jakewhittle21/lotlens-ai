'use client';

import { MetricCards } from '@/components/MetricCards';
import { InventoryTable } from '@/components/InventoryTable';
import { useInventory } from '@/context/InventoryContext';

export default function DashboardPage() {
  const { inventory, loading, error } = useInventory();

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>Dealership command center</h2>
          <p>Inventory metrics and action priorities from your latest PDF upload.</p>
        </div>
      </div>

      {error ? <div className="status-pill">{error}</div> : null}
      {loading ? <div className="empty-state" style={{ marginBottom: 16 }}>Parsing uploaded inventory…</div> : null}

      <MetricCards inventory={inventory} />

      <div style={{ marginTop: 24 }}>
        <div className="panel">
          <div className="page-head">
            <div>
              <h2>Aging priority</h2>
              <p>Inventory age buckets and the oldest vehicles in stock.</p>
            </div>
          </div>
          <div className="detail-list" style={{ marginBottom: 16 }}>
            <div><span>0–60 days</span><strong>Fresh</strong></div>
            <div><span>61–120 days</span><strong>Watch</strong></div>
            <div><span>121–180 days</span><strong>Aging</strong></div>
            <div><span>181–365 days</span><strong>High Priority</strong></div>
            <div><span>Over 365 days</span><strong>Critical</strong></div>
          </div>
          <div style={{ display: 'grid', gap: 12 }}>
            {inventory
              .slice()
              .sort((a, b) => b.age - a.age)
              .slice(0, 10)
              .map((vehicle) => {
                let bucket = 'Fresh';
                if (vehicle.age > 60 && vehicle.age <= 120) bucket = 'Watch';
                else if (vehicle.age > 120 && vehicle.age <= 180) bucket = 'Aging';
                else if (vehicle.age > 180 && vehicle.age <= 365) bucket = 'High Priority';
                else if (vehicle.age > 365) bucket = 'Critical';

                return (
                  <div key={`${vehicle.stockNumber}-${vehicle.vin}`} className="recommendation-card">
                    <div className="badge badge-need">{bucket}</div>
                    <h3>{vehicle.year} {vehicle.make} {vehicle.model}</h3>
                    <p><strong>Stock Number:</strong> {vehicle.stockNumber}</p>
                    <p><strong>Age in Inventory:</strong> {vehicle.age} days</p>
                    <p><strong>Cost:</strong> ${vehicle.cost.toLocaleString()}</p>
                  </div>
                );
              })}
          </div>
        </div>
      </div>

      <div style={{ marginTop: 24 }}>
        <InventoryTable inventory={inventory} />
      </div>
    </div>
  );
}
