import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PrayerGuide } from '@/components/prayer-guide';
import { useLocalSearchParams } from 'expo-router';

type Period = 'morning' | 'afternoon' | 'evening' | 'night';

const prayerContent: Record<Period, {
  label: string;
  title: string;
  description: string;
  steps: { title: string; text: string }[];
}> = {
  morning: {
    label: 'Morning Prayer',
    title: 'Begin your day with God',
    description: 'Offer your day to the Lord and ask for His guidance.',
    steps: [
      {
        title: 'The Sign of the Cross',
        text: 'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.',
      },
      {
        title: 'Morning Offering',
        text: 'O Jesus, through the Immaculate Heart of Mary, I offer You my prayers, works, joys and sufferings of this day for all the intentions of Your Sacred Heart, in union with the Holy Sacrifice of the Mass throughout the world, for the salvation of souls, the reparation of sins, and the reunion of all Christians. Amen.',
      },
      {
        title: 'A Prayer for Guidance',
        text: 'Lord God, as this new day begins, guide my thoughts, words and actions. Give me patience in difficulty, kindness towards others and courage to do what is right. Help me recognise Your presence in the people I meet today. Amen.',
      },
      {
        title: 'Our Father',
        text: 'Our Father, who art in heaven, hallowed be Thy name; Thy kingdom come; Thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses, as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.',
      },
      {
        title: 'The Sign of the Cross',
        text: 'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.',
      },
    ],
  },

  afternoon: {
    label: 'Afternoon Prayer',
    title: 'Pause and renew your spirit',
    description: 'Take a moment away from the demands of the day to remember God.',
    steps: [
      {
        title: 'Become Still',
        text: 'Be still for a moment. Breathe calmly and remember that God is present with you.',
      },
      {
        title: 'The Angelus',
        text: 'The Angel of the Lord declared unto Mary. And she conceived of the Holy Spirit. Hail Mary, full of grace, the Lord is with thee; blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.',
      },
      {
        title: 'A Prayer for Strength',
        text: 'Heavenly Father, strengthen me for the work that remains today. When I am tired, renew my spirit. When I am worried, give me peace. Help me treat everyone I meet with patience, humility and love. Amen.',
      },
      {
        title: 'A Prayer for Others',
        text: 'Lord, remember those who are sick, lonely, grieving or in need. Comfort them through Your mercy and guide those who care for them. May I also become an instrument of Your kindness. Amen.',
      },
      {
        title: 'Glory Be',
        text: 'Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen.',
      },
    ],
  },

  evening: {
    label: 'Evening Prayer',
    title: 'Give thanks for the day',
    description: 'Reflect on the day, give thanks and place everything in God’s hands.',
    steps: [
      {
        title: 'Become Still Before God',
        text: 'Take a quiet moment. Give thanks for the gift of this day and place everything that happened into God’s loving care.',
      },
      {
        title: 'An Evening Offering',
        text: 'Heavenly Father, thank You for accompanying me through this day. Forgive my failures, bless the good I have done, and help me grow in love and holiness. I place tomorrow in Your hands. Amen.',
      },
      {
        title: 'Examination of Conscience',
        text: 'Think quietly about your day. Where did you show love? Where did you fail to show patience or kindness? Ask God for forgiveness and the grace to do better tomorrow.',
      },
      {
        title: 'Act of Contrition',
        text: 'O my God, I am heartily sorry for having offended You, and I detest all my sins because I dread the loss of heaven and the pains of hell, but most of all because they offend You, my God, who are all good and deserving of all my love. I firmly resolve, with the help of Your grace, to confess my sins, to do penance, and to amend my life. Amen.',
      },
      {
        title: 'The Sign of the Cross',
        text: 'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.',
      },
    ],
  },

  night: {
    label: 'Night Prayer',
    title: 'Rest in the peace of Christ',
    description: 'End the day with prayer and entrust your rest to God.',
    steps: [
      {
        title: 'Quiet Your Heart',
        text: 'Slow down and become still. Let go of the worries of today and remember that you are never outside God’s loving care.',
      },
      {
        title: 'A Prayer Before Sleep',
        text: 'Lord Jesus Christ, thank You for the gift of this day. As I prepare to sleep, calm my thoughts, remove my fears and fill my heart with Your peace. Watch over my family and all those I love. Amen.',
      },
      {
        title: 'Guardian Angel Prayer',
        text: 'Angel of God, my guardian dear, to whom God’s love commits me here, ever this night be at my side, to light and guard, to rule and guide. Amen.',
      },
      {
        title: 'Into Your Hands',
        text: 'Father, into Your hands I commend my spirit. Protect me through the night, renew my strength and grant me a peaceful rest. May I wake tomorrow ready to serve You. Amen.',
      },
      {
        title: 'The Sign of the Cross',
        text: 'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.',
      },
    ],
  },
};

export default function PrayersScreen() {
  const params = useLocalSearchParams<{ period?: string }>();
  const [period, setPeriod] = useState<Period>('morning');

  useEffect(() => {
    const requested = params.period?.toLowerCase();
    if (requested && ['morning', 'afternoon', 'evening', 'night'].includes(requested)) {
      setPeriod(requested as Period);
    }
  }, [params.period]);
  const selected = useMemo(() => prayerContent[period], [period]);

  const periods: Period[] = ['morning', 'afternoon', 'evening', 'night'];

  return (
    <View style={{ flex: 1, backgroundColor: '#FAF7F2' }}>
      <View style={styles.switcher}>
        {periods.map((item) => (
          <Pressable
            key={item}
            onPress={() => setPeriod(item)}
            style={[styles.tab, period === item && styles.active]}
          >
            <Text style={[styles.tabText, period === item && styles.activeText]}>
              {prayerContent[item].label}
            </Text>
          </Pressable>
        ))}
      </View>

      <PrayerGuide
        key={period}
        prayerKey={period}
        eyebrow="DAILY CATHOLIC PRAYER"
        title={selected.title}
        description={selected.description}
        steps={selected.steps}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  switcher: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    backgroundColor: '#FAF7F2',
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 12,
    justifyContent: 'center',
  },
  tab: {
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 13,
    backgroundColor: '#F1E9DF',
  },
  active: {
    backgroundColor: '#641D32',
  },
  tabText: {
    color: '#641D32',
    fontWeight: '700',
    fontSize: 12,
  },
  activeText: {
    color: '#FFFFFF',
  },
});
