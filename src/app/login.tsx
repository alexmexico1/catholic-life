import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Image, ImageBackground, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { apiRequest, saveToken } from '../lib/catholic-api';
import { setAuthenticated } from '../lib/auth-session';

type Country = { name: string; code: string; dial: string };
const COUNTRIES: Country[] = [
  {name:'Afghanistan',code:'AF',dial:'+93'},{name:'Albania',code:'AL',dial:'+355'},{name:'Algeria',code:'DZ',dial:'+213'},
  {name:'Argentina',code:'AR',dial:'+54'},{name:'Australia',code:'AU',dial:'+61'},{name:'Austria',code:'AT',dial:'+43'},
  {name:'Bangladesh',code:'BD',dial:'+880'},{name:'Belgium',code:'BE',dial:'+32'},{name:'Benin',code:'BJ',dial:'+229'},
  {name:'Botswana',code:'BW',dial:'+267'},{name:'Brazil',code:'BR',dial:'+55'},{name:'Cameroon',code:'CM',dial:'+237'},
  {name:'Canada',code:'CA',dial:'+1'},{name:'Chile',code:'CL',dial:'+56'},{name:'China',code:'CN',dial:'+86'},
  {name:'Colombia',code:'CO',dial:'+57'},{name:'Congo',code:'CG',dial:'+242'},{name:'Côte d’Ivoire',code:'CI',dial:'+225'},
  {name:'Denmark',code:'DK',dial:'+45'},{name:'Egypt',code:'EG',dial:'+20'},{name:'Ethiopia',code:'ET',dial:'+251'},
  {name:'Finland',code:'FI',dial:'+358'},{name:'France',code:'FR',dial:'+33'},{name:'Gambia',code:'GM',dial:'+220'},
  {name:'Germany',code:'DE',dial:'+49'},{name:'Ghana',code:'GH',dial:'+233'},{name:'Greece',code:'GR',dial:'+30'},
  {name:'Hong Kong',code:'HK',dial:'+852'},{name:'India',code:'IN',dial:'+91'},{name:'Indonesia',code:'ID',dial:'+62'},
  {name:'Ireland',code:'IE',dial:'+353'},{name:'Israel',code:'IL',dial:'+972'},{name:'Italy',code:'IT',dial:'+39'},
  {name:'Jamaica',code:'JM',dial:'+1'},{name:'Japan',code:'JP',dial:'+81'},{name:'Kenya',code:'KE',dial:'+254'},
  {name:'Malaysia',code:'MY',dial:'+60'},{name:'Mexico',code:'MX',dial:'+52'},{name:'Morocco',code:'MA',dial:'+212'},
  {name:'Nepal',code:'NP',dial:'+977'},{name:'Netherlands',code:'NL',dial:'+31'},{name:'New Zealand',code:'NZ',dial:'+64'},
  {name:'Nigeria',code:'NG',dial:'+234'},{name:'Norway',code:'NO',dial:'+47'},{name:'Pakistan',code:'PK',dial:'+92'},
  {name:'Philippines',code:'PH',dial:'+63'},{name:'Poland',code:'PL',dial:'+48'},{name:'Portugal',code:'PT',dial:'+351'},
  {name:'Rwanda',code:'RW',dial:'+250'},{name:'Saudi Arabia',code:'SA',dial:'+966'},{name:'Senegal',code:'SN',dial:'+221'},
  {name:'Singapore',code:'SG',dial:'+65'},{name:'Somalia',code:'SO',dial:'+252'},{name:'South Africa',code:'ZA',dial:'+27'},
  {name:'South Korea',code:'KR',dial:'+82'},{name:'Spain',code:'ES',dial:'+34'},{name:'Sri Lanka',code:'LK',dial:'+94'},
  {name:'Sweden',code:'SE',dial:'+46'},{name:'Switzerland',code:'CH',dial:'+41'},{name:'Tanzania',code:'TZ',dial:'+255'},
  {name:'Thailand',code:'TH',dial:'+66'},{name:'Turkey',code:'TR',dial:'+90'},{name:'Uganda',code:'UG',dial:'+256'},
  {name:'Ukraine',code:'UA',dial:'+380'},{name:'United Arab Emirates',code:'AE',dial:'+971'},{name:'United Kingdom',code:'GB',dial:'+44'},
  {name:'United States',code:'US',dial:'+1'},{name:'Vietnam',code:'VN',dial:'+84'},{name:'Zambia',code:'ZM',dial:'+260'},
  {name:'Zimbabwe',code:'ZW',dial:'+263'}
];
const C={burgundy:'#641D32',ink:'#28151D',gold:'#B58A50',muted:'#766A6D',border:'#E9DFDA'};

export default function LoginScreen(){
 const [mode,setMode]=useState<'login'|'register'>('login');
 const [fullName,setFullName]=useState(''); const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [confirm,setConfirm]=useState('');
 const [country,setCountry]=useState<Country>(COUNTRIES.find(c=>c.code==='NG')!); const [phone,setPhone]=useState(''); const [photo,setPhoto]=useState<string|null>(null);
 const [countryOpen,setCountryOpen]=useState(false); const [search,setSearch]=useState(''); const [busy,setBusy]=useState(false); const [message,setMessage]=useState(''); const [showPassword,setShowPassword]=useState(false);
 const filtered=useMemo(()=>COUNTRIES.filter(c=>c.name.toLowerCase().includes(search.toLowerCase())||c.dial.includes(search)),[search]);
 const choosePhoto=async()=>{ const permission=await ImagePicker.requestMediaLibraryPermissionsAsync(); if(!permission.granted){setMessage('Allow photo library access to choose a profile picture.');return;} const result=await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'] as any,allowsEditing:true,aspect:[1,1],quality:0.45,base64:true}); if(!result.canceled&&result.assets[0]){const a=result.assets[0];setPhoto(a.base64?`data:${a.mimeType||'image/jpeg'};base64,${a.base64}`:a.uri);} };
 const complete=async(result:{token:string})=>{await saveToken(result.token);setAuthenticated(true);};
 const submit=async()=>{
  setMessage('');
  if(!email.trim()||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())){setMessage('Enter a valid email address.');return;}
  if(!password||password.length<8){setMessage('Your password must contain at least 8 characters.');return;}
  if(mode==='register'){
   if(!fullName.trim()){setMessage('Enter your full name.');return;}
   if(password!==confirm){setMessage('The passwords do not match.');return;}
   if(!phone.trim()||!/^\d{5,14}$/.test(phone.replace(/[\s()-]/g,''))){setMessage('Enter your mobile number without the country calling code.');return;}
  }
  setBusy(true);
  try{
   const path=mode==='register'?'/api/auth/register':'/api/auth/login';
   const payload=mode==='register'?{full_name:fullName.trim(),email:email.trim().toLowerCase(),password,country:country.name,phone:`${country.dial}${phone.replace(/\D/g,'')}`,profile_photo:photo}:{email:email.trim().toLowerCase(),password};
   const result=await apiRequest<{token:string}>(path,{method:'POST',body:JSON.stringify(payload)},false);
   await complete(result);
  }catch(e:any){setMessage(e?.message||'The request could not be completed.');}
  finally{setBusy(false);}
 };
 const forgot=async()=>{setMessage('Password recovery needs the email delivery service to be configured on the Catholic Life backend. Please contact support until that is enabled.');};
 return <ImageBackground source={require('../../assets/images/pope-login-background.png')} style={s.background} resizeMode="cover" imageStyle={s.backgroundImage}>
  <View pointerEvents="none" style={s.tint}/><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}>
   <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
    <View style={s.brandBlock}><View style={s.mark}><Text style={s.cross}>✝</Text></View><Text style={s.brand}>CATHOLIC LIFE</Text><Text style={s.tagline}>FAITH · PRAYER · COMMUNITY</Text></View>
    <View style={s.panel}>
     <Text style={s.eyebrow}>YOUR PERSONAL FAITH JOURNEY</Text><Text style={s.heading}>{mode==='login'?'Welcome back':'Create your account'}</Text><Text style={s.description}>{mode==='login'?'Sign in with your email address and password to continue your faith journey.':'Join the Catholic Life community. Create your account to save your prayers and progress.'}</Text>
     <View style={s.switcher}><TouchableOpacity onPress={()=>{setMode('login');setMessage('');}} style={[s.switchTab,mode==='login'&&s.switchActive]}><Text style={[s.switchText,mode==='login'&&s.switchTextActive]}>LOG IN</Text></TouchableOpacity><TouchableOpacity onPress={()=>{setMode('register');setMessage('');}} style={[s.switchTab,mode==='register'&&s.switchActive]}><Text style={[s.switchText,mode==='register'&&s.switchTextActive]}>CREATE ACCOUNT</Text></TouchableOpacity></View>
     {mode==='register'&&<>
      <TouchableOpacity style={s.photoButton} onPress={choosePhoto}><View style={s.avatar}>{photo?<Image source={{uri:photo}} style={s.avatarImage}/>:<Text style={s.camera}>＋</Text>}</View><Text style={s.photoLabel}>{photo?'CHANGE PROFILE PHOTO':'ADD PROFILE PHOTO'}</Text><Text style={s.photoHint}>Choose a picture from your device</Text></TouchableOpacity>
      <Text style={s.label}>FULL NAME</Text><TextInput value={fullName} onChangeText={setFullName} placeholder="Your full name" style={s.input} autoCapitalize="words" />
     </>}
     <Text style={s.label}>EMAIL ADDRESS</Text><TextInput value={email} onChangeText={setEmail} placeholder="you@example.com" style={s.input} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
     <Text style={s.label}>PASSWORD</Text><View style={s.passwordRow}><TextInput value={password} onChangeText={setPassword} placeholder="At least 8 characters" style={s.passwordInput} secureTextEntry={!showPassword} autoCapitalize="none" autoComplete={mode==='login'?'current-password':'new-password'}/><TouchableOpacity onPress={()=>setShowPassword(!showPassword)}><Text style={s.show}>{showPassword?'HIDE':'SHOW'}</Text></TouchableOpacity></View>
     {mode==='register'&&<>
      <Text style={s.label}>CONFIRM PASSWORD</Text><TextInput value={confirm} onChangeText={setConfirm} placeholder="Enter password again" style={s.input} secureTextEntry={!showPassword} autoCapitalize="none" />
      <Text style={s.label}>COUNTRY</Text><TouchableOpacity style={s.countryButton} onPress={()=>setCountryOpen(true)}><Text style={s.countryText}>{country.name}</Text><Text style={s.countryText}>{country.dial}  ▾</Text></TouchableOpacity>
      <Text style={s.label}>MOBILE PHONE NUMBER</Text><View style={s.phoneRow}><View style={s.dialCode}><Text style={s.dialText}>{country.dial}</Text></View><TextInput value={phone} onChangeText={setPhone} placeholder="Mobile number" style={s.phoneInput} keyboardType="phone-pad" autoComplete="tel-national"/></View>
     </>}
     {!!message&&<Text accessibilityLiveRegion="polite" style={s.message}>{message}</Text>}
     <TouchableOpacity disabled={busy} onPress={submit} style={[s.primary,busy&&{opacity:0.65}]}>{busy?<ActivityIndicator color="#fff"/>:<Text style={s.primaryText}>{mode==='login'?'LOG IN SECURELY':'CREATE ACCOUNT'}</Text>}</TouchableOpacity>
     {mode==='login'&&<TouchableOpacity onPress={forgot} style={s.forgot}><Text style={s.forgotText}>Forgot password?</Text></TouchableOpacity>}
     <View style={s.security}><Text style={s.gold}>◇</Text><Text style={s.securityText}>Your account details are protected.</Text></View>
    </View><Text style={s.footer}>A place for prayer, reflection and communion.</Text>
   </ScrollView>
  </KeyboardAvoidingView>
  <Modal visible={countryOpen} transparent animationType="slide" onRequestClose={()=>setCountryOpen(false)}><View style={s.modalShade}><View style={s.modalPanel}><Text style={s.modalTitle}>Select your country</Text><TextInput value={search} onChangeText={setSearch} placeholder="Search country or calling code" style={s.input}/><ScrollView keyboardShouldPersistTaps="handled">{filtered.map(item=><TouchableOpacity key={item.code} style={s.countryOption} onPress={()=>{setCountry(item);setCountryOpen(false);setSearch('');}}><Text style={s.countryOptionText}>{item.name}</Text><Text style={s.countryOptionText}>{item.dial}</Text></TouchableOpacity>)}</ScrollView><TouchableOpacity onPress={()=>setCountryOpen(false)} style={s.cancel}><Text style={s.forgotText}>CLOSE</Text></TouchableOpacity></View></View></Modal>
 </ImageBackground>;
}
const s=StyleSheet.create({background:{flex:1,minHeight:'100%',backgroundColor:'#F7F1E9'},backgroundImage:{opacity:0.22},tint:{...StyleSheet.absoluteFill,backgroundColor:'rgba(250,247,242,0.48)'},scroll:{flexGrow:1,alignItems:'center',justifyContent:'center',paddingHorizontal:20,paddingVertical:34},brandBlock:{alignItems:'center',marginBottom:24},mark:{width:48,height:48,borderRadius:24,borderWidth:1,borderColor:'#B58A50',alignItems:'center',justifyContent:'center',marginBottom:10,backgroundColor:'rgba(255,255,255,0.55)'},cross:{fontSize:25,color:'#641D32'},brand:{fontSize:15,fontWeight:'900',letterSpacing:3,color:'#641D32'},tagline:{fontSize:9,fontWeight:'800',letterSpacing:2,color:'#B58A50',marginTop:7},panel:{width:'100%',maxWidth:470,padding:25,borderRadius:24,borderWidth:1,borderColor:'#E9DFDA',backgroundColor:'rgba(255,255,255,0.96)',shadowColor:'#39202A',shadowOpacity:0.12,shadowRadius:25,shadowOffset:{width:0,height:12},elevation:6},eyebrow:{fontSize:9,fontWeight:'900',letterSpacing:1.6,color:'#B58A50'},heading:{fontSize:29,fontWeight:'800',letterSpacing:-0.6,color:'#28151D',marginTop:10},description:{fontSize:13,lineHeight:21,color:'#766A6D',marginTop:8,marginBottom:18},switcher:{flexDirection:'row',backgroundColor:'#F4EFEB',padding:4,borderRadius:12,marginBottom:13},switchTab:{flex:1,paddingVertical:12,borderRadius:9,alignItems:'center'},switchActive:{backgroundColor:'#641D32'},switchText:{fontSize:10,fontWeight:'900',letterSpacing:0.8,color:'#766A6D'},switchTextActive:{color:'#fff'},label:{fontSize:9,fontWeight:'900',letterSpacing:1.1,color:'#28151D',marginTop:14,marginBottom:7},input:{width:'100%',height:51,borderRadius:12,borderWidth:1,borderColor:'#E9DFDA',backgroundColor:'#FFFEFD',paddingHorizontal:14,fontSize:14,color:'#28151D'},passwordRow:{height:51,borderRadius:12,borderWidth:1,borderColor:'#E9DFDA',backgroundColor:'#FFFEFD',paddingHorizontal:14,flexDirection:'row',alignItems:'center'},passwordInput:{flex:1,fontSize:14,color:'#28151D'},show:{fontSize:9,fontWeight:'900',letterSpacing:0.7,color:'#641D32',padding:8},photoButton:{alignItems:'center',paddingVertical:8,marginBottom:4},avatar:{width:88,height:88,borderRadius:44,borderWidth:1,borderColor:'#B58A50',backgroundColor:'#F4EFEB',alignItems:'center',justifyContent:'center',overflow:'hidden'},avatarImage:{width:88,height:88,borderRadius:44},camera:{fontSize:32,color:'#641D32'},photoLabel:{fontSize:9,fontWeight:'900',letterSpacing:1,color:'#641D32',marginTop:8},photoHint:{fontSize:10,color:'#766A6D',marginTop:3},countryButton:{height:51,borderRadius:12,borderWidth:1,borderColor:'#E9DFDA',backgroundColor:'#FFFEFD',paddingHorizontal:14,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},countryText:{fontSize:14,color:'#28151D'},phoneRow:{height:51,flexDirection:'row',gap:8},dialCode:{minWidth:76,paddingHorizontal:12,alignItems:'center',justifyContent:'center',borderRadius:12,borderWidth:1,borderColor:'#E9DFDA',backgroundColor:'#F7F3EF'},dialText:{fontSize:14,fontWeight:'700',color:'#28151D'},phoneInput:{flex:1,borderRadius:12,borderWidth:1,borderColor:'#E9DFDA',backgroundColor:'#FFFEFD',paddingHorizontal:14,fontSize:14,color:'#28151D'},message:{fontSize:12,lineHeight:18,color:'#8B243B',marginTop:12},primary:{height:54,borderRadius:12,backgroundColor:'#641D32',alignItems:'center',justifyContent:'center',marginTop:22},primaryText:{fontSize:11,fontWeight:'900',letterSpacing:1.2,color:'#fff'},forgot:{alignItems:'center',paddingTop:15},forgotText:{fontSize:12,fontWeight:'800',color:'#641D32'},security:{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:7,marginTop:20},gold:{fontSize:17,color:'#B58A50'},securityText:{fontSize:11,color:'#766A6D'},footer:{fontSize:10,color:'#8A7E7A',textAlign:'center',marginTop:15},modalShade:{flex:1,justifyContent:'flex-end',backgroundColor:'rgba(20,10,15,0.45)'},modalPanel:{maxHeight:'82%',backgroundColor:'#fff',borderTopLeftRadius:22,borderTopRightRadius:22,padding:20},modalTitle:{fontSize:20,fontWeight:'800',color:'#28151D',marginBottom:14},countryOption:{paddingVertical:14,borderBottomWidth:1,borderBottomColor:'#F0EAE6',flexDirection:'row',justifyContent:'space-between'},countryOptionText:{fontSize:14,color:'#28151D'},cancel:{alignItems:'center',padding:15}});
