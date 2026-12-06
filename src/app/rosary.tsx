import React, { useMemo } from 'react';
import { PrayerGuide } from '@/components/prayer-guide';

const mysteriesByDay: Record<number, string[]> = {
  0: ['The Resurrection', 'The Ascension', 'The Descent of the Holy Spirit', 'The Assumption of Mary', 'The Coronation of Mary'],
  1: ['The Annunciation', 'The Visitation', 'The Nativity of Jesus', 'The Presentation of Jesus', 'The Finding of Jesus in the Temple'],
  2: ['The Agony in the Garden', 'The Scourging at the Pillar', 'The Crowning with Thorns', 'The Carrying of the Cross', 'The Crucifixion'],
  3: ['The Baptism of Jesus', 'The Wedding at Cana', 'The Proclamation of the Kingdom', 'The Transfiguration', 'The Institution of the Eucharist'],
  4: ['The Agony in the Garden', 'The Scourging at the Pillar', 'The Crowning with Thorns', 'The Carrying of the Cross', 'The Crucifixion'],
  5: ['The Annunciation', 'The Visitation', 'The Nativity of Jesus', 'The Presentation of Jesus', 'The Finding of Jesus in the Temple'],
  6: ['The Resurrection', 'The Ascension', 'The Descent of the Holy Spirit', 'The Assumption of Mary', 'The Coronation of Mary'],
};
const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const prayer = (title: string, text: string) => ({ title, text });
export default function RosaryScreen() {
  const day = new Date().getDay();
  const mysteries = mysteriesByDay[day];
  const steps = useMemo(() => {
    const list = [
      prayer('Sign of the Cross', 'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.'),
      prayer('Apostles’ Creed', 'I believe in God, the Father almighty, Creator of heaven and earth, and in Jesus Christ, His only Son, our Lord, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died and was buried; He descended into hell; on the third day He rose again from the dead; He ascended into heaven, and is seated at the right hand of God the Father almighty; from there He will come to judge the living and the dead. I believe in the Holy Spirit, the holy Catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.'),
      prayer('Our Father', 'Our Father, who art in heaven, hallowed be Thy name; Thy kingdom come; Thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses, as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.'),
      prayer('Three Hail Marys', 'Hail Mary, full of grace, the Lord is with thee. Blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen. (Pray three times.)'),
      prayer('Glory Be', 'Glory be to the Father, and to the Son, and to the Holy Spirit, as it was in the beginning, is now, and ever shall be, world without end. Amen.'),
    ];
    mysteries.forEach((mystery, i) => {
      list.push(prayer(`Mystery ${i + 1}: ${mystery}`, `Reflect on ${mystery.toLowerCase()} and the fruit of this mystery. Pray the Our Father, ten Hail Marys and the Glory Be.`));
      list.push(prayer(`Decade ${i + 1} — Our Father`, 'Our Father, who art in heaven, hallowed be Thy name; Thy kingdom come; Thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses, as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.'));
      list.push(prayer(`Decade ${i + 1} — Ten Hail Marys`, 'Hail Mary, full of grace, the Lord is with thee. Blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen. Pray this prayer ten times while meditating on the mystery.'));
      list.push(prayer(`Decade ${i + 1} — Glory Be`, 'Glory be to the Father, and to the Son, and to the Holy Spirit, as it was in the beginning, is now, and ever shall be, world without end. Amen.'));
    });
    list.push(prayer('Hail, Holy Queen', 'Hail, holy Queen, Mother of mercy, our life, our sweetness and our hope. To thee do we cry, poor banished children of Eve. To thee do we send up our sighs, mourning and weeping in this valley of tears. Turn then, most gracious advocate, thine eyes of mercy toward us, and after this our exile show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary. Pray for us, O holy Mother of God, that we may be made worthy of the promises of Christ. Amen.'));
    list.push(prayer('Closing prayer', 'O God, whose only-begotten Son, by His life, death and resurrection, has purchased for us the rewards of eternal life, grant, we beseech Thee, that meditating upon these mysteries of the most holy Rosary of the Blessed Virgin Mary, we may imitate what they contain and obtain what they promise. Through the same Christ our Lord. Amen.'));
    return list;
  }, [day]);
  return <PrayerGuide eyebrow={`HOLY ROSARY · ${dayNames[day].toUpperCase()}`} title="Pray the Holy Rosary" description="Follow the mysteries appointed for today. Move through each prayer at your own pace and take time to meditate." steps={steps} closing="May the Blessed Virgin Mary lead you closer to her Son, Jesus Christ." />;
}
