import { useEffect, useState } from 'react'
import { supabase } from './supabase.js'

const BANDS = ['Under R75','R75 to R100','R101 to R150','R151 to R250','Over R250','Not sure yet']
const SPLITS = { b:[350,125,125,150], a:[310,145,145,150] }
const TIERS = { 750:'Standard R750', 1050:'Premium R1,050' }
const R = n => 'R' + n.toLocaleString('en-ZA',{maximumFractionDigits:2})
const TABS = ['Home','Waitlist','Calculator','Ledger','Members','Privacy']
function useAdmin(session){
  const [a,setA]=useState(false)
  useEffect(()=>{setA(false);if(!session||!supabase)return;supabase.from('lg_admins').select('user_id').eq('user_id',session.user.id).maybeSingle().then(({data})=>setA(!!data))},[session])
  return a
}

export default function App(){
  const [tab,setTab] = useState('Home')
  const [session,setSession] = useState(null)
  const admin = useAdmin(session)
  useEffect(()=>{
    if(!supabase) return
    supabase.auth.getSession().then(({data})=>setSession(data.session))
    const {data:sub} = supabase.auth.onAuthStateChange((_e,s)=>setSession(s))
    return ()=>sub.subscription.unsubscribe()
  },[])
  return <div className="w">
    <header className="hd"><img src="/logo.png" alt="Mine in the Mind logo: a brain with an oil-pump derrick" width="120" height="80"/><div><div className="brand">MITM · Mine in the Mind</div><h1>Legacy Guard 0.01</h1><div className="tag">Where the path starts to be clear.</div></div></header>
    <nav>{TABS.filter(t=>t!=='Members'||admin).map(t=><button key={t} className={t===tab?'on':''} onClick={()=>{setTab(t);scrollTo(0,0)}}>{t}</button>)}</nav>
    {tab==='Home'&&<Home go={setTab}/>}
    {tab==='Waitlist'&&<Waitlist session={session}/>}
    {tab==='Calculator'&&<Calc/>}
    {tab==='Ledger'&&<Ledger session={session}/>}
    {tab==='Members'&&admin&&<Members/>}
    {tab==='Privacy'&&<Privacy session={session}/>}
    <p className="mut" style={{marginTop:24}}>Legacy Guard is a community-governed continuity platform. Not insurance. No promised returns.</p>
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

function SignIn(){
  const [email,setEmail]=useState(''); const [msg,setMsg]=useState('')
  if(!supabase) return <div className="band">Sign-in is not configured yet. Join by WhatsApp: +27 65 608 6652.</div>
  const google=async()=>{const {error}=await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin}});if(error)setMsg(error.message)}
  const magic=async e=>{e.preventDefault();const {error}=await supabase.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin}});setMsg(error?error.message:'Check your email for a sign-in link.')}
  return <div className="card"><h2>Sign in to continue</h2>
    <button className="g" onClick={google}>Continue with Google</button>
    <div className="or">or</div>
    <form onSubmit={magic}><input type="email" required placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)}/>
      <div className="row"><button className="p" type="submit">Email me a sign-in link</button></div></form>
    <div className="mut" role="status" style={{marginTop:8}}>{msg}</div></div>
}

function SignedBar({session}){return <div className="mut" style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'center'}}>
  <span>Signed in as {session.user.email}</span><button className="s" onClick={()=>supabase.auth.signOut()}>Sign out</button></div>}

function Waitlist({session}){
  const [f,setF]=useState({group_size:'',worry:'',current_cover:'',band:'',organiser:'',consent:false}); const [m,setM]=useState({t:'',c:''})
  const up=(k,v)=>setF(x=>({...x,[k]:v}))
  useEffect(()=>{if(!session)return;supabase.from('lg_waitlist').select('*').eq('user_id',session.user.id).maybeSingle().then(({data})=>{if(data){setF({group_size:data.group_size||'',worry:data.worry||'',current_cover:data.current_cover||'',band:data.band||'',organiser:data.organiser||'',consent:data.consent});setM({t:'You already joined. Saving again updates your answers.',c:'mut'})}})},[session])
  if(!session) return <SignIn/>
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
      <label>4. Monthly contribution, per member (planning guide only)</label>
      {BANDS.map(b=><label key={b} className="opt"><input type="radio" name="band" checked={f.band===b} onChange={()=>up('band',b)}/><span>{b}</span></label>)}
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

function Ledger({session}){
  const [rows,setRows]=useState([]),[codes,setCodes]=useState([]),[admin,setAdmin]=useState(false),[f,setF]=useState({member:'',month:'',amount:''}),[m,setM]=useState('')
  const load=()=>supabase.from('lg_ledger').select('*').order('month',{ascending:false}).limit(200).then(({data})=>setRows(data||[]))
  useEffect(()=>{if(!session)return;supabase.from('lg_admins').select('user_id').eq('user_id',session.user.id).maybeSingle().then(({data})=>{setAdmin(!!data);if(data){load();supabase.from('lg_members').select('code,full_name').eq('status','active').order('code').then(({data:d})=>setCodes(d||[]))}})},[session])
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
  const [ask,setAsk]=useState(false),[m,setM]=useState({t:'',c:'mut'})
  const del=async()=>{setAsk(false);const {error}=await supabase.from('lg_waitlist').delete().eq('user_id',session.user.id)
    setM(error?{t:'Could not delete. Email themineinthemind@gmail.com and we will remove it.',c:'err'}:{t:'Your waitlist answers have been deleted.',c:'ok'})}
  return <><div className="card"><h2>Privacy and your data</h2>
    <p>We collect only what the waitlist asks, plus your sign-in email. We use it to plan the MITM-0001 pilot. We do not sell it, share it for marketing, or contact anyone cold about regulated products. This follows POPIA.</p>
    <p>Responsible person: Lebogang Lesley Kubayi (Digger), themineinthemind@gmail.com or WhatsApp +27 65 608 6652.</p>
    <h2 style={{marginTop:18}}>Delete my data</h2><p className="mut">Removes your waitlist answers. To also remove your sign-in account, email us.</p>
    <p className={m.c} role="status">{m.t}</p>
    {!session?<p className="mut">Sign in on the Waitlist tab to manage your data.</p>:!ask?<div className="row"><button className="d" onClick={()=>setAsk(true)}>Delete my data</button></div>
      :<div className="row"><span>Delete your answers for good?</span><button className="d" onClick={del}>Yes, delete</button><button className="s" onClick={()=>setAsk(false)}>Cancel</button></div>}</div>
  <div className="card"><h2>Security, honestly</h2><p className="mut">Sign-in is by Google or email link, and data is protected by row-level security. This 0.01 version does not yet have MFA for admins, out-of-band checks for banking changes, or the hash-chained audit log. Those must be in place before any live money.</p></div></>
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
    <p className="mut">Codes are for the ledger only. Members never see this list. Each new member gets the next code in group MITM-0001.</p>
    <form onSubmit={add}><label>Full name</label><input type="text" maxLength={80} value={name} onChange={e=>setName(e.target.value)}/>
      <label>Note (optional)</label><input type="text" maxLength={120} value={note} onChange={e=>setNote(e.target.value)} placeholder="Relationship, contact detail"/>
      <div className="row"><button className="p" type="submit">Add member and assign code</button></div><p className="err">{m}</p></form>
    <div className="sc"><table><thead><tr><th>Code</th><th>Name</th><th>Status</th></tr></thead><tbody>
      {rows.map(r=><tr key={r.code}><td><b>{r.code}</b></td><td>{r.full_name}</td><td><select value={r.status} onChange={e=>setStatus(r.code,e.target.value)}><option>active</option><option>paused</option><option>left</option></select></td></tr>)}</tbody></table></div>
    <p className="mut">{rows.length} of 10 seats used.</p></div>
}
