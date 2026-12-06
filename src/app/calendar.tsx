import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  getLiturgicalDay,
  getLocalDateString,
  shiftCalendarDate,
  type LiturgicalDay,
} from '@/lib/liturgical-calendar';

const C = {
  burgundy: '#641D32',
  dark: '#28151D',
  gold: '#C49A58',
  cream: '#FAF7F2',
  white: '#FFFFFF',
  muted: '#81777A',
  border: '#EDE5E0',
  soft: '#F4EDE7',
};

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function getMonthDays(date: Date): (Date | null)[] {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const cells: (Date | null)[] = [];

  for (let i = 0; i < mondayOffset; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(new Date(year, month, day));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function colorForLiturgicalDay(color: string) {
  const value = color.toLowerCase();
  if (value.includes('purple') || value.includes('violet')) return '#75508A';
  if (value.includes('red')) return '#A9343B';
  if (value.includes('white') || value.includes('gold')) return '#C49A58';
  if (value.includes('rose')) return '#D78A9A';
  if (value.includes('black')) return '#51474A';
  return '#64805B';
}

function formatDate(date: string) {
  const parsed = new Date(`${date}T12:00:00`);
  return parsed.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function CalendarScreen() {
  const today = getLocalDateString(new Date());
  const [selectedDate, setSelectedDate] = useState(today);
  const [visibleMonth, setVisibleMonth] = useState(new Date());
  const [day, setDay] = useState<LiturgicalDay | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getLiturgicalDay(selectedDate)
      .then((result) => {
        if (active) setDay(result);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedDate]);

  const cells = useMemo(() => getMonthDays(visibleMonth), [visibleMonth]);
  const selectedMonth = monthKey(new Date(`${selectedDate}T12:00:00`));
  const currentMonth = monthKey(visibleMonth);
  const isSelectedMonth = selectedMonth === currentMonth;

  function selectDate(date: Date) {
    setSelectedDate(getLocalDateString(date));
    setVisibleMonth(new Date(date.getFullYear(), date.getMonth(), 1));
  }

  function changeMonth(amount: number) {
    setVisibleMonth(
      new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + amount, 1)
    );
  }

  function goToday() {
    setSelectedDate(today);
    setVisibleMonth(new Date());
  }

  const liturgicalColor = day ? colorForLiturgicalDay(day.color) : C.gold;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>THE CHURCH YEAR</Text>
            <Text style={styles.heading}>Liturgical Calendar</Text>
            <Text style={styles.intro}>
              Follow the seasons, celebrations and daily rhythm of the Catholic Church.
            </Text>
          </View>
          <Pressable onPress={goToday} style={styles.todayButton}>
            <Text style={styles.todayButtonText}>TODAY</Text>
          </Pressable>
        </View>

        <View style={styles.monthCard}>
          <View style={styles.monthHeader}>
            <Pressable
              accessibilityLabel="Previous month"
              onPress={() => changeMonth(-1)}
              style={styles.monthArrow}
            >
              <Text style={styles.arrowText}>‹</Text>
            </Pressable>
            <View style={styles.monthTitleWrap}>
              <Text style={styles.monthTitle}>
                {MONTHS[visibleMonth.getMonth()]} {visibleMonth.getFullYear()}
              </Text>
              <Text style={styles.monthSubtitle}>SELECT A DAY TO EXPLORE</Text>
            </View>
            <Pressable
              accessibilityLabel="Next month"
              onPress={() => changeMonth(1)}
              style={styles.monthArrow}
            >
              <Text style={styles.arrowText}>›</Text>
            </Pressable>
          </View>

          <View style={styles.weekRow}>
            {WEEKDAYS.map((name) => (
              <Text key={name} style={styles.weekday}>{name}</Text>
            ))}
          </View>

          <View style={styles.calendarGrid}>
            {cells.map((date, index) => {
              if (!date) return <View key={`empty-${index}`} style={styles.dayCell} />;

              const dateString = getLocalDateString(date);
              const selected = dateString === selectedDate;
              const isToday = dateString === today;

              return (
                <Pressable
                  key={dateString}
                  onPress={() => selectDate(date)}
                  style={[
                    styles.dayCell,
                    selected && styles.selectedDayCell,
                    isToday && !selected && styles.todayCell,
                  ]}
                >
                  <Text
                    style={[
                      styles.dayNumber,
                      selected && styles.selectedDayNumber,
                      isToday && !selected && styles.todayNumber,
                    ]}
                  >
                    {date.getDate()}
                  </Text>
                  {isToday && <View style={[styles.dayDot, selected && styles.selectedDot]} />}
                </Pressable>
              );
            })}
          </View>

          <View style={styles.calendarLegend}>
            <View style={styles.legendItem}>
              <View style={styles.todayLegendDot} />
              <Text style={styles.legendText}>Today</Text>
            </View>
            <Text style={styles.legendText}>Dates shown in your local calendar</Text>
          </View>
        </View>

        <View style={styles.selectedDateRow}>
          <View>
            <Text style={styles.eyebrow}>SELECTED CELEBRATION</Text>
            <Text style={styles.selectedDate}>{formatDate(selectedDate)}</Text>
          </View>
          <Pressable
            onPress={() => setSelectedDate(shiftCalendarDate(selectedDate, -1))}
            style={styles.dateArrow}
          >
            <Text style={styles.dateArrowText}>‹</Text>
          </Pressable>
          <Pressable
            onPress={() => setSelectedDate(shiftCalendarDate(selectedDate, 1))}
            style={styles.dateArrow}
          >
            <Text style={styles.dateArrowText}>›</Text>
          </Pressable>
        </View>

        {loading ? (
          <View style={styles.loadingCard}>
            <ActivityIndicator color={C.burgundy} size="large" />
            <Text style={styles.loadingText}>Loading the liturgical day…</Text>
          </View>
        ) : day ? (
          <>
            <View style={styles.celebrationCard}>
              <View style={styles.cardTopLine}>
                <View style={[styles.colorDot, { backgroundColor: liturgicalColor }]} />
                <Text style={styles.cardTopLabel}>LITURGICAL CELEBRATION</Text>
                <Text style={styles.colorName}>{day.color.toUpperCase()}</Text>
              </View>

              <Text style={styles.season}>{day.seasonLabel}</Text>
              <Text style={styles.celebrationTitle}>{day.name}</Text>
              <Text style={styles.rank}>{day.rankLabel}</Text>

              <View style={styles.cardDivider} />

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>LITURGICAL SEASON</Text>
                <Text style={styles.detailValue}>{day.seasonLabel}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>LITURGICAL COLOUR</Text>
                <Text style={styles.detailValue}>{day.color}</Text>
              </View>
              {day.seasonWeekLabel ? (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>WEEK</Text>
                  <Text style={styles.detailValue}>{day.seasonWeekLabel}</Text>
                </View>
              ) : null}
              {day.sundayCycle ? (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>SUNDAY CYCLE</Text>
                  <Text style={styles.detailValue}>{day.sundayCycle}</Text>
                </View>
              ) : null}
              {day.weekdayCycle ? (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>WEEKDAY CYCLE</Text>
                  <Text style={styles.detailValue}>{day.weekdayCycle}</Text>
                </View>
              ) : null}
              {day.psalterWeek ? (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>PSALTER</Text>
                  <Text style={styles.detailValue}>{day.psalterWeek}</Text>
                </View>
              ) : null}

              {day.holyDay ? (
                <View style={styles.holyDayNotice}>
                  <Text style={styles.holyDayText}>
                    ✦ {day.holyDayLabel || 'Holy Day of Obligation'}
                  </Text>
                </View>
              ) : null}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Mass Readings</Text>
              <Text style={styles.sectionDescription}>
                Scripture references for the celebration of the day.
              </Text>
              {day.readings.length ? (
                day.readings.map((reading, index) => (
                  <View key={`${reading.lectionary ?? reading.label}-${index}`} style={styles.readingCard}>
                    <Text style={styles.readingLabel}>{reading.label.toUpperCase()}</Text>
                    {reading.references.map((reference, referenceIndex) => (
                      <Text key={`${reference}-${referenceIndex}`} style={styles.readingReference}>
                        {reference}
                      </Text>
                    ))}
                    {reading.note ? <Text style={styles.readingNote}>{reading.note}</Text> : null}
                  </View>
                ))
              ) : (
                <View style={styles.emptyCard}>
                  <Text style={styles.emptyTitle}>Readings not available</Text>
                  <Text style={styles.emptyText}>
                    Verified reading references have not been supplied for this date.
                    Please check again when the calendar source is available.
                  </Text>
                </View>
              )}
              <Text style={styles.sourceNote}>
                Scripture references only. Full Bible text and audio require an appropriately
                licensed source.
              </Text>
            </View>

            {(day.optional.length > 0 || day.remembered.length > 0) && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Saints and Memorials</Text>
                <Text style={styles.sectionDescription}>
                  Additional celebrations recorded for this day.
                </Text>
                {[...day.optional, ...day.remembered].map((item, index) => (
                  <View key={`${item.name}-${index}`} style={styles.saintCard}>
                    <View style={styles.saintIcon}>
                      <Text style={styles.saintCross}>✝</Text>
                    </View>
                    <View style={styles.saintContent}>
                      <Text style={styles.saintName}>{item.name}</Text>
                      {item.rank ? <Text style={styles.saintRank}>{item.rank}</Text> : null}
                      {item.note ? <Text style={styles.saintNote}>{item.note}</Text> : null}
                    </View>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.infoNote}>
              <Text style={styles.infoTitle}>About the calendar</Text>
              <Text style={styles.infoText}>
                Liturgical observances can vary by country, diocese and local church.
                This view displays information returned by the calendar service. National
                and diocesan calendars will require their own verified data sources.
              </Text>
            </View>
          </>
        ) : null}

        <View style={styles.footer}>
          <Text style={styles.footerText}>CATHOLIC LIFE</Text>
          <Text style={styles.footerSubtext}>FAITH. PRAYER. COMMUNITY.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.cream },
  container: {
    width: '100%',
    maxWidth: 850,
    alignSelf: 'center',
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 125,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 22,
  },
  eyebrow: {
    color: C.gold,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.8,
    marginBottom: 7,
  },
  heading: {
    color: C.dark,
    fontSize: 29,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  intro: {
    color: C.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 7,
    maxWidth: 520,
  },
  todayButton: {
    backgroundColor: C.burgundy,
    borderRadius: 22,
    paddingHorizontal: 17,
    paddingVertical: 11,
  },
  todayButtonText: {
    color: C.white,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  monthCard: {
    backgroundColor: C.white,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 27,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  monthArrow: {
    width: 39,
    height: 39,
    borderRadius: 20,
    backgroundColor: C.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowText: { color: C.burgundy, fontSize: 28, lineHeight: 30 },
  monthTitleWrap: { alignItems: 'center' },
  monthTitle: { color: C.dark, fontSize: 18, fontWeight: '800' },
  monthSubtitle: {
    color: C.muted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: 5,
  },
  weekRow: { flexDirection: 'row', marginBottom: 8 },
  weekday: {
    width: `${100 / 7}%`,
    textAlign: 'center',
    color: C.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  calendarGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    maxHeight: 53,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    marginBottom: 2,
  },
  selectedDayCell: { backgroundColor: C.burgundy },
  todayCell: { borderWidth: 1.5, borderColor: C.gold },
  dayNumber: { color: C.dark, fontSize: 13, fontWeight: '600' },
  selectedDayNumber: { color: C.white, fontWeight: '800' },
  todayNumber: { color: C.burgundy, fontWeight: '800' },
  dayDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: C.gold,
    marginTop: 3,
  },
  selectedDot: { backgroundColor: C.white },
  calendarLegend: {
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingTop: 13,
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  todayLegendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: C.gold,
  },
  legendText: { color: C.muted, fontSize: 10 },
  selectedDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  selectedDate: { color: C.dark, fontSize: 15, fontWeight: '800' },
  dateArrow: {
    marginLeft: 'auto',
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateArrowText: { color: C.burgundy, fontSize: 24, lineHeight: 26 },
  loadingCard: {
    minHeight: 170,
    backgroundColor: C.white,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 13,
  },
  loadingText: { color: C.muted, fontSize: 12 },
  celebrationCard: {
    backgroundColor: C.white,
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 27,
  },
  cardTopLine: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  colorDot: { width: 9, height: 9, borderRadius: 5, marginRight: 8 },
  cardTopLabel: {
    color: C.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.1,
    flex: 1,
  },
  colorName: { color: C.burgundy, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  season: { color: C.gold, fontSize: 12, fontWeight: '800', marginBottom: 8 },
  celebrationTitle: {
    color: C.dark,
    fontSize: 25,
    lineHeight: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  rank: { color: C.muted, fontSize: 12, marginTop: 7 },
  cardDivider: { height: 1, backgroundColor: C.border, marginVertical: 20 },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 9,
  },
  detailLabel: {
    color: C.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  detailValue: {
    color: C.dark,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'right',
    flexShrink: 1,
  },
  holyDayNotice: {
    backgroundColor: '#F8F0E3',
    borderRadius: 12,
    padding: 13,
    marginTop: 13,
  },
  holyDayText: { color: C.burgundy, fontSize: 12, fontWeight: '800' },
  section: { marginBottom: 27 },
  sectionTitle: { color: C.dark, fontSize: 21, fontWeight: '800' },
  sectionDescription: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 5,
    marginBottom: 13,
  },
  readingCard: {
    backgroundColor: C.white,
    borderRadius: 15,
    padding: 17,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 9,
  },
  readingLabel: {
    color: C.gold,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.1,
    marginBottom: 8,
  },
  readingReference: {
    color: C.dark,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 23,
  },
  readingNote: { color: C.muted, fontSize: 11, marginTop: 7, lineHeight: 17 },
  emptyCard: {
    backgroundColor: C.white,
    borderRadius: 15,
    padding: 18,
    borderWidth: 1,
    borderColor: C.border,
  },
  emptyTitle: { color: C.dark, fontSize: 14, fontWeight: '800', marginBottom: 6 },
  emptyText: { color: C.muted, fontSize: 12, lineHeight: 19 },
  sourceNote: { color: C.muted, fontSize: 10, lineHeight: 16, marginTop: 9 },
  saintCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 15,
    padding: 14,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 9,
  },
  saintIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: C.soft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  saintCross: { color: C.burgundy, fontSize: 19 },
  saintContent: { flex: 1 },
  saintName: { color: C.dark, fontSize: 13, fontWeight: '800' },
  saintRank: { color: C.gold, fontSize: 10, fontWeight: '700', marginTop: 4 },
  saintNote: { color: C.muted, fontSize: 11, lineHeight: 17, marginTop: 4 },
  infoNote: {
    backgroundColor: '#F1E9DF',
    borderRadius: 16,
    padding: 17,
    marginBottom: 25,
  },
  infoTitle: { color: C.burgundy, fontSize: 13, fontWeight: '800', marginBottom: 6 },
  infoText: { color: '#65585B', fontSize: 11, lineHeight: 18 },
  footer: { alignItems: 'center', paddingTop: 10 },
  footerText: { color: C.burgundy, fontSize: 11, fontWeight: '900', letterSpacing: 2 },
  footerSubtext: { color: C.muted, fontSize: 8, letterSpacing: 1.5, marginTop: 5 },
});
