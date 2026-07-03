'use client';

import Link from 'next/link';
import { MetricCards } from '@/components/MetricCards';
import { InventoryTable } from '@/components/InventoryTable';
import { VehicleCard } from '@/components/VehicleCard';
import { RecommendationCard } from '@/components/RecommendationCard';
import { useInventory } from '@/context/InventoryContext';

export default function LandingPage() {
  const { inventory, loading, error } = useInventory();
  const featuredVehicle = inventory[0];

  return (
    <div>
      <section className="hero">
        <h1>LotLens AI helps dealerships price smarter and move inventory faster.</h1>
        <p>Upload an Auto/Mate vehicle log PDF to surface inventory health, age, and action priorities from the data you already have.</p>
        <div className="hero-actions">
          <Link href="/dashboard" className="btn btn-primary">Open dashboard</Link>
          <Link href="/upload" className="btn btn-secondary">Upload inventory</Link>
        </div>
      </section>

      {error ? <div className="status-pill" style={{ marginTop: 16 }}>{error}</div> : null}
      {loading ? <div className="empty-state" style={{ marginTop: 16 }}>Parsing your PDF and extracting vehicle records…</div> : null}

      <div style={{ marginTop: 24 }}>
        <MetricCards inventory={inventory} />
      </div>

      <div className="grid-2" style={{ marginTop: 24 }}>
        <div className="panel">
          <div className="page-head">
            <div>
              <h2>Featured vehicle</h2>
              <p>Use uploaded inventory to focus on the newest and most valuable units.</p>
            </div>
          </div>
          {featuredVehicle ? (
            <VehicleCard vehicle={featuredVehicle} />
          ) : (
            <div className="empty-state">No inventory has been uploaded yet. Start by importing a PDF from Auto/Mate.</div>
          )}
        </div>
        <div className="panel">
          <div className="page-head">
            <div>
              <h2>Recommended action</h2>
              <p>Priority items that need attention from your team.</p>
            </div>
          </div>
          {inventory[1] ? (
            <RecommendationCard vehicle={inventory[1]} />
          ) : (
            <div className="empty-state">Upload a vehicle log to populate action recommendations.</div>
          )}
        </div>
      </div>

      <div style={{ marginTop: 24 }}>
        <InventoryTable inventory={inventory} />
      </div>
    </div>
  );
}
