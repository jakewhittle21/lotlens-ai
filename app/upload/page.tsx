'use client';

import Link from 'next/link';
import { ChangeEvent, useState } from 'react';
import { useInventory } from '@/context/InventoryContext';

export default function UploadPage() {
  const {
    inventory,
    loading,
    error,
    statusMessage,
    debugLines,
    numPages,
    totalCharacters,
    totalLines,
    rawTextPreview,
    totalVinMatches,
    vinMatches,
    vinSnippets,
    uploadFile,
  } = useInventory();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    await uploadFile(selectedFile);
  };

  const firstParsedVehicle = {
    stockNumber: inventory[0]?.stockNumber ?? '',
    vin: inventory[0]?.vin ?? '',
    year: inventory[0]?.year ?? 0,
    make: inventory[0]?.make ?? '',
    model: inventory[0]?.model ?? '',
    mileage: inventory[0]?.mileage ?? 0,
    cost: inventory[0]?.cost ?? 0,
    age: inventory[0]?.age ?? 0,
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>Upload Inventory</h2>
          <p>Import an Auto/Mate Vehicle Log PDF and let LotLens AI extract the vehicles into your workspace.</p>
        </div>
      </div>

      <div className="detail-grid">
        <div className="detail-card">
          <h3>Upload a PDF</h3>
          <p style={{ color: 'var(--muted)' }}>Supported format: Auto/Mate Vehicle Log PDF. This mode only inspects the extracted text for debugging.</p>
          <label className="upload-box">
            <input type="file" accept="application/pdf" onChange={handleFileChange} />
            <span>{selectedFile ? selectedFile.name : 'Choose a PDF file'}</span>
          </label>
          <div className="button-row">
            <button className="btn btn-primary" onClick={handleUpload} disabled={loading || !selectedFile}>
              {loading ? 'Reading PDF…' : 'Upload and inspect'}
            </button>
            <Link href="/inventory" className="btn btn-secondary">Review inventory</Link>
          </div>
          {error ? <div className="status-pill" style={{ marginTop: 16 }}>{error}</div> : null}
          {statusMessage ? <div className="status-pill" style={{ marginTop: 16, background: 'rgba(52, 211, 153, 0.16)', color: '#6ee7b7' }}>{statusMessage}</div> : null}
          {loading ? <div className="empty-state" style={{ marginTop: 16 }}>Reading the PDF and extracting text…</div> : null}

          {numPages !== null ? (
            <div className="debug-summary" style={{ marginTop: 16 }}>
              <div className="detail-list">
                <div><span>Pages</span><strong>{numPages}</strong></div>
                <div><span>Characters extracted</span><strong>{totalCharacters}</strong></div>
                <div><span>Lines extracted</span><strong>{totalLines}</strong></div>
              </div>
              <details className="debug-panel" style={{ marginTop: 16 }}>
                <summary>Debug: Extracted PDF Text</summary>
                <div className="debug-detail" style={{ marginTop: 12 }}>
                  <div style={{ marginBottom: 12 }}><strong>First 1,000 characters</strong></div>
                  <pre className="debug-preview">{rawTextPreview}</pre>
                </div>
                <div className="debug-list" style={{ marginTop: 16 }}>
                  {debugLines.slice(0, 30).map((line, index) => (
                    <div key={`${line}-${index}`} className="debug-line">
                      <span className="debug-line-number">{index + 1}</span>
                      <span>{line}</span>
                    </div>
                  ))}
                </div>
              </details>
              <details className="debug-panel" style={{ marginTop: 16 }}>
                <summary>Parser Diagnostics</summary>
                <div className="debug-detail" style={{ marginTop: 12 }}>
                  <div className="detail-list">
                    <div><span>VIN-like matches</span><strong>{totalVinMatches}</strong></div>
                    <div><span>Sample VINs</span><strong>{vinMatches.length}</strong></div>
                    <div><span>Sample snippets</span><strong>{vinSnippets.length}</strong></div>
                  </div>
                </div>
                <div style={{ marginTop: 12 }}>
                  <div style={{ marginBottom: 8 }}><strong>Sample VINs</strong></div>
                  <ul className="debug-bullet-list">
                    {vinMatches.map((vin) => (
                      <li key={vin}>{vin}</li>
                    ))}
                  </ul>
                </div>
                <div style={{ marginTop: 12 }}>
                  <div style={{ marginBottom: 8 }}><strong>Sample row snippets</strong></div>
                  <ul className="debug-bullet-list">
                    {vinSnippets.map((snippet, index) => (
                      <li key={`${snippet}-${index}`}>{snippet}</li>
                    ))}
                  </ul>
                </div>
                {inventory.length ? (
                  <div style={{ marginTop: 16 }}>
                    <div style={{ marginBottom: 8 }}><strong>First parsed vehicle object</strong></div>
                    <pre className="debug-preview" style={{ overflowX: 'auto', maxHeight: 320 }}>
                      {JSON.stringify(firstParsedVehicle, null, 2)}
                    </pre>
                  </div>
                ) : null}
              </details>
            </div>
          ) : null}
        </div>
        <div className="detail-card">
          <h3>Current import summary</h3>
          <div className="detail-list">
            <div><span>Vehicles loaded</span><strong>{inventory.length}</strong></div>
            <div><span>Status</span><strong>{inventory.length ? 'Ready' : 'Waiting for upload'}</strong></div>
            <div><span>Extraction targets</span><strong>Stock, VIN, year, make, model, trim, mileage, cost, age</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
}
