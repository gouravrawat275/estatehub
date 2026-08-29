import { Car, Waves, Dumbbell, ShieldCheck, DoorOpen, Trees, ArrowUpDown, BatteryCharging, Sofa, Camera, Snowflake } from 'lucide-react';

export const PROPERTY_TYPES = ['Apartment', 'Villa', 'House', 'Plot', 'Office', 'Shop', 'Warehouse'];
export const LISTING_TYPES = ['For Sale', 'For Rent'];
export const AMENITIES = [
  'Parking', 'Swimming Pool', 'Gym', 'Security', 'Balcony', 'Garden',
  'Lift', 'Power Backup', 'Furnished', 'CCTV', 'Air Conditioning',
];
export const CITIES = ['Jaipur', 'Delhi', 'Gurgaon', 'Noida', 'Mumbai', 'Pune', 'Bengaluru', 'Hyderabad', 'Chandigarh'];
export const AREA_UNITS = ['sqft', 'sqm', 'acre'];

export const AMENITY_ICONS = {
  Parking: Car,
  'Swimming Pool': Waves,
  Gym: Dumbbell,
  Security: ShieldCheck,
  Balcony: DoorOpen,
  Garden: Trees,
  Lift: ArrowUpDown,
  'Power Backup': BatteryCharging,
  Furnished: Sofa,
  CCTV: Camera,
  'Air Conditioning': Snowflake,
};

export const STATUS_COLORS = {
  Approved: 'text-sage bg-sage/10',
  Pending: 'text-brass-dark dark:text-brass-light bg-brass/10',
  Rejected: 'text-rust bg-rust/10',
  Sold: 'text-ink-light bg-ink/10 dark:bg-white/10',
  Rented: 'text-ink-light bg-ink/10 dark:bg-white/10',
};

export const INQUIRY_STATUS_COLORS = {
  New: 'text-brass-dark dark:text-brass-light bg-brass/10',
  Contacted: 'text-sage bg-sage/10',
  Closed: 'text-ink-light bg-ink/10 dark:bg-white/10',
};
