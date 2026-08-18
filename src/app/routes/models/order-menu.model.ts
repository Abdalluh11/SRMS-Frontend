export interface OrderMenu {
  id: number;
  paymentStatus: string;
  orderDate: Date | null;
  orderType: string;
  totalAmount: number | null;
  discountAmount: number | null;
  netAmount: number | null;
  status: string;
  deliveryPersonId?: number;

  deliveryPersonName?: string;
  feedbackSummary?: string;
  locationOrderAddress?: string;
  orderPayVias: string[];
  orderProductSizes: string[];
}
