import axios from 'axios';
import type {
  Category,
  InflatableListItem,
  InflatableDetail,
  AvailabilityCalendarResponse,
  PriceBreakdown,
  DeliveryZoneCheck,
  AddonItem,
  ReservationCreatePayload,
  Reservation,
  CheckoutSessionResponse,
} from '@/types';

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// ---- Catalog ----

export const getCategories = (): Promise<Category[]> =>
  api.get('/catalog/categories/').then(r => r.data);

export const getInflatables = (params?: {
  category?: string;
  wet_dry?: string;
  search?: string;
  featured?: boolean;
}): Promise<{ results: InflatableListItem[]; count: number }> =>
  api.get('/catalog/inflatables/', { params }).then(r => r.data);

export const getFeaturedInflatables = (): Promise<InflatableListItem[]> =>
  api.get('/catalog/inflatables/featured/').then(r => r.data);

export const getInflatable = (slug: string): Promise<InflatableDetail> =>
  api.get(`/catalog/inflatables/${slug}/`).then(r => r.data);

// ---- Pricing & Availability ----

export const getAvailabilityCalendar = (
  inflatable_id: number,
  year: number,
  month: number
): Promise<AvailabilityCalendarResponse> =>
  api.get(`/pricing/availability/${inflatable_id}/`, { params: { year, month } }).then(r => r.data);

export const calculatePrice = (payload: {
  inflatable_id: number;
  event_date: string;
  delivery_zone_id?: number | null;
  addon_ids?: number[];
  include_damage_waiver?: boolean;
}): Promise<PriceBreakdown> =>
  api.post('/pricing/calculate/', payload).then(r => r.data);

export const checkDeliveryZone = (zip_code: string): Promise<DeliveryZoneCheck> =>
  api.post('/pricing/delivery-zone-check/', { zip_code }).then(r => r.data);

export const getAddons = (): Promise<AddonItem[]> =>
  api.get('/pricing/addons/').then(r => r.data);

// ---- Reservations ----

export const createReservation = (payload: ReservationCreatePayload): Promise<Reservation> =>
  api.post('/reservations/', payload).then(r => r.data);

export const getReservation = (id: string): Promise<Reservation> =>
  api.get(`/reservations/${id}/`).then(r => r.data);

// ---- Payments ----

export const createCheckoutSession = (
  reservation_id: string,
  payment_type: 'deposit' | 'full'
): Promise<CheckoutSessionResponse> =>
  api.post('/payments/create-session/', { reservation_id, payment_type }).then(r => r.data);
