/**
 * Pure, side-effect-free aggregation helpers. Every chart on the
 * Dashboard/Analytics pages is fed by one of these — they only ever
 * summarize real records already fetched from the backend (complaints,
 * predictions, letters, authority recommendations), never generate or
 * assume data.
 */

/** Counts items by an arbitrary field, defaulting missing values to `fallbackLabel`. */
export function groupByField(items, field, fallbackLabel = 'Uncategorized') {
  const counts = {};
  items.forEach((item) => {
    const key = item[field] || fallbackLabel;
    counts[key] = (counts[key] || 0) + 1;
  });
  return counts;
}

/** Sorts a {label: count} map descending and takes the top N, folding the rest into "Other". */
export function topNWithOther(counts, n = 6, otherLabel = 'Other') {
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  if (entries.length <= n) return Object.fromEntries(entries);

  const top = entries.slice(0, n);
  const rest = entries.slice(n).reduce((sum, [, count]) => sum + count, 0);
  return Object.fromEntries([...top, [otherLabel, rest]]);
}

const MONTH_FORMAT = { month: 'short', year: '2-digit' };

/** Builds a zero-filled monthly time series (oldest -> newest) covering the last `months` months. */
export function groupByMonth(items, dateField, months = 6) {
  const now = new Date();
  const buckets = [];
  for (let i = months - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleDateString(undefined, MONTH_FORMAT), count: 0 });
  }
  const byKey = Object.fromEntries(buckets.map((b) => [b.key, b]));

  items.forEach((item) => {
    const raw = item[dateField];
    if (!raw) return;
    const d = new Date(raw);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (byKey[key]) byKey[key].count += 1;
  });

  return { labels: buckets.map((b) => b.label), values: buckets.map((b) => b.count) };
}

const DAY_FORMAT = { month: 'short', day: 'numeric' };

/** Builds a zero-filled daily time series (oldest -> newest) covering the last `days` days. */
export function groupByDay(items, dateField, days = 14) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const buckets = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    buckets.push({ key: d.toDateString(), label: d.toLocaleDateString(undefined, DAY_FORMAT), count: 0 });
  }
  const byKey = Object.fromEntries(buckets.map((b) => [b.key, b]));

  items.forEach((item) => {
    const raw = item[dateField];
    if (!raw) return;
    const key = new Date(raw).toDateString();
    if (byKey[key]) byKey[key].count += 1;
  });

  return { labels: buckets.map((b) => b.label), values: buckets.map((b) => b.count) };
}

/**
 * Buckets predictions by confidence_score into High/Medium/Low bands
 * — a client-side grouping of the real confidence_score field, used
 * consistently with PredictionSection's confidenceLabel() logic.
 */
export function confidenceDistribution(predictions) {
  const bands = { 'High confidence': 0, 'Medium confidence': 0, 'Low confidence': 0 };
  predictions.forEach((p) => {
    if (p.confidence_score == null) return;
    if (p.confidence_score >= 0.7) bands['High confidence'] += 1;
    else if (p.confidence_score >= 0.4) bands['Medium confidence'] += 1;
    else bands['Low confidence'] += 1;
  });
  return bands;
}

/**
 * For each prediction, finds which of refund/replacement/compensation
 * has the highest probability and counts how often each "leads" —
 * a real summary of the model's actual output, not a synthetic metric.
 */
export function outcomeFrequency(predictions) {
  const counts = { Refund: 0, Replacement: 0, Compensation: 0 };
  predictions.forEach((p) => {
    const options = [
      ['Refund', p.refund_probability],
      ['Replacement', p.replacement_probability],
      ['Compensation', p.compensation_probability],
    ].filter(([, value]) => value != null);
    if (options.length === 0) return;
    const [topLabel] = options.reduce((best, current) => (current[1] > best[1] ? current : best));
    counts[topLabel] += 1;
  });
  return counts;
}

/** Average of a numeric field across a list, or null if there's nothing to average. */
export function average(items, field) {
  const values = items.map((i) => i[field]).filter((v) => v != null);
  if (values.length === 0) return null;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}
