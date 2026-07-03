export type Vehicle = {
  status?: string;
  stockNumber: string;
  vin: string;
  year: number;
  make: string;
  model: string;
  trim: string;
  mileage: number;
  cost: number;
  age: number;
  marketPosition: 'Under Market' | 'At Market' | 'Over Market';
  recommendation: 'Needs Attention' | 'Hold' | 'Price to Move' | 'Ready to Retail';
  parseDiagnostics?: {
    stockAnchor?: string;
    beforeVin?: string;
    afterVin?: string;
  };
};
