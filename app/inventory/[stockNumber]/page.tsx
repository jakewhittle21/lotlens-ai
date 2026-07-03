'use client';

import { useMemo } from 'react';
import { useInventory } from '@/context/InventoryContext';

export default function VehicleDetailPage({ params }: { params: { stockNumber: string } }) {
  const { inventory } = useInventory();

  const vehicle = useMemo(() => inventory.find((item) => item.stockNumber === params.stockNumber), [inventory, params.stockNumber]);

  if (!vehicle) {
    return (
      <div className="empty-state">
        That vehicle is not available in the currently uploaded inventory.
      </div>
    );
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>{vehicle.year} {vehicle.make} {vehicle.model}</h2>
          <p>{vehicle.trim} • {vehicle.stockNumber}</p>
        </div>
      </div>

      <div className="detail-grid">
        <div className="detail-card">
          <h3>Vehicle overview</h3>
          <div className="detail-list">
            <div><span>VIN</span><strong>{vehicle.vin}</strong></div>
            <div><span>Mileage</span><strong>{vehicle.mileage.toLocaleString()} mi</strong></div>
            <div><span>Cost</span><strong>${vehicle.cost.toLocaleString()}</strong></div>
            <div><span>Age</span><strong>{vehicle.age} days</strong></div>
            <div><span>Market position</span><strong>{vehicle.marketPosition}</strong></div>
            <div><span>Recommendation</span><strong>{vehicle.recommendation}</strong></div>
          </div>
        </div>
        <div className="detail-card">
          <h3>Recommended next step</h3>
          <p style={{ color: 'var(--muted)' }}>
            Review pricing, condition, and exposure timing to maximize margin while keeping the vehicle competitive in your market.
          </p>
          <div className="button-row">
            <button className="btn btn-primary">Queue action</button>
            <button className="btn btn-secondary">Save note</button>
          </div>
        </div>
      </div>
    </div>
  );
}
