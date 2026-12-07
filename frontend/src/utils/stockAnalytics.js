
const findTimeSeries = (value, depth = 0) => {
  if (!value || typeof value !== "object" || depth > 6) {
    return null;
  }

  const matchingKey = Object.keys(value).find((key) =>
    key.toLowerCase().includes("time series")
  );

  if (matchingKey && value[matchingKey]) {
    return value[matchingKey];
  }

  for (const nestedValue of Object.values(value)) {
    const result = findTimeSeries(nestedValue, depth + 1);

    if (result) {
      return result;
    }
  }

  return null;
};

const toNumber = (...values) => {
  for (const value of values) {
    const number = Number(value);

    if (value !== undefined && value !== null && value !== "" && Number.isFinite(number)) {
      return number;
    }
  }

  return null;
};

export const normalizeDailyPrices = (response) => {
  const timeSeries = findTimeSeries(response);

  if (!timeSeries) {
    return [];
  }

  return Object.entries(timeSeries)
    .map(([date, values]) => ({
      date,
      open: toNumber(values["1. open"], values.open),
      high: toNumber(values["2. high"], values.high),
      low: toNumber(values["3. low"], values.low),
      close: toNumber(
        values["4. close"],
        values["5. adjusted close"],
        values.close
      ),
      volume: toNumber(values["5. volume"], values.volume) ?? 0,
    }))
    .filter(
      (item) =>
        item.open !== null &&
        item.high !== null &&
        item.low !== null &&
        item.close !== null
    )
    .sort((a, b) => a.date.localeCompare(b.date));
};

const calculateSMA = (data, period) => {
  return data.map((item, index) => {
    if (index + 1 < period) {
      return { ...item, [`sma${period}`]: null };
    }

    const slice = data.slice(index - period + 1, index + 1);
    const average =
      slice.reduce((sum, entry) => sum + entry.close, 0) / period;

    return {
      ...item,
      [`sma${period}`]: average,
    };
  });
};

const calculateEMAValues = (values, period) => {
  const multiplier = 2 / (period + 1);
  const result = Array(values.length).fill(null);

  if (values.length < period) {
    return result;
  }

  const initialAverage =
    values.slice(0, period).reduce((sum, value) => sum + value, 0) /
    period;

  result[period - 1] = initialAverage;

  for (let index = period; index < values.length; index += 1) {
    result[index] =
      values[index] * multiplier +
      result[index - 1] * (1 - multiplier);
  }

  return result;
};

const calculateRSIValues = (values, period = 14) => {
  const result = Array(values.length).fill(null);

  if (values.length <= period) {
    return result;
  }

  let averageGain = 0;
  let averageLoss = 0;

  for (let index = 1; index <= period; index += 1) {
    const difference = values[index] - values[index - 1];

    if (difference > 0) {
      averageGain += difference;
    } else {
      averageLoss += Math.abs(difference);
    }
  }

  averageGain /= period;
  averageLoss /= period;

  const calculateRSI = () => {
    if (averageLoss === 0) {
      return 100;
    }

    const relativeStrength = averageGain / averageLoss;

    return 100 - 100 / (1 + relativeStrength);
  };

  result[period] = calculateRSI();

  for (let index = period + 1; index < values.length; index += 1) {
    const difference = values[index] - values[index - 1];
    const gain = Math.max(difference, 0);
    const loss = Math.max(-difference, 0);

    averageGain =
      (averageGain * (period - 1) + gain) / period;

    averageLoss =
      (averageLoss * (period - 1) + loss) / period;

    result[index] = calculateRSI();
  }

  return result;
};

export const calculateStockIndicators = (prices) => {
  if (!prices.length) {
    return [];
  }

  const closes = prices.map((item) => item.close);

  const sma20Data = calculateSMA(prices, 20);
  const sma50Data = calculateSMA(sma20Data, 50);

  const ema12 = calculateEMAValues(closes, 12);
  const ema26 = calculateEMAValues(closes, 26);

  const macdValues = closes.map((_, index) => {
    if (ema12[index] === null || ema26[index] === null) {
      return null;
    }

    return ema12[index] - ema26[index];
  });

  const validMacd = macdValues
    .map((value, index) => ({ value, index }))
    .filter((item) => item.value !== null);

  const signalValues = calculateEMAValues(
    validMacd.map((item) => item.value),
    9
  );

  const signalByIndex = Array(prices.length).fill(null);

  validMacd.forEach((item, index) => {
    signalByIndex[item.index] = signalValues[index];
  });

  const rsiValues = calculateRSIValues(closes, 14);

  return sma50Data.map((item, index) => {
    const macd = macdValues[index];
    const signal = signalByIndex[index];

    return {
      ...item,
      rsi: rsiValues[index],
      macd,
      macdSignal: signal,
      macdHistogram:
        macd !== null && signal !== null
          ? macd - signal
          : null,
    };
  });
};

export const filterPricesByPeriod = (data, period) => {
  if (period === "ALL" || !data.length) {
    return data;
  }

  const days = Number(period);
  const latestDate = new Date(`${data[data.length - 1].date}T00:00:00`);

  const cutoff = new Date(latestDate);
  cutoff.setDate(cutoff.getDate() - days);

  return data.filter(
    (item) => new Date(`${item.date}T00:00:00`) >= cutoff
  );
};
