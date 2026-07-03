import Link from 'next/link';
import { Vehicle } from '@/types/vehicle';

type Props = {
  vehicle: Vehicle;
};

export function VehicleCard({ vehicle }: Props) {
  return (
    <div className="vehicle-card">
      <div className="badge badge-need">{vehicle.recommendation}</div>
      <h3>{vehicle.year} {vehicle.make} {vehicle.model}</h3>
      <p>{vehicle.trim}</p>
      <p>{vehicle.mileage.toLocaleString()} mi • {vehicle.age} days in stock</p>
      <p>Cost basis: ${vehicle.cost.toLocaleString()}</p>
      <Link href={`/inventory/${vehicle.stockNumber}`}>View details →</Link>
    </div>
  );
}
