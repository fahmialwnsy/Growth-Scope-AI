import type { BusinessInput, ProfitResult } from './types';

export function calculateProfit(input: BusinessInput): ProfitResult {
  const marketplaceFee = input.price * (input.platformFeePercent / 100);
  const profitPerOrder = input.price - input.cost - marketplaceFee - input.packagingCost;
  const marginPercent = (profitPerOrder / input.price) * 100;
  const maxSafeAdsPerOrder = profitPerOrder * 0.8;

  let status: ProfitResult['status'];
  if (profitPerOrder <= 0 || marginPercent < 8) {
    status = 'Bahaya';
  } else if (marginPercent <= 18) {
    status = 'Margin Tipis';
  } else {
    status = 'Sehat';
  }

  return {
    marketplaceFee: Math.round(marketplaceFee),
    profitPerOrder: Math.round(profitPerOrder),
    marginPercent: Math.round(marginPercent * 10) / 10,
    maxSafeAdsPerOrder: Math.round(maxSafeAdsPerOrder),
    status,
  };
}
