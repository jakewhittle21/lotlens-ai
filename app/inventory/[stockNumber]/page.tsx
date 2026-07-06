'use client';

import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { useInventory } from '@/context/InventoryContext';

type CompetitorEntry = {
  id: number;
  dealerName: string;
  sourceWebsite: string;
  year: string;
  make: string;
  model: string;
  mileage: string;
  price: string;
  listingUrl: string;
  distanceMiles: string;
};

const emptyForm: CompetitorEntry = {
  id: 0,
  dealerName: '',
  sourceWebsite: '',
  year: '',
  make: '',
  model: '',
  mileage: '',
  price: '',
  listingUrl: '',
  distanceMiles: '',
};

export default function VehicleDetailPage({ params }: { params: { stockNumber: string } }) {
  const { inventory } = useInventory();
  const [competitors, setCompetitors] = useState<CompetitorEntry[]>([]);
  const [form, setForm] = useState<CompetitorEntry>(emptyForm);
  const [ourAskingPrice, setOurAskingPrice] = useState('');
  const [savedAskingPrice, setSavedAskingPrice] = useState('');
  const [editingCompetitorId, setEditingCompetitorId] = useState<number | null>(null);
  const [hasLoadedStorage, setHasLoadedStorage] = useState(false);

  const vehicle = useMemo(() => inventory.find((item) => item.stockNumber === params.stockNumber), [inventory, params.stockNumber]);

  useEffect(() => {
    if (!vehicle?.stockNumber) {
      setCompetitors([]);
      setOurAskingPrice('');
      setSavedAskingPrice('');
      setEditingCompetitorId(null);
      setHasLoadedStorage(false);
      return;
    }

    try {
      const competitorStorageKey = `lotlens-competitors-${vehicle.stockNumber}`;
      const askingStorageKey = `lotlens-asking-price-${vehicle.stockNumber}`;
      const storedCompetitors = window.localStorage.getItem(competitorStorageKey);
      const storedAskingPrice = window.localStorage.getItem(askingStorageKey);

      if (storedCompetitors) {
        const parsedCompetitors = JSON.parse(storedCompetitors);
        setCompetitors(Array.isArray(parsedCompetitors) ? parsedCompetitors : []);
      } else {
        setCompetitors([]);
      }

      setOurAskingPrice(storedAskingPrice ?? '');
      setSavedAskingPrice(storedAskingPrice ?? '');
    } catch {
      setCompetitors([]);
      setOurAskingPrice('');
      setSavedAskingPrice('');
    }

    setForm({
      ...emptyForm,
      id: Date.now(),
      year: vehicle?.year?.toString() ?? '',
      make: vehicle?.make ?? '',
      model: vehicle?.model ?? '',
    });
    setEditingCompetitorId(null);
    setHasLoadedStorage(true);
  }, [vehicle?.stockNumber, vehicle?.year, vehicle?.make, vehicle?.model]);

  useEffect(() => {
    if (!vehicle?.stockNumber || !hasLoadedStorage) return;

    try {
      const competitorStorageKey = `lotlens-competitors-${vehicle.stockNumber}`;
      const askingStorageKey = `lotlens-asking-price-${vehicle.stockNumber}`;
      window.localStorage.setItem(competitorStorageKey, JSON.stringify(competitors));

      if (savedAskingPrice) {
        window.localStorage.setItem(askingStorageKey, savedAskingPrice);
      } else {
        window.localStorage.removeItem(askingStorageKey);
      }
    } catch {
      // fall back to in-memory state only
    }
  }, [competitors, savedAskingPrice, vehicle?.stockNumber, hasLoadedStorage]);

  if (!vehicle) {
    return (
      <div className="empty-state">
        Vehicle not found. The selected inventory item is not available in the currently uploaded inventory.
      </div>
    );
  }

  const competitorCount = competitors.length;
  const competitorPrices = competitors.map((item) => Number(item.price || 0)).sort((a, b) => a - b);
  const averageCompetitorPrice = competitorCount
    ? competitorPrices.reduce((sum, price) => sum + price, 0) / competitorCount
    : 0;
  const medianCompetitorPrice = competitorCount
    ? (competitorPrices.length % 2 === 0
        ? (competitorPrices[competitorPrices.length / 2 - 1] + competitorPrices[competitorPrices.length / 2]) / 2
        : competitorPrices[Math.floor(competitorPrices.length / 2)])
    : 0;
  const lowestCompetitorPrice = competitorCount ? competitorPrices[0] : 0;
  const highestCompetitorPrice = competitorCount ? competitorPrices[competitorPrices.length - 1] : 0;
  const averageCompetitorMileage = competitorCount
    ? competitors.reduce((sum, item) => sum + Number(item.mileage || 0), 0) / competitorCount
    : 0;
  const ourAskingPriceValue = Number(savedAskingPrice || 0);
  const priceDifference = competitorCount && ourAskingPriceValue ? ourAskingPriceValue - averageCompetitorPrice : 0;
  const potentialFrontEndGross = ourAskingPriceValue ? ourAskingPriceValue - vehicle.cost : 0;

  const hasMarketComparisonData = Boolean(savedAskingPrice) && competitorCount > 0;
  let marketPosition: string | null = null;
  let recommendationText: string | null = null;

  if (hasMarketComparisonData) {
    if (priceDifference > 500) {
      marketPosition = 'Above Market';
      recommendationText = 'Review pricing before advertising aggressively.';
    } else if (priceDifference < -500) {
      marketPosition = 'Below Market';
      recommendationText = 'Potential gross opportunity. Review selling price.';
    } else {
      marketPosition = 'At Market';
      recommendationText = 'Hold current position and monitor.';
    }
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.dealerName || !form.make || !form.model || !form.price) return;

    if (editingCompetitorId !== null) {
      setCompetitors((current) =>
        current.map((item) =>
          item.id === editingCompetitorId
            ? {
                ...item,
                ...form,
                year: form.year || '',
                mileage: form.mileage || '',
                price: form.price || '',
                distanceMiles: form.distanceMiles || '',
                listingUrl: form.listingUrl || '',
                sourceWebsite: form.sourceWebsite || '',
              }
            : item,
        ),
      );
    } else {
      setCompetitors((current) => [
        ...current,
        {
          ...form,
          id: Date.now(),
          year: form.year || '',
          mileage: form.mileage || '',
          price: form.price || '',
          distanceMiles: form.distanceMiles || '',
          listingUrl: form.listingUrl || '',
          sourceWebsite: form.sourceWebsite || '',
        },
      ]);
    }

    setEditingCompetitorId(null);
    setForm({ ...emptyForm, id: Date.now() });
  };

  const handleEditCompetitor = (competitorId: number) => {
    const targetCompetitor = competitors.find((item) => item.id === competitorId);
    if (!targetCompetitor) return;

    setEditingCompetitorId(competitorId);
    setForm({
      ...targetCompetitor,
      id: targetCompetitor.id,
      year: targetCompetitor.year || '',
      mileage: targetCompetitor.mileage || '',
      price: targetCompetitor.price || '',
      distanceMiles: targetCompetitor.distanceMiles || '',
      listingUrl: targetCompetitor.listingUrl || '',
      sourceWebsite: targetCompetitor.sourceWebsite || '',
    });
  };

  const handleDeleteCompetitor = (competitorId: number) => {
    setCompetitors((current) => current.filter((item) => item.id !== competitorId));
    if (editingCompetitorId === competitorId) {
      setEditingCompetitorId(null);
      setForm({ ...emptyForm, id: Date.now() });
    }
  };

  const handleCancelEdit = () => {
    setEditingCompetitorId(null);
    setForm({ ...emptyForm, id: Date.now() });
  };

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
            <label style={{ display: 'grid', gap: 6 }}>
              <span style={{ color: 'var(--muted)' }}>Our Asking Price</span>
              <div className="button-row" style={{ justifyContent: 'flex-start' }}>
                <input
                  className="form-input"
                  type="number"
                  value={ourAskingPrice}
                  onChange={(event) => setOurAskingPrice(event.target.value)}
                  placeholder="Enter asking price"
                  style={{ minWidth: 180 }}
                />
                <button className="btn btn-secondary" type="button" onClick={() => setSavedAskingPrice(ourAskingPrice)}>
                  Save asking price
                </button>
              </div>
            </label>
            <div><span>Saved asking price</span><strong>{savedAskingPrice ? `$${Number(savedAskingPrice).toLocaleString()}` : 'Not saved'}</strong></div>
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

      <div className="detail-card" style={{ marginTop: 24 }}>
        <h3>Competitor Comparisons</h3>
        <p style={{ color: 'var(--muted)', marginBottom: 16 }}>
          Manually add competitor vehicles to compare against the current inventory unit.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12, marginBottom: 20 }}>
          <div className="detail-grid">
            <label style={{ display: 'grid', gap: 6 }}>
              <span style={{ color: 'var(--muted)' }}>Dealer name</span>
              <input className="form-input" value={form.dealerName} onChange={(event) => setForm({ ...form, dealerName: event.target.value })} />
            </label>
            <label style={{ display: 'grid', gap: 6 }}>
              <span style={{ color: 'var(--muted)' }}>Source website</span>
              <input className="form-input" value={form.sourceWebsite} onChange={(event) => setForm({ ...form, sourceWebsite: event.target.value })} />
            </label>
            <label style={{ display: 'grid', gap: 6 }}>
              <span style={{ color: 'var(--muted)' }}>Year</span>
              <input className="form-input" value={form.year} onChange={(event) => setForm({ ...form, year: event.target.value })} />
            </label>
            <label style={{ display: 'grid', gap: 6 }}>
              <span style={{ color: 'var(--muted)' }}>Make</span>
              <input className="form-input" value={form.make} onChange={(event) => setForm({ ...form, make: event.target.value })} />
            </label>
            <label style={{ display: 'grid', gap: 6 }}>
              <span style={{ color: 'var(--muted)' }}>Model</span>
              <input className="form-input" value={form.model} onChange={(event) => setForm({ ...form, model: event.target.value })} />
            </label>
            <label style={{ display: 'grid', gap: 6 }}>
              <span style={{ color: 'var(--muted)' }}>Mileage</span>
              <input className="form-input" value={form.mileage} onChange={(event) => setForm({ ...form, mileage: event.target.value })} />
            </label>
            <label style={{ display: 'grid', gap: 6 }}>
              <span style={{ color: 'var(--muted)' }}>Price</span>
              <input className="form-input" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} />
            </label>
            <label style={{ display: 'grid', gap: 6 }}>
              <span style={{ color: 'var(--muted)' }}>Listing URL</span>
              <input className="form-input" value={form.listingUrl} onChange={(event) => setForm({ ...form, listingUrl: event.target.value })} />
            </label>
            <label style={{ display: 'grid', gap: 6 }}>
              <span style={{ color: 'var(--muted)' }}>Distance in miles</span>
              <input className="form-input" value={form.distanceMiles} onChange={(event) => setForm({ ...form, distanceMiles: event.target.value })} />
            </label>
          </div>
          <div className="button-row">
            <button className="btn btn-primary" type="submit">
              {editingCompetitorId !== null ? 'Save competitor' : 'Add competitor'}
            </button>
            {editingCompetitorId !== null ? (
              <button className="btn btn-secondary" type="button" onClick={handleCancelEdit}>
                Cancel edit
              </button>
            ) : null}
          </div>
        </form>

        <div className="detail-list" style={{ marginBottom: 16 }}>
          <div><span>Number of comparable listings</span><strong>{competitorCount}</strong></div>
          <div><span>Average competitor price</span><strong>${averageCompetitorPrice.toLocaleString()}</strong></div>
          <div><span>Median competitor price</span><strong>${medianCompetitorPrice.toLocaleString()}</strong></div>
          <div><span>Lowest competitor price</span><strong>${lowestCompetitorPrice.toLocaleString()}</strong></div>
          <div><span>Highest competitor price</span><strong>${highestCompetitorPrice.toLocaleString()}</strong></div>
          <div><span>Average competitor mileage</span><strong>{Math.round(averageCompetitorMileage).toLocaleString()} mi</strong></div>
          <div><span>Our asking price vs market average</span><strong>{hasMarketComparisonData ? `${priceDifference >= 0 ? '+' : '-'}$${Math.abs(priceDifference).toLocaleString()}` : 'Awaiting market comparison data'}</strong></div>
          <div><span>Potential front-end gross</span><strong>{savedAskingPrice ? `$${Math.round(potentialFrontEndGross).toLocaleString()}` : 'Awaiting asking price'}</strong></div>
          <div><span>Market position</span><strong>{hasMarketComparisonData ? marketPosition : 'Awaiting market comparison data'}</strong></div>
          <div><span>Recommendation</span><strong>{hasMarketComparisonData ? recommendationText : 'Awaiting market comparison data'}</strong></div>
        </div>

        {competitors.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Dealer</th>
                  <th>Source</th>
                  <th>Year</th>
                  <th>Make</th>
                  <th>Model</th>
                  <th>Mileage</th>
                  <th>Price</th>
                  <th>Listing URL</th>
                  <th>Distance</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {competitors.map((item) => (
                  <tr key={item.id}>
                    <td>{item.dealerName}</td>
                    <td>{item.sourceWebsite}</td>
                    <td>{item.year}</td>
                    <td>{item.make}</td>
                    <td>{item.model}</td>
                    <td>{item.mileage ? `${Number(item.mileage).toLocaleString()} mi` : '—'}</td>
                    <td>${Number(item.price || 0).toLocaleString()}</td>
                    <td>{item.listingUrl ? <a href={item.listingUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>{item.listingUrl}</a> : '—'}</td>
                    <td>{item.distanceMiles ? `${item.distanceMiles} mi` : '—'}</td>
                    <td>
                      <div className="button-row" style={{ justifyContent: 'flex-start', gap: 8 }}>
                        <button className="btn btn-secondary" type="button" onClick={() => handleEditCompetitor(item.id)}>
                          Edit
                        </button>
                        <button className="btn btn-secondary" type="button" onClick={() => handleDeleteCompetitor(item.id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">No competitor comparisons added yet. Add a competitor to compare against this vehicle.</div>
        )}
      </div>
    </div>
  );
}
