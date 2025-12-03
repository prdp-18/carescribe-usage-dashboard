import { ModelType, CostBreakdown } from '@/types/BillingTypes';

const PRICING: Record<ModelType, { in: number; out: number }> = {
  'gemini-2.5-pro': { in: 3.5, out: 10.5 },
  'gemini-2.5-flash': { in: 0.35, out: 1.05 },
  'gemini-2.5-flash-lite': { in: 0.10, out: 0.20 },
};

const USD_TO_INR = 85;

export function calculateCost(
  model: ModelType,
  inputTokens: number,
  outputTokens: number
): CostBreakdown {
  const pricing = PRICING[model];
  if (!pricing) {
    throw new Error(`Unknown model: ${model}`);
  }

  const costUsd =
    (inputTokens / 1_000_000) * pricing.in +
    (outputTokens / 1_000_000) * pricing.out;

  return {
    usd: costUsd,
    inr: costUsd * USD_TO_INR,
  };
}

export function calculateTotalCost(
  items: Array<{ model_used: ModelType; input_tokens: number; output_tokens: number }>
): CostBreakdown {
  let totalUsd = 0;

  for (const item of items) {
    const cost = calculateCost(item.model_used, item.input_tokens, item.output_tokens);
    totalUsd += cost.usd;
  }

  return {
    usd: totalUsd,
    inr: totalUsd * USD_TO_INR,
  };
}

export function formatCurrency(amount: number, currency: 'USD' | 'INR'): string {
  if (currency === 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } else {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-US').format(num);
}




