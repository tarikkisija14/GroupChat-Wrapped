function toSarajevo(ts) {
  const d = new Date(ts);
  const year = d.getUTCFullYear();

  const marchLast = new Date(Date.UTC(year, 2, 31));
  const marchSunday = 31 - marchLast.getUTCDay();
  const dstStart = Date.UTC(year, 2, marchSunday, 1, 0, 0);

  const octLast = new Date(Date.UTC(year, 9, 31));
  const octSunday = 31 - octLast.getUTCDay();
  const dstEnd = Date.UTC(year, 9, octSunday, 1, 0, 0);

  const isDST = ts >= dstStart && ts < dstEnd;
  const offset = isDST ? 2 : 1;

  const local = new Date(ts + offset * 3600000);
  return {
    date: local,
    year: local.getUTCFullYear(),
    month: local.getUTCMonth(),
    day: local.getUTCDate(),
    hour: local.getUTCHours(),
    minute: local.getUTCMinutes(),
    dayOfWeek: local.getUTCDay(),
    dateStr: `${local.getUTCFullYear()}-${String(local.getUTCMonth()+1).padStart(2,'0')}-${String(local.getUTCDate()).padStart(2,'0')}`,
    monthStr: `${local.getUTCFullYear()}-${String(local.getUTCMonth()+1).padStart(2,'0')}`,
  };
}

module.exports = { toSarajevo };
