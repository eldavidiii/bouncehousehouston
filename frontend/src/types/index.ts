// Core catalog types
export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  icon: string;
  image: string | null;
  sort_order: number;
  inflatable_count: number;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
}

export interface InflatableMedia {
  id: number;
  media_type: 'image' | 'video';
  image: string | null;
  video_url: string;
  alt_text: string;
  caption: string;
  sort_order: number;
  is_thumbnail: boolean;
}

export interface InflatableListItem {
  id: number;
  title: string;
  slug: string;
  short_description: string;
  status: string;
  category_name: string;
  category_slug: string;
  wet_dry: 'dry' | 'wet' | 'both';
  age_recommendation: string;
  capacity: number | null;
  base_price: string;
  weekend_price: string | null;
  holiday_price: string | null;
  weekday_price: string | null;
  thumbnail_url: string | null;
  featured: boolean;
  length_ft: string | null;
  width_ft: string | null;
  height_ft: string | null;
}

export interface InflatableDetail extends InflatableListItem {
  category: Category;
  tags: Tag[];
  media: InflatableMedia[];
  description: string;
  supervision_notes: string;
  setup_requirements: string;
  delivery_limitations: string;
  dimensions_display: string;
  power_requirements: string;
  deposit_percentage: string;
  video_embed_url: string;
  meta_title: string;
  meta_description: string;
}

// Pricing types
export type AvailabilityStatus = 'available' | 'unavailable' | 'booked' | 'maintenance' | 'blackout';

export interface AvailabilityCalendarResponse {
  inflatable_id: number;
  year: number;
  month: number;
  availability: Record<string, AvailabilityStatus>;
}

export interface AddonItem {
  id: number;
  name: string;
  description: string;
  price: string;
}

export interface DeliveryZoneCheck {
  serviceable: boolean;
  zone_id?: number;
  zone_name?: string;
  delivery_fee?: string;
  description?: string;
  message?: string;
}

export interface PriceBreakdown {
  inflatable_id: number;
  inflatable_title: string;
  event_date: string;
  base_price: string;
  date_adjustment: string;
  date_rule_label: string;
  subtotal: string;
  delivery_fee: string;
  addon_lines: AddonLine[];
  addon_total: string;
  damage_waiver: string;
  tax_rate: string;
  tax_amount: string;
  total_amount: string;
  deposit_percentage: string;
  deposit_amount: string;
  balance_due: string;
}

export interface AddonLine {
  addon_id: number;
  name: string;
  quantity: number;
  unit_price: string;
  line_total: string;
}

// Reservation types
export interface ReservationCreatePayload {
  inflatable_id: number;
  event_date: string;
  event_start_time: string;
  event_end_time: string;
  event_type: string;
  event_notes?: string;
  customer_first_name: string;
  customer_last_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_street: string;
  delivery_city: string;
  delivery_state: string;
  delivery_zip_code: string;
  delivery_notes?: string;
  delivery_zone_id?: number | null;
  addon_ids?: number[];
  include_damage_waiver?: boolean;
}

export interface Reservation {
  id: string;
  reservation_number: string;
  status: string;
  customer_first_name: string;
  customer_last_name: string;
  customer_email: string;
  customer_phone: string;
  event_date: string;
  event_start_time: string;
  event_end_time: string;
  event_type: string;
  event_notes: string;
  delivery_address: {
    street: string;
    city: string;
    state: string;
    zip_code: string;
    notes: string;
  };
  subtotal: string;
  delivery_fee: string;
  addon_total: string;
  damage_waiver: string;
  tax_amount: string;
  total_amount: string;
  deposit_amount: string;
  amount_paid: string;
  balance_due: string;
  items: ReservationItem[];
  addons: ReservationAddon[];
  created_at: string;
  hold_until: string | null;
}

export interface ReservationItem {
  id: number;
  inflatable: number;
  inflatable_title: string;
  inflatable_slug: string;
  quantity: number;
  unit_price: string;
  line_total: string;
  price_rule_applied: string;
}

export interface ReservationAddon {
  id: number;
  addon: number;
  addon_name: string;
  quantity: number;
  unit_price: string;
  line_total: string;
}

export interface CheckoutSessionResponse {
  session_id: string;
  session_url: string;
}
