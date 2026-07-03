'use client';

import { useMemo, useState } from 'react';
import { InventoryTable } from '@/components/InventoryTable';
import { useInventory } from '@/context/InventoryContext';

export default function InventoryPage() {
  const { inventory, loading, error } = useInventory();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'age' | 'cost' | 'mileage'>('age');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredInventory = useMemo(
    () =>
      inventory.filter((vehicle) => {
        if (!normalizedQuery) return true;
        const searchTarget = `${vehicle.stockNumber} ${vehicle.vin} ${vehicle.make} ${vehicle.model}`.toLowerCase();
        return searchTarget.includes(normalizedQuery);
      }),
    [inventory, normalizedQuery],
  );

  const sortedInventory = useMemo(() => {
    const sorted = [...filteredInventory];
    sorted.sort((a, b) => {
      const aValue = a[sortBy] as number;
      const bValue = b[sortBy] as number;
      if (aValue === bValue) return 0;
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
    });
    return sorted;
  }, [filteredInventory, sortBy, sortDirection]);

  const handleSort = (field: 'age' | 'cost' | 'mileage') => {
    if (field === sortBy) {
      setSortDirection((current) => (current === 'asc' ? 'desc' : 'asc'));
      return;
    }
    setSortBy(field);
    setSortDirection('desc');
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>Inventory</h2>
          <p>Every uploaded vehicle appears here with its extracted details and inferred action.</p>
        </div>
      </div>

      {error ? <div className="status-pill">{error}</div> : null}
      {loading ? <div className="empty-state" style={{ marginBottom: 16 }}>Processing your uploaded PDF…</div> : null}

      {!inventory.length && !loading ? (
        <div className="empty-state">
          No vehicles are loaded yet. Upload an Auto/Mate vehicle log PDF to begin.
          <div className="button-row">
            <a href="/upload" className="btn btn-primary">Upload inventory</a>
          </div>
        </div>
      ) : null}

      {inventory.length ? (
        <div>
          <div className="page-head" style={{ marginBottom: 16 }}>
            <div>
              <h3>{inventory.length} Vehicles Loaded</h3>
            </div>
            <div style={{ width: '100%', maxWidth: 420, marginTop: 12 }}>
              <label style={{ display: 'block', marginBottom: 8, color: 'var(--muted)' }}>Search stock, VIN, make, or model</label>
              <input
                className="form-input"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search stock, VIN, make, or model"
                style={{ width: '100%' }}
              />
            </div>
          </div>

          <InventoryTable
            inventory={sortedInventory}
            sortBy={sortBy}
            sortDirection={sortDirection}
            onSort={handleSort}
          />
        </div>
      ) : null}
    </div>
  );
}
