import React, { useMemo } from 'react';
import { PrayerGuide } from '@/components/prayer-guide';
const p = (title: string, text: string) => ({ title, text });
export default function DivineMercyScreen() {
  const steps = useMemo(() => {
    const list = [
      p('Sign of the Cross', 'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.'),
      p('Opening prayer', 'You expired, Jesus, but the source of life gushed forth for souls, and the ocean of mercy opened up for the whole world. O Fount of Life, unfathomable Divine Mercy, envelop the whole world and empty Yourself out upon us.'),
      p('Our Father', 'Our Father, who art in heaven, hallowed be Thy name; Thy kingdom come; Thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses, as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.'),
      p('Hail Mary', 'Hail Mary, full of grace, the Lord is with thee. Blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.'),
      p('Apostles’ Creed', 'I believe in God, the Father almighty, Creator of heaven and earth, and in Jesus Christ, His only Son, our Lord, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died and was buried; He descended into hell; on the third day He rose again from the dead; He ascended into heaven, and is seated at the right hand of God the Father almighty; from there He will come to judge the living and the dead. I believe in the Holy Spirit, the holy Catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.'),
    ];
    for (let i = 1; i <= 5; i++) {
      list.push(p(`Decade ${i} — Eternal Father`, 'Eternal Father, I offer You the Body and Blood, Soul and Divinity of Your dearly beloved Son, Our Lord Jesus Christ, in atonement for our sins and those of the whole world.'));
      list.push(p(`Decade ${i} — For the sake of His sorrowful Passion`, 'For the sake of His sorrowful Passion, have mercy on us and on the whole world. Pray this ten times.'));
    }
    list.push(p('Conclude — Holy God', 'Holy God, Holy Mighty One, Holy Immortal One, have mercy on us and on the whole world. Pray this three times.'));
    list.push(p('Closing prayer', 'Eternal God, in whom mercy is endless and the treasury of compassion inexhaustible, look kindly upon us and increase Your mercy in us, that in difficult moments we might not despair nor become despondent, but with great confidence submit ourselves to Your holy will, which is Love and Mercy itself. Amen.'));
    return list;
  }, []);
  return <PrayerGuide eyebrow="DIVINE MERCY DEVOTION" title="The Chaplet of Divine Mercy" description="Pray the chaplet slowly, entrusting the whole world to the loving mercy of Jesus." steps={steps} closing="Jesus, I trust in You." />;
}
