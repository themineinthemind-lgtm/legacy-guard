import { useEffect, useState } from 'react'
import { supabase } from './supabase.js'

const BANDS = ['Under R75','R75 to R100','R101 to R150','R151 to R250','Over R250','Not sure yet']
const SPLITS = { b:[350,125,125,150], a:[310,145,145,150] }
const TIERS = { 750:'Standard R750', 1050:'Premium R1,050' }
const R = n => 'R' + n.toLocaleString('en-ZA',{maximumFractionDigits:2})
const TABS = ['Home','Waitlist','Calculator','Ledger','Members','Reports','Banking','Settings','Privacy']
const ADMIN_ONLY = ['Members','Reports','Banking']
const SIGNED_ONLY = ['Settings']
function useAdmin(session){
  const [st,setSt]=useState({admin:false,aal2:false})
  useEffect(()=>{setSt({admin:false,aal2:false});if(!session||!supabase)return
    Promise.all([supabase.from('lg_admins').select('user_id').eq('user_id',session.user.id).maybeSingle(),supabase.auth.mfa.getAuthenticatorAssuranceLevel()])
      .then(([a,l])=>setSt({admin:!!a.data,aal2:l.data?.currentLevel==='aal2'}))},[session])
  return st
}

export default function App(){
  const [tab,setTab] = useState(()=>location.pathname.replace(/\/$/,'')==='/privacy'?'Privacy':'Home')
  const [theme,setTheme] = useState(()=>{try{return localStorage.getItem('lg-theme')||'system'}catch(e){return 'system'}})
  useEffect(()=>{const r=document.documentElement;if(theme==='system')r.removeAttribute('data-theme');else r.setAttribute('data-theme',theme);try{localStorage.setItem('lg-theme',theme)}catch(e){}},[theme])
  const nextTheme={system:'light',light:'dark',dark:'system'}
  const goto=t=>{setTab(t);try{history.replaceState(null,'',t==='Privacy'?'/privacy':'/')}catch(e){}scrollTo(0,0)}
  const [session,setSession] = useState(null)
  const {admin,aal2} = useAdmin(session)
  useEffect(()=>{
    if(!supabase) return
    supabase.auth.getSession().then(({data})=>setSession(data.session))
    const {data:sub} = supabase.auth.onAuthStateChange((_e,s)=>setSession(s))
    return ()=>sub.subscription.unsubscribe()
  },[])
  return <div className="w">
    <header className="hd"><button className="tg" onClick={()=>setTheme(nextTheme[theme])} aria-label="Change appearance">{theme==='system'?'Auto':theme==='light'?'Light':'Dark'}</button><img src="/logo.png" alt="Mine in the Mind logo: a brain with an oil-pump derrick" width="120" height="80"/><div><div className="brand">MITM · Mine in the Mind</div><h1>Legacy Guard 0.01</h1><div className="tag">Where the path starts to be clear.</div></div></header>
    <nav>{TABS.filter(t=>(!ADMIN_ONLY.includes(t)||admin)&&(!SIGNED_ONLY.includes(t)||session)).map(t=><button key={t} className={t===tab?'on':''} onClick={()=>goto(t)}>{t}</button>)}</nav>
    {tab==='Home'&&<Home go={goto}/>}
    {tab==='Waitlist'&&<Waitlist session={session} go={goto}/>}
    {tab==='Calculator'&&<Calc/>}
    {tab==='Ledger'&&(admin&&!aal2?<MfaGate/>:<Ledger session={session} isAdmin={admin&&aal2}/>)}
    {tab==='Members'&&admin&&(aal2?<Members/>:<MfaGate/>)}
    {tab==='Reports'&&admin&&(aal2?<Reports/>:<MfaGate/>)}
    {tab==='Banking'&&admin&&(aal2?<Banking session={session}/>:<MfaGate/>)}
    {tab==='Settings'&&session&&<Settings session={session} go={goto}/>}
    {tab==='Privacy'&&<Privacy session={session}/>}
    <footer className="mut" style={{marginTop:24}}>Legacy Guard is a community-governed continuity platform. Not insurance. No promised returns. Currently in testing, no money is taken. <a href="/privacy" onClick={e=>{e.preventDefault();goto('Privacy')}}>Privacy policy</a></footer>
  </div>
}

function Home({go}){return <>
  <div className="band"><b>Phase 1 is simulation only.</b> No live banking, crypto, insurance or payout connections. Phase 2 is decided on evidence after the 90-day path, and only if the gate below is passed.</div>
  <div className="card"><h2>A family continuity group, run by its members</h2>
    <p>A small group of 5 to 10 family members sets money aside in a fixed, visible way. Each month is split into envelopes: funeral cover, a Bitcoin leg, a gold leg and operations. Everyone sees the same numbers.</p>
    <p><b>Not insurance. No promised returns.</b></p></div>
  <div className="card"><h2>How a month works</h2>
    <div className="step"><span className="num">1</span><div><b>Collect.</b> Standard tier R750 a month, Premium R1,050.</div></div>
    <div className="step"><span className="num">2</span><div><b>Allocate.</b> R350 funeral, R125 Bitcoin, R125 gold, R150 operations.</div></div>
    <div className="step"><span className="num">3</span><div><b>Distribute.</b> After a 12-month payout lock and a 14-day reinvestment window.</div></div></div>
  <div className="card"><h2>The 90-day path</h2>
    <div className="step"><span className="num">1</span><div><b>Days 1 to 30, Validate.</b> Obsession Audit, five-question waitlist, 20 household interviews, log every objection.</div></div>
    <div className="step"><span className="num">2</span><div><b>Days 31 to 60, Build.</b> Fix admin and KYC flows, turn top objections into features, confirm partner terms in writing, draft the POPIA register.</div></div>
    <div className="step"><span className="num">3</span><div><b>Days 61 to 90, Prove.</b> Simulate 6 members through one full cycle, produce the reconciliation report, hold the first Guardian Council review, then go or no-go.</div></div></div>
  <div className="card"><h2>Guardian Council</h2><p>Five seats. Structural changes need 4 of 5. Operational changes need 3 of 5. Every approved change waits 48 hours before it takes effect, and circuit breakers can pause the system.</p>
    <p className="mut">Member money would sit in the FNB General Trust Account, legally separate from MITM operating funds. TARE: every rand belongs to an envelope and is reconciled.</p></div>
  <div className="card"><h2>Gate to Phase 2</h2><ul>
    <li>5+ active members recorded for 3 months</li><li>Partner (Rixaka) written confirmation</li><li>FAIS and FSCA position confirmed before any live insurance facilitation</li><li>Legal opinion</li><li>FNB accounts reconciled</li><li>No open security findings</li></ul>
    <div className="row"><button className="p" onClick={()=>go('Waitlist')}>Join the waitlist</button><button className="s" onClick={()=>go('Calculator')}>Try the calculator</button></div></div>
</>}

function SignIn({go}){
  const [email,setEmail]=useState(''); const [msg,setMsg]=useState('')
  if(!supabase) return <div className="band">Sign-in is not configured yet. Join by WhatsApp: +27 65 608 6652.</div>
  const google=async()=>{const {error}=await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin}});if(error)setMsg(error.message)}
  const magic=async e=>{e.preventDefault();const {error}=await supabase.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin}});setMsg(error?error.message:'Check your email for a sign-in link.')}
  return <div className="card"><h2>Sign in to continue</h2>
    <button className="g" onClick={google}>Continue with Google</button>
    <div className="or">or</div>
    <form onSubmit={magic}><input type="email" required placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)}/>
      <div className="row"><button className="p" type="submit">Email me a sign-in link</button></div></form>
    <div className="mut" role="status" style={{marginTop:8}}>{msg}</div>
    <p className="mut">By signing in or signing up you agree to our <a href="/privacy" onClick={e=>{e.preventDefault();go&&go('Privacy')}}>privacy policy</a>. Not insurance. No promised returns.</p></div>
}

function SignedBar({session}){return <div className="mut" style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'center'}}>
  <span>Signed in as {session.user.email}</span><button className="s" onClick={()=>supabase.auth.signOut()}>Sign out</button></div>}

function Waitlist({session,go}){
  const [f,setF]=useState({group_size:'',worry:'',current_cover:'',band:'',organiser:'',consent:false}); const [m,setM]=useState({t:'',c:''})
  const up=(k,v)=>setF(x=>({...x,[k]:v}))
  useEffect(()=>{if(!session)return;supabase.from('lg_waitlist').select('*').eq('user_id',session.user.id).maybeSingle().then(({data})=>{if(data){setF({group_size:data.group_size||'',worry:data.worry||'',current_cover:data.current_cover||'',band:data.band||'',organiser:data.organiser||'',consent:data.consent});setM({t:'You already joined. Saving again updates your answers.',c:'mut'})}})},[session])
  if(!session) return <SignIn go={go}/>
  const submit=async e=>{e.preventDefault()
    if(!f.group_size||!f.band||!f.organiser.trim()) return setM({t:'Please answer questions 1, 4 and 5.',c:'err'})
    if(!f.consent) return setM({t:'Please tick the consent box.',c:'err'})
    const {error}=await supabase.from('lg_waitlist').upsert({user_id:session.user.id,...f,group_size:+f.group_size})
    setM(error?{t:'Could not save. Use WhatsApp +27 65 608 6652 instead.',c:'err'}:{t:"Thank you. You're on the waitlist for MITM-0001. No money has been taken.",c:'ok'})}
  return <div className="card"><SignedBar session={session}/><h2 style={{marginTop:12}}>Join the waitlist</h2><p className="mut">Five questions and a consent box. This takes no money.</p>
    <form onSubmit={submit}>
      <label>1. How big is your family group?</label>
      <select value={f.group_size} onChange={e=>up('group_size',e.target.value)}><option value="">Choose</option>{[5,6,7,8,9,10].map(n=><option key={n}>{n}</option>)}</select>
      <label>2. What worries you most if a family member dies?</label><textarea maxLength={500} value={f.worry} onChange={e=>up('worry',e.target.value)}/>
      <label>3. What do you use today?</label><input type="text" maxLength={200} value={f.current_cover} onChange={e=>up('current_cover',e.target.value)} placeholder="Funeral policy, burial society, nothing yet"/>
      <label>4. Per member, per month (a planning guide only, not a commitment, no money taken)</label>
      {BANDS.map(b=><label key={b} className="opt"><input type="radio" name="band" required checked={f.band===b} onChange={()=>up('band',b)}/><span>{b}</span></label>)}
      <label>5. Who is your organiser, and how can we reach them?</label><input type="text" maxLength={200} value={f.organiser} onChange={e=>up('organiser',e.target.value)}/>
      <label className="opt"><input type="checkbox" checked={f.consent} onChange={e=>up('consent',e.target.checked)}/><span>I agree that my answers are stored to plan the pilot, under POPIA. I can delete them any time on the Privacy tab.</span></label>
      <div className="row"><button className="p" type="submit">Submit</button></div><p className={m.c} role="status">{m.t}</p></form></div>
}

function Calc(){
  const [c,setC]=useState(75),[n,setN]=useState(10),[mo,setMo]=useState(42),[sp,setSp]=useState('b'),s=SPLITS[sp]
  const legs=['Funeral','Bitcoin DCA','Gold DCA','Operating']
  return <><div className="card"><h2>Asset calculator</h2>
    <div className="band">Illustration at cost only. This is what goes in, not what it becomes. Real value depends on the prices paid for Bitcoin and gold. No returns are promised or implied.</div>
    <label>Monthly contribution per member (R)</label><input type="number" min="1" max="1000" value={c} onChange={e=>setC(Math.max(0,+e.target.value||0))}/>
    <label>Members in the group</label><input type="number" min="1" max="10" value={n} onChange={e=>setN(Math.min(10,Math.max(1,+e.target.value||1)))}/>
    <label>Months</label><select value={mo} onChange={e=>setMo(+e.target.value)}><option value="42">42 (DCA cycle)</option><option value="43">43 (first payout month)</option></select>
    <label>Split of each R750 unit</label><select value={sp} onChange={e=>setSp(e.target.value)}><option value="b">R350 funeral / R125 Bitcoin / R125 gold / R150 operating (Master Prompt 00.01)</option><option value="a">R310 funeral / R145 Bitcoin / R145 gold / R150 operating (alternative)</option></select>
    <p className="mut">Standard tier is R750 a month per unit. Premium tier is R1,050 a month. The funeral leg depends on the partner package and written confirmation (TO VERIFY).</p></div>
  <div className="card"><div className="mut">Per member, Bitcoin plus gold, at cost</div><div className="big">{R(c*(s[1]+s[2])/750*mo)}</div>
    <div className="sc"><table><thead><tr><th>Leg</th><th className="n">Per member</th><th className="n">Whole group</th></tr></thead><tbody>
      {legs.map((l,i)=>{const pm=c*s[i]/750*mo;return <tr key={l}><td>{l}</td><td className="n">{R(pm)}</td><td className="n">{R(pm*n)}</td></tr>})}
      <tr><td><b>Total paid in</b></td><td className="n"><b>{R(c*mo)}</b></td><td className="n"><b>{R(c*mo*n)}</b></td></tr></tbody></table></div>
    <p className="mut">Each member's contribution is split by the same percentages. Bitcoin and gold are shared in proportion to contribution.</p></div></>
}

function Ledger({session,isAdmin}){
  const [rows,setRows]=useState([]),[codes,setCodes]=useState([]),[admin,setAdmin]=useState(false),[f,setF]=useState({member:'',month:'',amount:''}),[m,setM]=useState('')
  const load=()=>supabase.from('lg_ledger').select('*').order('month',{ascending:false}).limit(200).then(({data})=>setRows(data||[]))
  useEffect(()=>{setAdmin(!!isAdmin);if(!session||!isAdmin)return;load();supabase.from('lg_members').select('code,full_name').eq('status','active').order('code').then(({data:d})=>setCodes(d||[]))},[session,isAdmin])
  if(!session) return <SignIn/>
  const add=async e=>{e.preventDefault()
    if(!f.member.trim()||!/^\d{4}-\d{2}$/.test(f.month)||f.amount==='') return setM('Enter member, month as YYYY-MM, and an amount.')
    const {error}=await supabase.from('lg_ledger').insert({member:f.member.trim(),month:f.month,amount:+f.amount})
    if(error) return setM('Could not record the entry.'); setF({member:'',month:'',amount:''});setM('');load()}
  const del=async id=>{await supabase.from('lg_ledger').delete().eq('id',id);load()}
  const tot=rows.reduce((a,r)=>a+Number(r.amount),0)
  return <div className="card"><SignedBar session={session}/><h2 style={{marginTop:12}}>Phase 1 ledger</h2>
    <p className="mut">Simulation record only. Entries note a contribution agreed or paid outside this app, against a member code. The app never holds or moves money.</p>
    {!admin?<div className="band">Only group admins can view or add ledger entries.</div>:<>
    <form onSubmit={add}><label>Member code</label><select value={f.member} onChange={e=>setF({...f,member:e.target.value})}><option value="">{codes.length?'Choose a member':'Add members first (Members tab)'}</option>{codes.map(c=><option key={c.code} value={c.code}>{c.code} · {c.full_name}</option>)}</select>
      <label>Month</label><input type="text" maxLength={7} placeholder="2026-12" value={f.month} onChange={e=>setF({...f,month:e.target.value})}/>
      <label>Amount (R)</label><input type="number" min="0" max="1000" value={f.amount} onChange={e=>setF({...f,amount:e.target.value})}/>
      <div className="row"><button className="p" type="submit">Record entry</button></div><p className="err">{m}</p></form>
    <div className="sc"><table><thead><tr><th>Month</th><th>Member</th><th className="n">R</th><th/></tr></thead><tbody>
      {rows.map(r=><tr key={r.id}><td>{r.month}</td><td>{r.member}</td><td className="n">{R(Number(r.amount))}</td><td><button className="s" onClick={()=>del(r.id)}>Remove</button></td></tr>)}</tbody></table></div>
    <p className="mut">{rows.length?`${rows.length} entries, ${R(tot)} noted. Record only, no money held.`:'No entries yet.'}</p></>}</div>
}

function Privacy({session}){
  return <><div className="card"><h2>Privacy policy</h2>
    <div className="band"><b>Legacy Guard is not insurance and promises no returns. It is currently in testing and no money is taken.</b></div>
    <p className="mut">Last updated 26 December 2026. Mine in the Mind (Pty) Ltd, Tiyani, Limpopo, South Africa.</p>
    <h3>What we collect</h3><p>Your sign-in email (and name, if Google provides it). If you join the waitlist: group size, what worries you about a family death, what cover you use today, your contribution band, and your organiser's name and contact. Admins also record a member's name and a ledger code for the pilot group.</p>
    <h3>Why</h3><p>To plan and test the MITM-0001 pilot, keep a transparent record, and contact you about it. We do not use your data for anything else.</p>
    <h3>Consent</h3><p>The waitlist only saves your answers after you tick the consent box. You can withdraw consent at any time by deleting your data.</p>
    <h3>Your rights under POPIA</h3><p>You may ask to see your data, correct it, delete it, object to its use, or complain to the Information Regulator (South Africa) at inforeg.org.za.</p>
    <h3>Retention</h3><p>Waitlist answers are kept until you delete them. Audit records are kept for 7 years. After you delete your account they are kept in anonymised form, linked only to an anonymous ID, with no personal data.</p>
    <h3>Who can see your data</h3><p>You can see your own answers. Group admins can see waitlist answers and ledger records as the pilot requires. Guardian Council members see data only as their role requires. We do not sell your data.</p>
    <h3>Information Officer</h3><p>Name: [to be confirmed]. Registration number: [to be confirmed].</p>
    <h3>Contact</h3><p>themineinthemind@gmail.com, WhatsApp +27 65 608 6652.</p></div>
  <div className="card"><h2>Security, honestly</h2><p className="mut">Sign-in is by Google or email link, and data is protected by row-level security. Admin tools need an authenticator-app code (MFA). Member, ledger, waitlist, admin and banking-change actions are recorded in an append-only SHA-256 hash chain. Banking changes need a second admin and an out-of-band check, although no live banking exists yet. Penetration testing and an incident response plan are still to do before any live money.</p>
    {session&&<p className="mut">Manage or delete your data in Settings.</p>}</div></>
}

function Settings({session,go}){
  const [email,setEmail]=useState(''),[word,setWord]=useState(''),[busy,setBusy]=useState(false),[m,setM]=useState({t:'',c:'mut'}),[open,setOpen]=useState(false)
  const ready=email.trim().toLowerCase()===(session.user.email||'').toLowerCase()&&word==='DELETE'&&!busy
  const del=async()=>{setBusy(true);setM({t:'',c:'mut'})
    try{const {data,error}=await supabase.functions.invoke('lg-delete-account',{body:{confirm:word,email}})
      if(error||!data?.ok){const code=data?.error;setM({t:code==='email_mismatch'?'That email does not match your account.':code==='confirm_word'?'Type the word DELETE.':'Nothing was deleted. Please try again, or email themineinthemind@gmail.com.',c:'err'});setBusy(false);return}
      await supabase.auth.signOut();setM({t:'Your account and personal data have been deleted. No confirmation email was sent (email is not set up yet).',c:'ok'})
    }catch(e){setM({t:'Network problem. Nothing was deleted. Please try again.',c:'err'});setBusy(false)}}
  return <><div className="card"><h2>Settings</h2><p>Signed in as <b>{session.user.email}</b></p>
    <div className="row"><button className="s" onClick={()=>supabase.auth.signOut()}>Sign out</button><button className="s" onClick={()=>go('Privacy')}>Privacy policy</button></div></div>
  <div className="card"><h2>Delete my account</h2>
    <p className="mut">This permanently removes your sign-in account and your waitlist answers. It cannot be undone. A record that an account was deleted is kept, with no personal data, in an anonymised audit log.</p>
    <p className="mut">Ledger codes are kept by group admins and are not linked to your sign-in account. Ask an admin to remove a member record if needed.</p>
    {!open?<div className="row"><button className="d" onClick={()=>setOpen(true)}>Delete my account</button></div>:<>
      <label>1. Type your account email to confirm it is you</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder={session.user.email}/>
      <label>2. Type the word DELETE</label><input type="text" value={word} onChange={e=>setWord(e.target.value)}/>
      <div className="row"><button className="d" disabled={!ready} onClick={del}>{busy?'Deleting...':'Permanently delete my account'}</button><button className="s" onClick={()=>{setOpen(false);setEmail('');setWord('')}}>Cancel</button></div></>}
    <p className={m.c} role="status">{m.t}</p>
    <p className="mut">Password and one-time-code steps do not apply here because this app signs you in by Google or email link.</p></div></>
}

function csv(name,rows){if(!rows.length)return;const k=Object.keys(rows[0]);const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  const t=[k.join(','),...rows.map(r=>k.map(x=>q(r[x])).join(','))].join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download=name;a.click()}

function Reports(){
  const [mem,setMem]=useState([]),[led,setLed]=useState([]),[wl,setWl]=useState([]),[err,setErr]=useState(''),[chain,setChain]=useState([]),[ver,setVer]=useState(null)
  useEffect(()=>{Promise.all([supabase.from('lg_members').select('*').order('code'),supabase.from('lg_ledger').select('*').order('month'),supabase.from('lg_waitlist').select('group_size,band,created_at'),supabase.from('lg_audit_log').select('id,created_at,action,hash').order('id',{ascending:false}).limit(8)]).then(([a,b,c,d])=>{setChain(d.data||[]);if(a.error||b.error||c.error)setErr('Some data could not be loaded.');setMem(a.data||[]);setLed(b.data||[]);setWl(c.data||[])})},[])
  const verify=async()=>{setVer({t:'Checking...',c:'mut'});const {data,error}=await supabase.rpc('lg_verify_chain');const r=data&&data[0];setVer(error||!r?{t:'Could not verify.',c:'err'}:r.ok?{t:`Chain intact. ${r.checked} entries checked.`,c:'ok'}:{t:`Chain BROKEN at entry ${r.first_bad}.`,c:'err'})}
  const total=led.reduce((x,r)=>x+Number(r.amount),0)
  const byMember=mem.map(m=>{const e=led.filter(l=>l.member===m.code);return{code:m.code,name:m.full_name,status:m.status,entries:e.length,total:e.reduce((x,r)=>x+Number(r.amount),0)}})
  const months=[...new Set(led.map(l=>l.month))].sort().map(mo=>{const e=led.filter(l=>l.month===mo);return{month:mo,entries:e.length,total:e.reduce((x,r)=>x+Number(r.amount),0)}})
  const bands=BANDS.map(b=>({band:b,count:wl.filter(w=>w.band===b).length}));const maxB=Math.max(1,...bands.map(b=>b.count)),maxM=Math.max(1,...months.map(x=>x.total))
  const s=SPLITS.b;const env=['Funeral','Bitcoin DCA','Gold DCA','Operating'].map((n,i)=>({n,v:total*s[i]/750}))
  return <><div className="card"><h2>Reports (admin only)</h2><div className="band">Simulation records only. Totals are what was noted in the ledger, not a bank balance. Envelope figures are at cost on the R350/125/125/150 split, an illustration, not returns.</div><p className="err">{err}</p>
    <div className="kpi"><div>Active members<b>{mem.filter(m=>m.status==='active').length}</b></div><div>Ledger entries<b>{led.length}</b></div><div>Total noted<b>{R(total)}</b></div><div>Waitlist answers<b>{wl.length}</b></div></div></div>
  <div className="card"><h2>Per member</h2><div className="sc"><table><thead><tr><th>Code</th><th>Name</th><th>Status</th><th className="n">Entries</th><th className="n">Total</th></tr></thead><tbody>{byMember.map(r=><tr key={r.code}><td>{r.code}</td><td>{r.name}</td><td>{r.status}</td><td className="n">{r.entries}</td><td className="n">{R(r.total)}</td></tr>)}</tbody></table></div>
    <div className="row"><button className="s" onClick={()=>csv('members-report.csv',byMember)}>Export CSV</button></div></div>
  <div className="card"><h2>Per month</h2><div className="sc"><table><thead><tr><th>Month</th><th className="n">Entries</th><th className="n">Total</th><th style={{width:'35%'}}></th></tr></thead><tbody>{months.map(r=><tr key={r.month}><td>{r.month}</td><td className="n">{r.entries}</td><td className="n">{R(r.total)}</td><td><div className="bar" style={{width:(r.total/maxM*100)+'%'}}/></td></tr>)}</tbody></table></div>
    <div className="row"><button className="s" onClick={()=>csv('monthly-report.csv',months)}>Export CSV</button></div></div>
  <div className="card"><h2>Audit chain (SHA-256)</h2><p className="mut">Every member and ledger action is chained: each entry's hash covers the one before it, so changing any entry breaks every entry after it. A member code ends with the first 8 characters of its own chain hash.</p>
    <div className="row"><button className="p" onClick={verify}>Verify chain</button></div>{ver&&<p className={ver.c} role="status">{ver.t}</p>}
    <div className="sc"><table><thead><tr><th>#</th><th>Time (UTC)</th><th>Action</th><th>Hash</th></tr></thead><tbody>{chain.map(c=><tr key={c.id}><td>{c.id}</td><td>{new Date(c.created_at).toISOString().replace('T',' ').slice(0,19)}</td><td>{c.action}</td><td style={{fontFamily:'monospace'}}>{c.hash.slice(0,12)}…</td></tr>)}</tbody></table></div></div>
  <div className="card"><h2>Envelopes (illustration)</h2><div className="sc"><table><tbody>{env.map(e=><tr key={e.n}><td>{e.n}</td><td className="n">{R(e.v)}</td></tr>)}</tbody></table></div></div>
  <div className="card"><h2>Waitlist: contribution bands</h2><div className="sc"><table><tbody>{bands.map(b=><tr key={b.band}><td>{b.band}</td><td className="n">{b.count}</td><td style={{width:'40%'}}><div className="bar" style={{width:(b.count/maxB*100)+'%'}}/></td></tr>)}</tbody></table></div>
    <div className="row"><button className="s" onClick={()=>csv('waitlist-bands.csv',bands)}>Export CSV</button></div></div></>
}
function Members(){
  const [rows,setRows]=useState([]),[name,setName]=useState(''),[note,setNote]=useState(''),[m,setM]=useState('')
  const load=()=>supabase.from('lg_members').select('*').order('code').then(({data})=>setRows(data||[]))
  useEffect(()=>{load()},[])
  const add=async e=>{e.preventDefault();if(!name.trim())return setM('Enter the member\'s full name.')
    const {error}=await supabase.from('lg_members').insert({full_name:name.trim(),note:note.trim()||null})
    if(error)return setM('Could not add the member.');setName('');setNote('');setM('');load()}
  const setStatus=async(code,status)=>{await supabase.from('lg_members').update({status}).eq('code',code);load()}
  return <div className="card"><h2>Members (admin only)</h2>
    <p className="mut">Codes are for the ledger only. Members never see this list. Each new member gets the next code in group MITM-0001, ending in 8 characters of its SHA-256 chain hash, for example MITM-0001-M02-B97A163E.</p>
    <form onSubmit={add}><label>Full name</label><input type="text" maxLength={80} value={name} onChange={e=>setName(e.target.value)}/>
      <label>Note (optional)</label><input type="text" maxLength={120} value={note} onChange={e=>setNote(e.target.value)} placeholder="Relationship, contact detail"/>
      <div className="row"><button className="p" type="submit">Add member and assign code</button></div><p className="err">{m}</p></form>
    <div className="sc"><table><thead><tr><th>Code</th><th>Name</th><th>Status</th></tr></thead><tbody>
      {rows.map(r=><tr key={r.code}><td><b>{r.code}</b></td><td>{r.full_name}</td><td><select value={r.status} onChange={e=>setStatus(r.code,e.target.value)}><option>active</option><option>paused</option><option>left</option></select></td></tr>)}</tbody></table></div>
    <p className="mut">{rows.length} of 10 seats used.</p></div>
}


function MfaGate(){
  const [step,setStep]=useState('load'),[fid,setFid]=useState(null),[qr,setQr]=useState(''),[secret,setSecret]=useState(''),[code,setCode]=useState(''),[m,setM]=useState('')
  useEffect(()=>{(async()=>{
    const {data}=await supabase.auth.mfa.listFactors()
    const v=(data?.totp||[]).find(x=>x.status==='verified')
    if(v){setFid(v.id);setStep('verify');return}
    for(const u of (data?.all||[]).filter(x=>x.status==='unverified')) await supabase.auth.mfa.unenroll({factorId:u.id})
    const e=await supabase.auth.mfa.enroll({factorType:'totp',friendlyName:'Legacy Guard '+Date.now()})
    if(e.error){setM('Could not start MFA setup. Check that MFA is enabled in Supabase (Authentication > Multi-Factor).');setStep('err');return}
    setFid(e.data.id);setQr(e.data.totp.qr_code);setSecret(e.data.totp.secret);setStep('enrol')})()},[])
  const go=async e=>{e.preventDefault();setM('')
    const ch=await supabase.auth.mfa.challenge({factorId:fid});if(ch.error)return setM('Could not start the check. Try again.')
    const v=await supabase.auth.mfa.verify({factorId:fid,challengeId:ch.data.id,code:code.trim()})
    if(v.error)return setM('That code is not right. Wait for the next code and try again.');setM('Verified.')}
  return <div className="card"><h2>Admin security check</h2>
    <p className="mut">Admin tools need a 6-digit code from an authenticator app (Google Authenticator, Microsoft Authenticator, Authy or similar).</p>
    {step==='load'&&<p className="mut">Loading...</p>}
    {step==='enrol'&&<><p><b>First time:</b> scan this QR code with your authenticator app, then enter the 6-digit code it shows.</p>
      <img src={qr} alt="QR code for your authenticator app" width="180" height="180" style={{background:'#fff',padding:8,borderRadius:8}}/>
      <p className="mut">Can't scan? Enter this key in the app: <code style={{wordBreak:'break-all'}}>{secret}</code></p></>}
    {(step==='enrol'||step==='verify')&&<form onSubmit={go}><label>6-digit code</label><input type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,''))}/>
      <div className="row"><button className="p" type="submit" disabled={code.length!==6}>Verify</button></div></form>}
    <p className={m==='Verified.'?'ok':'err'} role="status">{m}</p></div>
}

function Banking({session}){
  const [rows,setRows]=useState([]),[d,setD]=useState(''),[m,setM]=useState(''),[via,setVia]=useState({})
  const load=()=>supabase.from('lg_bank_changes').select('*').order('id',{ascending:false}).limit(50).then(({data})=>setRows(data||[]))
  useEffect(()=>{load()},[])
  const add=async e=>{e.preventDefault();if(d.trim().length<5)return setM('Describe the change (at least 5 characters).')
    if(/\d{6,}/.test(d))return setM('Do not type account numbers here. Describe the change only.')
    const {error}=await supabase.from('lg_bank_changes').insert({description:d.trim()});if(error)return setM('Could not record the request.');setD('');setM('');load()}
  const decide=async(id,ok)=>{const {error}=await supabase.rpc('lg_decide_bank_change',{p_id:id,p_approve:ok,p_verified_via:via[id]||''});if(error)setM(error.message.includes('different admin')?'A different admin must approve this.':error.message.includes('out-of-band')?'Say how you verified it out-of-band.':'Could not record the decision.');else setM('');load()}
  return <div className="card"><h2>Banking change control (admin only)</h2>
    <div className="band">No live banking exists yet. This records a request and needs a second admin to approve it after checking it out-of-band, for example a phone call to a number already on file, or in person. Never use contact details from the request itself. Never type account numbers here.</div>
    <form onSubmit={add}><label>Describe the change</label><textarea maxLength={300} value={d} onChange={e=>setD(e.target.value)} placeholder="e.g. Change payout bank for MITM-0001 trust account"/>
      <div className="row"><button className="p" type="submit">Request change</button></div></form><p className="err">{m}</p>
    {rows.map(r=><div key={r.id} className="card" style={{margin:'10px 0'}}><b>#{r.id} · {r.status}</b><div>{r.description}</div>
      <div className="mut">Requested {new Date(r.requested_at).toISOString().slice(0,16).replace('T',' ')} UTC{r.verified_via?` · verified via: ${r.verified_via}`:''}</div>
      {r.status==='pending'&&<>{r.requested_by!==session.user.id&&<input type="text" style={{marginTop:8}} placeholder="How verified out-of-band (who, how, when)" value={via[r.id]||''} onChange={e=>setVia({...via,[r.id]:e.target.value})}/>}
        <div className="row">{r.requested_by!==session.user.id?<button className="p" onClick={()=>decide(r.id,true)}>Approve</button>:<span className="mut">Waiting for a different admin.</span>}<button className="s" onClick={()=>decide(r.id,false)}>Reject</button></div></>}</div>)}
    {!rows.length&&<p className="mut">No requests yet.</p>}</div>
}
