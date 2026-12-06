import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { getLiturgicalDay, getLocalDateString} from '../lib/liturgical-calendar';

const C = { burgundy:'#641D32', cream:'#FAF7F2', gold:'#C49A58', dark:'#28151D', muted:'#8B7C7B', white:'#FFFFFF', soft:'#F1E9DF', border:'#E9DED4' };

const books = [
  'Genesis','Exodus','Leviticus','Numbers','Deuteronomy','Joshua','Judges','Ruth',
  '1 Samuel','2 Samuel','1 Kings','2 Kings','1 Chronicles','2 Chronicles','Ezra','Nehemiah',
  'Tobit','Judith','Esther','1 Maccabees','2 Maccabees','Job','Psalms','Proverbs',
  'Ecclesiastes','Song of Solomon','Wisdom','Sirach','Isaiah','Jeremiah','Lamentations',
  'Baruch','Ezekiel','Daniel','Hosea','Joel','Amos','Obadiah','Jonah','Micah','Nahum',
  'Habakkuk','Zephaniah','Haggai','Zechariah','Malachi','Matthew','Mark','Luke','John',
  'Acts','Romans','1 Corinthians','2 Corinthians','Galatians','Ephesians','Philippians',
  'Colossians','1 Thessalonians','2 Thessalonians','1 Timothy','2 Timothy','Titus',
  'Philemon','Hebrews','James','1 Peter','2 Peter','1 John','2 John','3 John','Jude','Revelation'
];

export default function BibleScreen() {
  const [day,setDay] = useState<any>(null);
  const [book,setBook] = useState('John');
  const [chapter,setChapter] = useState('1');
  const [search,setSearch] = useState('');
  const [showBooks,setShowBooks] = useState(false);
  const [passage,setPassage] = useState<any>(null);
  const [loading,setLoading] = useState(false);
  const [dayLoading,setDayLoading] = useState(true);
  const [error,setError] = useState('');

  useEffect(() => {
    let active = true;
    getLiturgicalDay(getLocalDateString(new Date()))
      .then((result:any) => { if(active) setDay(result); })
      .catch(() => {})
      .finally(() => { if(active) setDayLoading(false); });
    return () => { active = false; };
  }, []);

  async function readChapter() {
    const n = Number(chapter);
    if (!Number.isInteger(n) || n < 1) {
      setError('Enter a valid chapter number.');
      return;
    }
    setLoading(true);
    setError('');
    setPassage(null);
    try {
      const url = `https://bible-api.com/${encodeURIComponent(`${book} ${n}`)}?translation=dra`;
      const response = await fetch(url);
      const result = await response.json();
      if (!response.ok || result.error) throw new Error(result.error || 'Passage unavailable.');
      setPassage(result);
    } catch (e:any) {
      setError(e.message || 'Unable to load Scripture. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function openDailyReadings() {
    const url = day?.readingsUrl || 'https://bible.usccb.org/readings';
    try { await Linking.openURL(url); }
    catch { setError('Unable to open the daily readings page.'); }
  }

  const readings = day?.readings || [];
  const filteredBooks = books.filter(b => b.toLowerCase().includes(search.toLowerCase()));

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.container} showsVerticalScrollIndicator={false}>
      <View style={s.top}>
        <Text style={s.brand}>CATHOLIC LIFE</Text>
        <Text style={s.cross}>✝</Text>
      </View>

      <Text style={s.eyebrow}>THE WORD OF GOD</Text>
      <Text style={s.title}>Holy Bible</Text>
      <Text style={s.intro}>Read Scripture, follow the daily Mass readings and spend time with the Word of God.</Text>

      <View style={s.daily}>
        <Text style={s.goldLabel}>TODAY IN THE LITURGICAL CALENDAR</Text>
        {dayLoading ? <ActivityIndicator color={C.gold}/> : <>
          <Text style={s.date}>{day?.longDate || new Date().toDateString()}</Text>
          <Text style={s.dayName}>{day?.name || 'Daily Mass readings'}</Text>
          <Text style={s.season}>{day?.seasonLabel || day?.season || 'Catholic liturgical year'}</Text>
        </>}
        <View style={s.rule}/>
        <Text style={s.goldLabel}>MASS READING REFERENCES</Text>
        {readings.length ? readings.map((r:any,i:number) => (
          <View key={i} style={s.reading}>
            {!!r.label && <Text style={s.readingLabel}>{r.label}</Text>}
            {(r.references || []).map((ref:string,j:number) => <Text key={j} style={s.reference}>{ref}</Text>)}
            {!!r.note && <Text style={s.season}>{r.note}</Text>}
          </View>
        )) : <Text style={s.season}>Reading references are not available right now.</Text>}
        <Pressable onPress={openDailyReadings} style={s.goldButton}>
          <Text style={s.goldButtonText}>OPEN FULL DAILY READINGS ↗</Text>
        </Pressable>
        <Text style={s.sourceNote}>Daily lectionary references from LiturCal. Full readings open on the USCCB website.</Text>
      </View>

      <View style={s.sectionHead}>
        <View>
          <Text style={s.sectionTitle}>Explore the Bible</Text>
          <Text style={s.muted}>Catholic canon · 73 books</Text>
        </View>
        <Text style={s.star}>✦</Text>
      </View>

      <View style={s.reader}>
        <Text style={s.label}>SELECT A BOOK</Text>
        <Pressable style={s.selector} onPress={() => setShowBooks(!showBooks)}>
          <Text style={s.selected}>{book}</Text>
          <Text style={s.cross}>{showBooks ? '⌃' : '⌄'}</Text>
        </Pressable>

        {showBooks && <View style={s.picker}>
          <TextInput value={search} onChangeText={setSearch} placeholder="Search all 73 books" placeholderTextColor={C.muted} style={s.search}/>
          <ScrollView nestedScrollEnabled style={{maxHeight:250}}>
            {filteredBooks.map(name => (
              <Pressable key={name} onPress={() => {setBook(name);setShowBooks(false);setSearch('');setPassage(null);}} style={s.bookOption}>
                <Text style={{color:name===book?C.burgundy:C.dark,fontWeight:name===book?'900':'500'}}>{name}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>}

        <Text style={[s.label,{marginTop:18}]}>CHAPTER</Text>
        <View style={s.chapterRow}>
          <TextInput value={chapter} onChangeText={setChapter} keyboardType="number-pad" style={s.chapterInput} placeholder="Chapter"/>
          <Pressable style={s.readButton} onPress={readChapter}>
            <Text style={s.readButtonText}>READ CHAPTER</Text>
          </Pressable>
        </View>
        <Text style={s.muted}>Douay-Rheims 1899 American Edition · Public-domain Catholic translation</Text>
      </View>

      {loading && <View style={s.loading}><ActivityIndicator color={C.burgundy}/><Text style={s.muted}>Loading Scripture…</Text></View>}
      {!!error && <Text style={s.error}>{error}</Text>}

      {passage && <View style={s.passage}>
        <Text style={s.goldLabel}>HOLY SCRIPTURE</Text>
        <Text style={s.passageTitle}>{passage.reference || `${book} ${chapter}`}</Text>
        {(passage.verses || []).map((v:any) => (
          <Text key={v.verse} style={s.verse}><Text style={s.verseNumber}>{v.verse} </Text>{v.text.trim()}</Text>
        ))}
        <Text style={s.muted}>{passage.translation_name || 'Douay-Rheims 1899 American Edition'} · Public domain</Text>
      </View>}

      <View style={s.info}>
        <Text style={s.infoTitle}>About this Bible</Text>
        <Text style={s.infoText}>Catholic Life begins with the Douay-Rheims Catholic Bible, including the deuterocanonical books. Other modern Catholic translations and audio editions will only be added when the necessary permissions are secured.</Text>
      </View>

      <View style={s.footer}>
        <Text style={s.cross}>✝</Text>
        <Text style={s.brand}>CATHOLIC LIFE</Text>
        <Text style={s.footerSub}>FAITH · PRAYER · COMMUNITY</Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen:{flex:1,backgroundColor:C.cream},
  container:{paddingHorizontal:22,paddingTop:22,paddingBottom:125,width:'100%',maxWidth:850,alignSelf:'center'},
  top:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:30},
  brand:{color:C.burgundy,fontSize:11,fontWeight:'900',letterSpacing:2.5},
  cross:{color:C.gold,fontSize:23},
  eyebrow:{color:C.gold,fontSize:10,fontWeight:'900',letterSpacing:2,marginBottom:8},
  title:{color:C.burgundy,fontSize:35,fontWeight:'900',marginBottom:9},
  intro:{color:'#75676A',fontSize:14,lineHeight:23,marginBottom:23},
  daily:{backgroundColor:C.burgundy,borderRadius:21,padding:21,marginBottom:30},
  goldLabel:{color:C.gold,fontSize:9,fontWeight:'900',letterSpacing:1.4,marginBottom:11},
  date:{color:'#F3DDBB',fontSize:11,marginBottom:8},
  dayName:{color:C.white,fontSize:21,fontWeight:'900',lineHeight:28},
  season:{color:'#E5C9C5',fontSize:11,lineHeight:18,marginTop:6},
  rule:{height:1,backgroundColor:'rgba(196,154,88,0.5)',marginVertical:18},
  reading:{borderLeftWidth:2,borderLeftColor:C.gold,paddingLeft:11,marginBottom:12},
  readingLabel:{color:'#E5C9C5',fontSize:10,fontWeight:'800',marginBottom:4},
  reference:{color:C.white,fontSize:13,lineHeight:21,fontWeight:'700'},
  goldButton:{alignSelf:'flex-start',backgroundColor:C.gold,borderRadius:9,paddingHorizontal:14,paddingVertical:11,marginTop:8},
  goldButtonText:{color:C.dark,fontSize:9,fontWeight:'900'},
  sourceNote:{color:'#E5C9C5',fontSize:9,lineHeight:15,marginTop:11},
  sectionHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:14},
  sectionTitle:{color:C.dark,fontSize:20,fontWeight:'900'},
  muted:{color:C.muted,fontSize:10,lineHeight:16,marginTop:5},
  star:{color:C.gold,fontSize:24},
  reader:{backgroundColor:C.white,borderRadius:18,borderWidth:1,borderColor:C.border,padding:18,marginBottom:15},
  label:{color:C.gold,fontSize:9,fontWeight:'900',letterSpacing:1.3,marginBottom:8},
  selector:{borderWidth:1,borderColor:C.border,borderRadius:10,padding:13,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
  selected:{color:C.dark,fontSize:14,fontWeight:'800'},
  picker:{borderWidth:1,borderColor:C.border,borderRadius:10,padding:10,marginTop:8},
  search:{backgroundColor:C.cream,borderRadius:8,padding:11,color:C.dark,marginBottom:8},
  bookOption:{paddingVertical:10,borderBottomWidth:1,borderBottomColor:C.border},
  chapterRow:{flexDirection:'row',gap:9,marginBottom:8},
  chapterInput:{flex:1,borderWidth:1,borderColor:C.border,borderRadius:10,paddingHorizontal:13,paddingVertical:12,color:C.dark},
  readButton:{backgroundColor:C.burgundy,borderRadius:10,paddingHorizontal:17,justifyContent:'center'},
  readButtonText:{color:C.white,fontSize:9,fontWeight:'900'},
  loading:{flexDirection:'row',justifyContent:'center',alignItems:'center',gap:10,padding:18},
  error:{color:'#A02D36',backgroundColor:'#F9E8E7',padding:12,borderRadius:9,fontSize:12,marginBottom:12},
  passage:{backgroundColor:C.white,borderRadius:18,borderWidth:1,borderColor:C.border,padding:20,marginBottom:17},
  passageTitle:{color:C.burgundy,fontSize:24,fontWeight:'900',marginTop:5,marginBottom:15},
  verse:{color:'#40363A',fontSize:14,lineHeight:25,marginBottom:9},
  verseNumber:{color:C.gold,fontSize:11,fontWeight:'900'},
  info:{backgroundColor:C.soft,borderRadius:16,padding:17,marginTop:8,marginBottom:25},
  infoTitle:{color:C.burgundy,fontSize:13,fontWeight:'800',marginBottom:6},
  infoText:{color:'#65585B',fontSize:11,lineHeight:18},
  footer:{alignItems:'center',paddingTop:10},
  footerSub:{color:C.muted,fontSize:8,letterSpacing:1.5,marginTop:5},
});
