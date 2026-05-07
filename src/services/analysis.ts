export interface StockDataPoint {
  date: string | Date;
  close: number;
  open: number;
  high: number;
  low: number;
  volume: number;
  adjClose?: number;
}

export interface AnalysisResult {
  sma20: (number | null)[];
  sma50: (number | null)[];
  dailyReturns: number[];
  volatility: number;
  highestPrice: number;
  lowestPrice: number;
  avgVolume: number;
}

export function calculateSMA(data: number[], window: number): (number | null)[] {
  const result: (number | null)[] = [];
  for (let i = 0; i < data.length; i++) {
    if (i < window - 1) {
      result.push(null);
    } else {
      const sum = data.slice(i - window + 1, i + 1).reduce((a, b) => a + b, 0);
      result.push(sum / window);
    }
  }
  return result;
}

export function calculateDailyReturns(data: number[]): number[] {
  const returns: number[] = [0];
  for (let i = 1; i < data.length; i++) {
    const ret = ((data[i] - data[i - 1]) / data[i - 1]) * 100;
    returns.push(ret);
  }
  return returns;
}

export function calculateVolatility(returns: number[]): number {
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance = returns.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / returns.length;
  return Math.sqrt(variance);
}
