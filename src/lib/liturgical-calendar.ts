export type ReadingReference = {
  label: string;
  references: string[];
  lectionary?: string | null;
  note?: string | null;
};

export type OptionalCelebration = {
  name: string;
  rank?: string | null;
  note?: string | null;
};

export type LiturgicalDay = {
  date: string;
  name: string;
  seasonLabel: string;
  seasonWeekLabel?: string | null;
  rankLabel: string;
  color: string;
  holyDay?: boolean;
  holyDayLabel?: string | null;
  sundayCycle?: string | null;
  weekdayCycle?: string | null;
  psalterWeek?: string | null;
  readings: ReadingReference[];
  optional: OptionalCelebration[];
  remembered: OptionalCelebration[];
};

const BASE_URL = 'https://liturcal.org/api/v1/en/days';
const cache = new Map<string, LiturgicalDay>();

function text(value: unknown): string {
  if (typeof value === 'string' || typeof value === 'number') {
    return String(value);
  }
  return '';
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function getEasterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function addDays(date: Date, amount: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

function firstSundayOfAdvent(year: number): Date {
  const christmas = new Date(year, 11, 25);
  const fourthSunday = new Date(christmas);
  fourthSunday.setDate(25 - fourthSunday.getDay());
  return addDays(fourthSunday, -21);
}

function getSeason(date: Date): {
  season: string;
  color: string;
  week: string;
} {
  const year = date.getFullYear();
  const easter = getEasterSunday(year);
  const ashWednesday = addDays(easter, -46);
  const pentecost = addDays(easter, 49);
  const advent = firstSundayOfAdvent(year);
  const nextAdvent = firstSundayOfAdvent(year + 1);
  const christmas = new Date(year, 11, 25);
  const baptism = new Date(year, 0, 6);

  const day = new Date(year, date.getMonth(), date.getDate());
  const diffDays = (a: Date, b: Date) =>
    Math.floor((a.getTime() - b.getTime()) / 86400000);

  if (day >= advent && day < christmas) {
    const week = Math.floor(diffDays(day, advent) / 7) + 1;
    return { season: 'Advent', color: 'Purple', week: `Week ${week} of Advent` };
  }

  if (day >= christmas || day < baptism) {
    return { season: 'Christmas', color: 'White', week: 'Christmas Season' };
  }

  if (day >= ashWednesday && day < easter) {
    if (diffDays(day, easter) === -7) {
      return { season: 'Holy Week', color: 'Red', week: 'Holy Week' };
    }
    return { season: 'Lent', color: 'Purple', week: 'Lenten Season' };
  }

  if (day >= easter && day <= pentecost) {
    return { season: 'Easter', color: 'White', week: 'Easter Season' };
  }

  if (day > pentecost && day < nextAdvent) {
    return { season: 'Ordinary Time', color: 'Green', week: 'Ordinary Time' };
  }

  return { season: 'Ordinary Time', color: 'Green', week: 'Ordinary Time' };
}

function normaliseCelebrations(value: unknown): OptionalCelebration[] {
  return list(value).map((item) => {
    if (typeof item === 'string') return { name: item };
    const record = item as Record<string, unknown>;
    return {
      name: text(record.name ?? record.title ?? record.label) || 'Celebration',
      rank: text(record.rank ?? record.rankLabel) || null,
      note: text(record.note ?? record.description) || null,
    };
  });
}

function normaliseReadings(value: unknown): ReadingReference[] {
  return list(value).map((item, index) => {
    if (typeof item === 'string') {
      return {
        label: `Reading ${index + 1}`,
        references: [item],
      };
    }

    const record = item as Record<string, unknown>;
    const rawReferences = record.references ?? record.reference ?? record.reading;
    const references = Array.isArray(rawReferences)
      ? rawReferences.map(text).filter(Boolean)
      : [text(rawReferences)].filter(Boolean);

    return {
      label: text(record.label ?? record.name ?? record.type) || `Reading ${index + 1}`,
      references,
      lectionary: text(record.lectionary) || null,
      note: text(record.note ?? record.description) || null,
    };
  });
}

function fallbackDay(date: string): LiturgicalDay {
  const parsed = new Date(`${date}T12:00:00`);
  const season = getSeason(parsed);

  return {
    date,
    name: 'Daily celebration details unavailable',
    seasonLabel: season.season,
    seasonWeekLabel: season.week,
    rankLabel: 'Calendar details not verified',
    color: season.color,
    readings: [],
    optional: [],
    remembered: [],
  };
}

function normaliseDay(raw: unknown, requestedDate: string): LiturgicalDay {
  const data = raw as Record<string, unknown>;
  const fallback = fallbackDay(requestedDate);
  const season = text(data.seasonLabel ?? data.season ?? data.liturgicalSeason);
  const readings = normaliseReadings(data.readings ?? data.massReadings);
  const date = text(data.date) || requestedDate;

  return {
    date,
    name: text(data.name ?? data.title ?? data.celebration) || fallback.name,
    seasonLabel: season || fallback.seasonLabel,
    seasonWeekLabel:
      text(data.seasonWeekLabel ?? data.seasonWeek ?? data.week) ||
      fallback.seasonWeekLabel,
    rankLabel: text(data.rankLabel ?? data.rank ?? data.grade) || fallback.rankLabel,
    color: text(data.color ?? data.liturgicalColor ?? data.colour) || fallback.color,
    holyDay: Boolean(data.holyDay ?? data.isHolyDay),
    holyDayLabel: text(data.holyDayLabel ?? data.holyDayName) || null,
    sundayCycle: text(data.sundayCycle) || null,
    weekdayCycle: text(data.weekdayCycle) || null,
    psalterWeek: text(data.psalterWeek) || null,
    readings,
    optional: normaliseCelebrations(data.optional ?? data.optionalCelebrations),
    remembered: normaliseCelebrations(data.remembered ?? data.memorials),
  };
}

export async function getLiturgicalDay(date: string): Promise<LiturgicalDay> {
  const cached = cache.get(date);
  if (cached) return cached;

  try {
    const response = await fetch(`${BASE_URL}/${date}.json`, {
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Calendar service returned ${response.status}`);
    }

    const raw = await response.json();
    if (!raw || typeof raw !== 'object') {
      throw new Error('The calendar service returned invalid data.');
    }

    const result = normaliseDay(raw, date);
    cache.set(date, result);
    return result;
  } catch (error) {
    console.warn('Liturgical calendar unavailable:', error);
    return fallbackDay(date);
  }
}

export function getLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function shiftCalendarDate(date: string, amount: number): string {
  const [year, month, day] = date.split('-').map(Number);
  const next = new Date(year, month - 1, day);
  next.setDate(next.getDate() + amount);
  return getLocalDateString(next);
}
