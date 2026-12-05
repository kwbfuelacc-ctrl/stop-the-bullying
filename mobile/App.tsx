import React, { useEffect, useState } from 'react';
import { Alert, ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { API_BASE_URL } from './src/config';

type Tab = 'Home'|'Profiles'|'Evidence'|'Reports';
type Item = any;
const palette = { ink:'#18252B', muted:'#68777A', cream:'#F7F5F0', white:'#FFFFFF', teal:'#176B63', pale:'#E5F1ED', line:'#E5E2DA', red:'#A64040' };

async function request(path:string, token:string|null, method='GET', body?:any) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method, headers:{'Content-Type':'application/json', ...(token ? {Authorization:`Bearer ${token}`} : {})},
    ...(body ? {body:JSON.stringify(body)} : {})
  });
  const data = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error(data?.error || 'Request failed');
  return data;
}

function Button({title,onPress,secondary=false}:{title:string,onPress:()=>void,secondary?:boolean}) {
  return <TouchableOpacity onPress={onPress} style={[styles.button,secondary && styles.secondaryButton]}><Text style={[styles.buttonText,secondary && styles.secondaryButtonText]}>{title}</Text></TouchableOpacity>;
}
function Field({label,value,onChangeText,placeholder,multiline=false,secureTextEntry=false,autoCapitalize='sentences'}:any) {
  return <View style={{marginBottom:12}}><Text style={styles.label}>{label}</Text><TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#9AA4A3" multiline={multiline} secureTextEntry={secureTextEntry} autoCapitalize={autoCapitalize} style={[styles.input,multiline && {height:100,textAlignVertical:'top'}]}/></View>;
}
function Card({children}:any){return <View style={styles.card}>{children}</View>}

export default function App() {
  const [token,setToken] = useState<string|null>(null);
  const [email,setEmail] = useState(''); const [password,setPassword] = useState('');
  const [authMode,setAuthMode] = useState<'login'|'register'>('register');
  const [tab,setTab] = useState<Tab>('Home');
  const [profiles,setProfiles] = useState<Item[]>([]); const [incidents,setIncidents] = useState<Item[]>([]);
  const [evidence,setEvidence] = useState<Item[]>([]); const [reports,setReports] = useState<Item[]>([]);
  const [loading,setLoading] = useState(false);
  const [profileForm,setProfileForm] = useState({platform:'Facebook',profile_url:'',display_label:'',notes:''});
  const [incidentForm,setIncidentForm] = useState({title:'',description:''});
  const [evidenceForm,setEvidenceForm] = useState({evidence_type:'screenshot',description:'',source_url:''});
  const [reportForm,setReportForm] = useState({platform:'Facebook',draft_text:''});

  useEffect(()=>{ AsyncStorage.getItem('stb_token').then(v=>{if(v)setToken(v)}); },[]);
  useEffect(()=>{ if(token) refresh(); },[token]);
  async function refresh() {
    if(!token) return; setLoading(true);
    try {
      const [p,i,e,r] = await Promise.all([request('/profiles',token),request('/incidents',token),request('/evidence',token),request('/reports',token)]);
      setProfiles(p.items); setIncidents(i.items); setEvidence(e.items); setReports(r.items);
    } catch(err:any) { Alert.alert('Could not sync',err.message); }
    finally { setLoading(false); }
  }
  async function authenticate() {
    setLoading(true);
    try {
      const data = await request(`/auth/${authMode}`,null,'POST',{email,password});
      await AsyncStorage.setItem('stb_token',data.token); setToken(data.token);
    } catch(err:any) { Alert.alert('Account',err.message); }
    finally { setLoading(false); }
  }
  async function logout() { await AsyncStorage.removeItem('stb_token'); setToken(null); setProfiles([]); setIncidents([]); setEvidence([]); setReports([]); }
  async function addProfile() {
    try { await request('/profiles',token,'POST',profileForm); setProfileForm({platform:'Facebook',profile_url:'',display_label:'',notes:''}); refresh(); }
    catch(e:any){Alert.alert('Profile',e.message);}
  }
  async function removeProfile(id:string) {
    try { await request(`/profiles/${id}`,token,'DELETE'); refresh(); } catch(e:any){Alert.alert('Profile',e.message);}
  }
  async function addIncident() {
    try { await request('/incidents',token,'POST',incidentForm); setIncidentForm({title:'',description:''}); refresh(); }
    catch(e:any){Alert.alert('Incident',e.message);}
  }
  async function addEvidence() {
    try { await request('/evidence',token,'POST',{...evidenceForm,evidence_type:'other'}); setEvidenceForm({evidence_type:'screenshot',description:'',source_url:''}); refresh(); }
    catch(e:any){Alert.alert('Evidence',e.message);}
  }
  async function addReport() {
    try { await request('/reports',token,'POST',reportForm); setReportForm({platform:'Facebook',draft_text:''}); refresh(); }
    catch(e:any){Alert.alert('Report',e.message);}
  }

  if(!token) return <SafeAreaView style={styles.safe}><StatusBar style="dark"/><KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={styles.authWrap}>
    <Text style={styles.brand}>STOP THE{'\n'}BULLYING</Text><Text style={styles.tagline}>Your safety. Your evidence. Your voice.</Text>
    <Card><Text style={styles.heading}>{authMode==='register'?'Create your account':'Welcome back'}</Text>
      <Field label="EMAIL" value={email} onChangeText={setEmail} placeholder="you@example.com" autoCapitalize="none"/>
      <Field label="PASSWORD (12+ CHARACTERS)" value={password} onChangeText={setPassword} placeholder="Create a strong password" secureTextEntry/>
      <Button title={loading?'Please wait…':authMode==='register'?'Create account':'Sign in'} onPress={authenticate}/>
      <TouchableOpacity onPress={()=>setAuthMode(authMode==='register'?'login':'register')}><Text style={styles.link}>{authMode==='register'?'Already have an account? Sign in':'New here? Create an account'}</Text></TouchableOpacity>
    </Card><Text style={styles.small}>This app helps organize information. It does not verify accusations or automatically submit reports.</Text>
  </KeyboardAvoidingView></SafeAreaView>;

  return <SafeAreaView style={styles.safe}><StatusBar style="dark"/>
    <View style={styles.header}><View><Text style={styles.headerBrand}>STOP THE BULLYING</Text><Text style={styles.headerSub}>PROTECTION CENTER</Text></View><TouchableOpacity onPress={logout}><Text style={styles.link}>Sign out</Text></TouchableOpacity></View>
    <ScrollView contentContainerStyle={styles.content}>
      {loading && <ActivityIndicator color={palette.teal}/>}
      {tab==='Home' && <>
        <Text style={styles.eyebrow}>YOUR PRIVATE WORKSPACE</Text><Text style={styles.title}>You deserve to feel safe online.</Text>
        <Text style={styles.body}>Keep incidents organized, preserve a record, and prepare reports you control.</Text>
        <View style={styles.stats}>
          {[['PROFILES',profiles.length],['INCIDENTS',incidents.length],['EVIDENCE',evidence.length],['REPORT DRAFTS',reports.length]].map(([label,n])=><View style={styles.stat} key={String(label)}><Text style={styles.statNumber}>{n}</Text><Text style={styles.statLabel}>{label}</Text></View>)}
        </View>
        <Card><Text style={styles.cardTitle}>A safer way to respond</Text><Text style={styles.body}>1. Save a public profile link you want to document.</Text><Text style={styles.body}>2. Record what happened and when.</Text><Text style={styles.body}>3. Keep evidence references together.</Text><Text style={styles.body}>4. Prepare a factual report and submit it directly to the platform.</Text></Card>
        <Card><Text style={styles.cardTitle}>Connected accounts</Text><Text style={styles.body}>No direct social-network connections are enabled in this MVP. Add profile links manually; official integrations can be added after platform approval.</Text></Card>
        <Button title="Refresh workspace" onPress={refresh} secondary/>
      </>}
      {tab==='Profiles' && <>
        <Text style={styles.title}>Profile organizer</Text><Text style={styles.body}>Save profile links for your own documentation. A saved profile is not a verified identity.</Text>
        <Card><Text style={styles.cardTitle}>Add a profile</Text>
          <Text style={styles.label}>PLATFORM (Facebook / Instagram / TikTok / Snapchat / X / Other)</Text><Field label="PLATFORM" value={profileForm.platform} onChangeText={(v:string)=>setProfileForm({...profileForm,platform:v})} placeholder="Facebook"/>
          <Field label="PROFILE URL" value={profileForm.profile_url} onChangeText={(v:string)=>setProfileForm({...profileForm,profile_url:v})} placeholder="https://… " autoCapitalize="none"/>
          <Field label="LABEL" value={profileForm.display_label} onChangeText={(v:string)=>setProfileForm({...profileForm,display_label:v})} placeholder="Profile label"/>
          <Field label="NOTES (OPTIONAL)" value={profileForm.notes} onChangeText={(v:string)=>setProfileForm({...profileForm,notes:v})} placeholder="Context for your own records" multiline/>
          <Button title="Save profile" onPress={addProfile}/>
        </Card>
        {profiles.map(p=><Card key={p.id}><Text style={styles.cardTitle}>{p.display_label}</Text><Text style={styles.body}>{p.platform} · Unverified</Text><Text style={styles.small}>{p.profile_url}</Text><Button title="Remove" secondary onPress={()=>removeProfile(p.id)}/></Card>)}
      </>}
      {tab==='Evidence' && <>
        <Text style={styles.title}>Evidence center</Text><Text style={styles.body}>This MVP records evidence descriptions and source links. It does not upload or securely store image/video files yet.</Text>
        <Card><Text style={styles.cardTitle}>Add an evidence record</Text>
          <Field label="DESCRIPTION" value={evidenceForm.description} onChangeText={(v:string)=>setEvidenceForm({...evidenceForm,description:v})} placeholder="What does this evidence show?" multiline/>
          <Field label="SOURCE URL (OPTIONAL)" value={evidenceForm.source_url} onChangeText={(v:string)=>setEvidenceForm({...evidenceForm,source_url:v})} placeholder="https://…" autoCapitalize="none"/>
          <Button title="Save evidence record" onPress={addEvidence}/>
        </Card>
        {evidence.map(e=><Card key={e.id}><Text style={styles.cardTitle}>{e.evidence_type}</Text><Text style={styles.body}>{e.description}</Text>{e.source_url ? <Text style={styles.small}>{e.source_url}</Text>:null}</Card>)}
      </>}
      {tab==='Reports' && <>
        <Text style={styles.title}>Reporting center</Text><Text style={styles.body}>Create a factual draft. You review it and submit it yourself using the platform's official reporting process.</Text>
        <Card><Text style={styles.cardTitle}>New report draft</Text>
          <Field label="PLATFORM" value={reportForm.platform} onChangeText={(v:string)=>setReportForm({...reportForm,platform:v})} placeholder="Facebook"/>
          <Field label="WHAT HAPPENED?" value={reportForm.draft_text} onChangeText={(v:string)=>setReportForm({...reportForm,draft_text:v})} placeholder="Describe specific behavior, dates, and links. Avoid speculation." multiline/>
          <Button title="Save report draft" onPress={addReport}/>
        </Card>
        {reports.map(r=><Card key={r.id}><Text style={styles.cardTitle}>{r.platform} · {r.status}</Text><Text style={styles.body}>{r.draft_text}</Text></Card>)}
      </>}
    </ScrollView>
    <View style={styles.nav}>{(['Home','Profiles','Evidence','Reports'] as Tab[]).map(t=><TouchableOpacity key={t} onPress={()=>setTab(t)} style={[styles.navItem,tab===t && styles.navActive]}><Text style={[styles.navText,tab===t && styles.navTextActive]}>{t}</Text></TouchableOpacity>)}</View>
  </SafeAreaView>;
}

const styles=StyleSheet.create({
 safe:{flex:1,backgroundColor:palette.cream},authWrap:{flex:1,justifyContent:'center',padding:24},
 brand:{fontSize:38,fontWeight:'900',letterSpacing:1.2,color:palette.ink,lineHeight:42},tagline:{color:palette.teal,fontSize:15,marginTop:10,marginBottom:28},
 header:{paddingHorizontal:20,paddingVertical:14,backgroundColor:palette.cream,flexDirection:'row',justifyContent:'space-between',alignItems:'center',borderBottomWidth:1,borderColor:palette.line},
 headerBrand:{fontWeight:'900',fontSize:16,color:palette.ink,letterSpacing:.7},headerSub:{fontSize:10,letterSpacing:2,color:palette.teal,marginTop:3},
 content:{padding:18,paddingBottom:30},eyebrow:{fontSize:10,letterSpacing:2,color:palette.teal,fontWeight:'800',marginBottom:10},
 title:{fontSize:29,fontWeight:'800',color:palette.ink,lineHeight:34,marginBottom:8},heading:{fontSize:22,fontWeight:'800',color:palette.ink,marginBottom:18},
 body:{fontSize:14,color:palette.muted,lineHeight:21,marginBottom:8},small:{fontSize:11,color:palette.muted,lineHeight:17,marginTop:8},
 card:{backgroundColor:palette.white,borderRadius:18,padding:16,marginTop:14,borderWidth:1,borderColor:palette.line},
 cardTitle:{fontSize:16,fontWeight:'800',color:palette.ink,marginBottom:8},label:{fontSize:10,fontWeight:'800',letterSpacing:1,color:palette.muted,marginBottom:6},
 input:{borderWidth:1,borderColor:palette.line,borderRadius:10,padding:12,color:palette.ink,fontSize:14,backgroundColor:'#FCFCFA'},
 button:{backgroundColor:palette.teal,padding:14,borderRadius:12,alignItems:'center',marginTop:8},buttonText:{color:'#FFFFFF',fontWeight:'800',fontSize:14},
 secondaryButton:{backgroundColor:palette.pale},secondaryButtonText:{color:palette.teal},link:{color:palette.teal,fontWeight:'700',textAlign:'center',marginTop:14},
 stats:{flexDirection:'row',flexWrap:'wrap',gap:10,marginTop:18,marginBottom:6},stat:{width:'47%',backgroundColor:palette.pale,borderRadius:14,padding:15},
 statNumber:{fontSize:27,fontWeight:'900',color:palette.teal},statLabel:{fontSize:9,letterSpacing:1,color:palette.muted,fontWeight:'800',marginTop:4},
 nav:{flexDirection:'row',borderTopWidth:1,borderColor:palette.line,backgroundColor:palette.white,paddingVertical:8,paddingHorizontal:4},
 navItem:{flex:1,paddingVertical:11,alignItems:'center',borderRadius:10},navActive:{backgroundColor:palette.pale},navText:{fontSize:11,color:palette.muted,fontWeight:'700'},navTextActive:{color:palette.teal}
});
