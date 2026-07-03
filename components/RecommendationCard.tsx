import { Vehicle } from '@/types/vehicle';

type Props = {
  vehicle: Vehicle;
};

export function RecommendationCard({ vehicle }: Props) {
  return (
    <div className="recommendation-card">
      <div className="badge badge-over">{vehicle.recommendation}</div>
      <h3>{vehicle.year} {vehicle.make} {vehicle.model}</h3>
      <p>{vehicle.stockNumber}</p>
      <p>Market position: {vehicle.marketPosition}</p>
      <p>Suggested move: Review pricing, condition, and exposure window.</p>
    </div>
  );
}
