import Link from 'next/link';
import { Vehicle } from '@/types/vehicle';

type SortBy = 'age' | 'cost' | 'mileage';
type SortDirection = 'asc' | 'desc';

type Props = {
  inventory: Vehicle[];
  sortBy?: SortBy;
  sortDirection?: SortDirection;
  onSort?: (field: SortBy) => void;
};

function badgeClass(position: Vehicle['marketPosition']) {
  if (position === 'Under Market') return 'badge badge-under';
  if (position === 'Over Market') return 'badge badge-over';
  return 'badge badge-need';
}

export function InventoryTable({ inventory, sortBy = 'age', sortDirection = 'desc', onSort = () => undefined }: Props) {
  return (
    <div className="panel">
      <div className="page-head">
        <div>
          <h2>Inventory Pulse</h2>
          <p>Imported vehicles with stock, year, make, model, mileage, cost and age.</p>
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Stock Number</th>
              <th>Year</th>
              <th>Make</th>
              <th>Model</th>
              <th>
                <button
                  type="button"
                  onClick={() => onSort('mileage')}
                  style={{ all: 'unset', cursor: 'pointer', color: 'inherit' }}
                >
                  Mileage {sortBy === 'mileage' ? (sortDirection === 'asc' ? '↑' : '↓') : '↕'}
                </button>
              </th>
              <th>
                <button
                  type="button"
                  onClick={() => onSort('cost')}
                  style={{ all: 'unset', cursor: 'pointer', color: 'inherit' }}
                >
                  Cost {sortBy === 'cost' ? (sortDirection === 'asc' ? '↑' : '↓') : '↕'}
                </button>
              </th>
              <th>
                <button
                  type="button"
                  onClick={() => onSort('age')}
                  style={{ all: 'unset', cursor: 'pointer', color: 'inherit' }}
                >
                  Age in Inventory {sortBy === 'age' ? (sortDirection === 'asc' ? '↑' : '↓') : '↕'}
                </button>
              </th>
              <th>Market</th>
              <th>Recommendation</th>
            </tr>
          </thead>
          <tbody>
            {inventory.map((vehicle) => (
              <tr key={`${vehicle.stockNumber}-${vehicle.vin}`}>
                <td>
                  <Link href={`/inventory/${vehicle.stockNumber}`} style={{ color: 'var(--accent)', fontWeight: 600 }}>
                    {vehicle.stockNumber}
                  </Link>
                </td>
                <td>{vehicle.year}</td>
                <td>{vehicle.make}</td>
                <td>{vehicle.model}</td>
                <td>{vehicle.mileage.toLocaleString()} mi</td>
                <td>${vehicle.cost.toLocaleString()}</td>
                <td>{vehicle.age} days</td>
                <td><span className={badgeClass(vehicle.marketPosition)}>{vehicle.marketPosition}</span></td>
                <td>{vehicle.recommendation}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
