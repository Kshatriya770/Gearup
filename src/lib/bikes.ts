import type { Bike } from '@/types';

export function bikeName(b: Pick<Bike, 'year' | 'make' | 'model'>): string {
  return `${b.year} ${b.make} ${b.model}`;
}

/** Stock card fields only. Keep detail photos, records and copy on the detail page. */
export function bikeCardData(bike: Bike): Bike {
  const { slug, make, model, year, price, wasPrice, mileage, engineCc, style, image, badge, status,
    colour, fuel, gearbox, showroomLocation, deliveryAvailable } = bike;
  return { slug, make, model, year, price, wasPrice, mileage, engineCc, style, image, badge, status,
    colour, fuel, gearbox, showroomLocation, deliveryAvailable };
}

export const styleLabels: Record<Bike['style'], string> = {
  sports: 'Sportsbike',
  naked: 'Naked',
  adventure: 'Adventure',
  cruiser: 'Cruiser',
  classic: 'Classic',
  tourer: 'Tourer',
  scooter: 'Scooter/Moped',
  enduro: 'Enduro',
};

/** Bikes in the same style first, then the rest; never the bike itself. */
export function similarBikes(bike: Bike, all: Bike[], count = 3): Bike[] {
  const others = all.filter((b) => b.slug !== bike.slug);
  return [...others.filter((b) => b.style === bike.style), ...others.filter((b) => b.style !== bike.style)].slice(0, count);
}
