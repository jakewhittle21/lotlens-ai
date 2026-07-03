'use client';

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Vehicle } from '@/types/vehicle';

type InventoryContextValue = {
  inventory: Vehicle[];
  loading: boolean;
  error: string | null;
  statusMessage: string | null;
  debugLines: string[];
  numPages: number | null;
  totalCharacters: number;
  totalLines: number;
  rawTextPreview: string;
  totalVinMatches: number;
  vinMatches: string[];
  vinSnippets: string[];
  uploadFile: (file: File) => Promise<void>;
  clearInventory: () => void;
};

const InventoryContext = createContext<InventoryContextValue | undefined>(undefined);

export function InventoryProvider({ children }: { children: React.ReactNode }) {
  const [inventory, setInventory] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [debugLines, setDebugLines] = useState<string[]>([]);
  const [numPages, setNumPages] = useState<number | null>(null);
  const [totalCharacters, setTotalCharacters] = useState(0);
  const [totalLines, setTotalLines] = useState(0);
  const [rawTextPreview, setRawTextPreview] = useState('');
  const [totalVinMatches, setTotalVinMatches] = useState(0);
  const [vinMatches, setVinMatches] = useState<string[]>([]);
  const [vinSnippets, setVinSnippets] = useState<string[]>([]);

  const uploadFile = useCallback(async (file: File) => {
    if (!file) {
      setError('Please choose a PDF file to upload.');
      setStatusMessage(null);
      return;
    }

    if (file.type !== 'application/pdf') {
      setError('Only PDF files are supported for Auto/Mate vehicle logs.');
      setStatusMessage(null);
      return;
    }

    setLoading(true);
    setError(null);
    setStatusMessage(null);
    setDebugLines([]);

    try {
      const { extractVehiclesFromPdf } = await import('@/lib/inventoryPdf');
      const parsedResult = await extractVehiclesFromPdf(file);

      setInventory(parsedResult.vehicles);
      setDebugLines(parsedResult.debugLines);
      setNumPages(parsedResult.numPages);
      setTotalCharacters(parsedResult.totalCharacters);
      setTotalLines(parsedResult.totalLines);
      setRawTextPreview(parsedResult.rawTextPreview);
      setTotalVinMatches(parsedResult.totalVinMatches);
      setVinMatches(parsedResult.vinMatches);
      setVinSnippets(parsedResult.vinSnippets);
      setStatusMessage(`PDF uploaded successfully. Imported ${parsedResult.vehicles.length} vehicles.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The PDF could not be processed.');
    } finally {
      setLoading(false);
    }
  }, []);

  const clearInventory = useCallback(() => {
    setInventory([]);
    setError(null);
    setStatusMessage(null);
    setDebugLines([]);
    setNumPages(null);
    setTotalCharacters(0);
    setTotalLines(0);
    setRawTextPreview('');
  }, []);

  const value = useMemo(
    () => ({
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
      clearInventory,
    }),
    [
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
      clearInventory,
    ]
  );

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>;
}

export function useInventory() {
  const context = useContext(InventoryContext);

  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }

  return context;
}
