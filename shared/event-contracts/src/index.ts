export const KAFKA_TOPICS = {
  TRANSFER_EVENTS: 'warehouse.transfer.events',
  INVENTORY_EVENTS: 'warehouse.inventory.events',
  SYSTEM_EVENTS: 'warehouse.system.events',
} as const;

export type KafkaTopic = (typeof KAFKA_TOPICS)[keyof typeof KAFKA_TOPICS];

export type TransferEventType =
  | 'TRANSFER_SHIPPED'
  | 'TRANSFER_RECEIVED'
  | 'TRANSFER_ACCEPTED'
  | 'TRANSFER_REJECTED';

export interface TransferShippedPayload {
  saga_id: string;
  ma_giao_dich_global: string;
  ma_phieu_dc: string;
  ma_kho: string;
  ma_sp: string;
  so_luong: number;
  ton_truoc: number;
  ton_sau: number;
  event_time: string;
  kho_xuat?: string;
}

export interface TransferReceivedPayload {
  saga_id: string;
  ma_giao_dich_global: string;
  ma_phieu_dc: string;
  ma_kho: string;
  ma_sp: string;
  so_luong_thuc_nhan: number;
  ton_truoc: number;
  ton_sau: number;
  event_time: string;
  kho_nhap?: string;
}

export interface KafkaEventEnvelope<TPayload = unknown> {
  event_id: string;
  saga_id: string | null;
  ma_giao_dich_global: string | null;
  event_type: string;
  aggregate_id: string;
  source_node: string;
  payload: TPayload;
  version: number;
  created_at: string;
  published_at: string;
}
