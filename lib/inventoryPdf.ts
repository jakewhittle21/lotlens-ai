import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import { Vehicle } from '@/types/vehicle';

GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

type ExtractedPdfResult = {
  vehicles: Vehicle[];
  debugLines: string[];
  totalCharacters: number;
  totalLines: number;
  numPages: number;
  rawTextPreview: string;
  totalVinMatches: number;
  vinMatches: string[];
  vinSnippets: string[];
};

function normalize(value: string) {
  return value.replace(/\s+/g, ' ').trim();
}

export async function extractVehiclesFromPdf(file: File): Promise<ExtractedPdfResult> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await getDocument({ data: arrayBuffer }).promise;
  const textChunks: string[] = [];

  for (let pageIndex = 1; pageIndex <= pdf.numPages; pageIndex += 1) {
    const page = await pdf.getPage(pageIndex);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item: any) => ('str' in item ? item.str : ''))
      .join(' ');
    textChunks.push(pageText);
  }

  const rawText = textChunks.join('\n');
  const normalizedText = normalize(rawText);
  const lines = rawText
    .split(/\n|\r/)
    .map(normalize)
    .filter(Boolean);

  const vinRegex = /[A-HJ-NPR-Z0-9]{17}/g;
  const allVinMatches = Array.from(normalizedText.matchAll(vinRegex), (m) => ({
    vin: m[0],
    index: m.index ?? 0,
  }));
  const vinMatches = allVinMatches.slice(0, 10).map((m) => m.vin);
  const snippetRegex = /(.{0,30}A\s+[A-Za-z0-9]+\s+[A-HJ-NPR-Z0-9]{17}\b.{0,30})/g;
  const vinSnippets = Array.from(normalizedText.matchAll(snippetRegex), (m) => normalize(m[1])).slice(0, 10);

  const recordRegex = /A\s+([A-Z0-9]+)\s+([A-HJ-NPR-Z0-9]{17})\s+([NU])\s+(\d{4})\s+([A-Z]+)\s+(.+?)\s+(\d{1,6})\s+\$([\d,]+\.\d{2})\s+(\d+)/g;

  const vehicles: Vehicle[] = [];
  let recordMatch: RegExpExecArray | null;

  while ((recordMatch = recordRegex.exec(normalizedText)) !== null) {
    const [
      ,
      stockNumber,
      vinMatch,
      condition,
      yearMatch,
      make,
      model,
      mileageMatch,
      costMatch,
      ageMatch,
    ] = recordMatch;

    vehicles.push({
      status: condition,
      stockNumber,
      vin: vinMatch,
      year: Number(yearMatch),
      make,
      model: model.trim(),
      trim: '',
      mileage: Number(mileageMatch.replace(/,/g, '')),
      cost: Number(costMatch.replace(/[$,]/g, '')),
      age: Number(ageMatch),
      marketPosition: 'At Market',
      recommendation: 'Hold',
      parseDiagnostics: {
        stockAnchor: recordMatch[0],
        beforeVin: normalizedText.slice(Math.max(0, recordMatch.index - 120), recordMatch.index),
        afterVin: normalizedText.slice(recordMatch.index, recordMatch.index + recordMatch[0].length + 120),
      },
    });
  }

  console.log('[PDF Debug] total characters extracted', rawText.length);
  console.log('[PDF Debug] total lines extracted', lines.length);
  console.log('[PDF Debug] VIN-like matches', allVinMatches.length, vinMatches);
  console.log('[PDF Debug] VIN snippets', vinSnippets);
  console.log('[PDF Debug] vehicles extracted', vehicles.length);

  return {
    vehicles,
    debugLines: lines.slice(0, 30),
    totalCharacters: rawText.length,
    totalLines: lines.length,
    numPages: pdf.numPages,
    rawTextPreview: rawText.slice(0, 1000),
    totalVinMatches: allVinMatches.length,
    vinMatches,
    vinSnippets,
  };
}
