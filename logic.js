function validNumber(value, money = false) {
  const text = String(value).trim();
  const pattern = money ? /^\d+(?:[.,]\d{1,2})?$/ : /^\d+(?:[.,]\d+)?$/;
  return pattern.test(text) && Number.isFinite(Number(text.replace(',', '.')));
}

function validDate(value) {
  if (!/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + 'T12:00:00Z');
  return Number.isFinite(+parsed) && parsed.toISOString().slice(0, 10) === value;
}

function billErrors(values) {
  const errors = {};
  for (const field of DEMO.bill.fields) {
    if (!Object.hasOwn(values, field.id)) continue;
    const value = values[field.id];
    if (field.type === 'date' && !validDate(value)) errors[field.id] = 'badDate';
    if (field.type === 'number' && !validNumber(value)) errors[field.id] = 'badNumber';
    if (field.type === 'decimal' && !validNumber(value, true)) errors[field.id] = 'badMoney';
  }
  if (validDate(values.period_start) && validDate(values.period_end) &&
      values.period_start > values.period_end) errors.period_end = 'dateOrder';
  return errors;
}

function casablancaTimestamp(date) {
  const format = new Intl.DateTimeFormat('en-GB', {
    timeZone: DEMO.timezone, numberingSystem: 'latn', hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit',
    minute: '2-digit', second: '2-digit', timeZoneName: 'longOffset'
  });
  const parts = Object.fromEntries(format.formatToParts(date).map(part => [part.type, part.value]));
  const offset = parts.timeZoneName.slice(3).replace('−', '-') || '+00:00';
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}${offset}`;
}
