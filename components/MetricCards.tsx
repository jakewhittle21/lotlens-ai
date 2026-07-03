import { Vehicle } from '@/types/vehicle';

type Props = {
  inventory: Vehicle[];
};

export function MetricCards({ inventory }: Props) {
  const totalVehicles = inventory.length;
  const averageAge = totalVehicles ? Math.round(inventory.reduce((sum, item) => sum + item.age, 0) / totalVehicles) : 0;
  const totalInventoryCost = inventory.reduce((sum, item) => sum + item.cost, 0);
  const averageCost = totalVehicles ? Math.round(totalInventoryCost / totalVehicles) : 0;
  const averageMileage = totalVehicles ? Math.round(inventory.reduce((sum, item) => sum + item.mileage, 0) / totalVehicles) : 0;
  const oldestVehicleAge = inventory.reduce((oldest, item) => Math.max(oldest, item.age), 0);
  const vehiclesOver120Days = inventory.filter((item) => item.age > 120).length;
  const vehiclesOver180Days = inventory.filter((item) => item.age > 180).length;

  const metrics = [
    { label: 'Total Vehicles', value: totalVehicles.toString(), detail: 'Active units in stock' },
    { label: 'Average Age in Inventory', value: `${averageAge} days`, detail: 'Rounded average age' },
    { label: 'Total Inventory Cost', value: `$${totalInventoryCost.toLocaleString()}`, detail: 'Estimated cost basis' },
    { label: 'Average Cost', value: `$${averageCost.toLocaleString()}`, detail: 'Rounded average cost' },
    { label: 'Average Mileage', value: averageMileage.toLocaleString(), detail: 'Rounded average mileage' },
    { label: 'Oldest Vehicle Age', value: `${oldestVehicleAge} days`, detail: 'Longest-held unit' },
    { label: 'Vehicles Over 120 Days', value: vehiclesOver120Days.toString(), detail: 'Aging inventory' },
    { label: 'Vehicles Over 180 Days', value: vehiclesOver180Days.toString(), detail: 'Extended aging' },
  ];

  return (
    <div className="grid-3">
      {metrics.map((metric) => (
        <div key={metric.label} className="metric-card">
          <div className="label">{metric.label}</div>
          <div className="value">{metric.value}</div>
          <div className="detail">{metric.detail}</div>
        </div>
      ))}
    </div>
  );
}
