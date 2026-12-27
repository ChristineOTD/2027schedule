import {useEffect,useState} from 'react'
import {Cherry,Trash2,Pencil,Download,Upload} from 'lucide-react'
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts'
import tiger from './covers/tiger.jpg'
import zebra from './covers/zebra.jpg'
import croc from './covers/croc.jpg'
import leopard from './covers/leopard.jpg'
import flower from './covers/flower.jpg'
import {starQuotes,seed,resources,folders,affirmations,Collection} from './data'

type Item={id:string;done?:boolean;doneOn?:string}&Record<string,any>
type DB=Record<string,Item[]>
const KEY='marcella-rouge-v1'
const today=()=>new Date().toLocaleDateString('en-CA')
function load():DB{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch{return {}}}

function Section({c,list,save}:{c:Collection;list:Item[];save:(l:Item[])=>void}){
  const [draft,setDraft]=useState<Record<string,string>>({})
  const [editing,setEditing]=useState(''),[adding,setAdding]=useState(false),[arm,setArm]=useState('')
  const [q,setQ]=useState(''),[chip,setChip]=useState(''),[sort,setSort]=useState<[string,number]>(['',1])
  const close=()=>{setDraft({});setEditing('');setAdding(false)}
  const submit=(e:React.FormEvent)=>{e.preventDefault()
    const values=Object.fromEntries(c.fields.map(f=>[f.key,draft[f.key]||(f.options?f.options[0]:f.type==='date'?today():'')]))
    save(editing?list.map(i=>i.id===editing?{...i,...values}:i):[...list,{...values,id:crypto.randomUUID()}]);close()}
  const group=c.fields.find(f=>f.options)
  const rows=list.filter(i=>(!chip||i[group!.key]===chip)&&c.fields.some(f=>String(i[f.key]||'').toLowerCase().includes(q.toLowerCase())))
  if(sort[0])rows.sort((x,y)=>String(x[sort[0]]||'').localeCompare(String(y[sort[0]]||''),undefined,{numeric:true})*sort[1])
  const done=list.filter(i=>i.done).length,num=c.fields.find(f=>f.key==='value')
  const total=rows.reduce((n,i)=>n+Number(i.value||0),0)
  const last7=Array.from({length:7},(_,k)=>{const d=new Date();d.setDate(d.getDate()-6+k);const day=d.toLocaleDateString('en-CA');return {day:day.slice(8),n:list.filter(i=>i.date===day).reduce((n,i)=>n+Number(i.value||0),0)}})
  return <section className="card space-y-3">
    <div className="flex items-center gap-2"><h2 className="text-2xl flex-1">{c.name}</h2><button className="btn" onClick={()=>adding?close():setAdding(true)}>{adding?'Close':'+ Add row'}</button></div>
    {c.check&&list.length>0&&<label className="block text-sm">{done} of {list.length} complete<progress className="block w-full" value={done} max={list.length}/></label>}
    {num&&<div className="h-32"><ResponsiveContainer><BarChart data={last7}><XAxis dataKey="day" tickLine={false}/><Tooltip/><Bar dataKey="n" name="Total" fill="#c4194a" radius={8}/></BarChart></ResponsiveContainer></div>}
    {adding&&<form onSubmit={submit} className="sheet grid gap-2 sm:grid-cols-2">
      {c.fields.map(f=>{const p={value:draft[f.key]||'',onChange:(e:React.ChangeEvent<any>)=>setDraft({...draft,[f.key]:e.target.value})}
        return <label key={f.key} className={`text-sm ${f.type==='long'?'sm:col-span-2':''}`}>{f.label}
          {f.options?<select {...p}>{f.options.map(o=><option key={o}>{o}</option>)}</select>:f.type==='long'?<textarea rows={4} {...p}/>:<input type={f.type||'text'} step="any" required={f.key==='title'} {...p}/>}</label>})}
      <button className="btn justify-self-start">{editing?'Save changes':'Save row'}</button></form>}
    <input type="search" placeholder="Search this dataset" aria-label="Search" value={q} onChange={e=>setQ(e.target.value)}/>
    {group&&<div className="chips">{['',...group.options!].map(o=><button key={o} aria-pressed={chip===o} onClick={()=>setChip(o)}>{o||'All'}</button>)}</div>}
    <div className="overflow-x-auto"><table className="data"><thead><tr><th>#</th>{c.check&&<th>Done</th>}{c.fields.map(f=><th key={f.key}><button onClick={()=>setSort([f.key,sort[0]===f.key?-sort[1]:1])}>{f.label} {sort[0]===f.key?(sort[1]>0?'▲':'▼'):'↕'}</button></th>)}<th>Actions</th></tr></thead>
      <tbody>{rows.map((i,n)=><tr key={i.id} className={i.done?'isdone':''}><td>{n+1}</td>
        {c.check&&<td><input type="checkbox" aria-label="Done" checked={!!i.done} onChange={()=>save(list.map(x=>x.id===i.id?{...x,done:!x.done}:x))}/></td>}
        {c.fields.map(f=><td key={f.key}>{!i[f.key]?'–':f.type==='url'&&/^https?:/.test(i[f.key])?<a className="underline" href={i[f.key]} target="_blank" rel="noreferrer">Open</a>:f.options?<span className="tag">{i[f.key]}</span>:<div className="cell">{i[f.key]}</div>}</td>)}
        <td className="whitespace-nowrap"><button aria-label="Edit" className="p-2" onClick={()=>{setDraft(i);setEditing(i.id);setAdding(true)}}><Pencil size={16}/></button>
          <button aria-label="Delete" className="p-2" onClick={()=>arm===i.id?save(list.filter(x=>x.id!==i.id)):setArm(i.id)}>{arm===i.id?'Sure?':<Trash2 size={16}/>}</button></td></tr>)}</tbody></table></div>
    <p className="text-sm">{rows.length} of {list.length} rows{num?`, total ${total.toLocaleString()}`:''}</p>
    {!rows.length&&<p className="text-sm">No rows to show. Add one, or clear the search and filter.</p>}
  </section>
}

export default function App(){
  const [db,setDb]=useState<DB>(load)
  const [page,setPage]=useState('')
  const [tabs,setTabs]=useState<Record<string,number>>({})
  useEffect(()=>{window.scrollTo(0,0)},[page])
  useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch{alert('Could not save. Export a backup now.')}},[db])
  const folder=folders.find(f=>f.id===page)
  const now=new Date(),t=today()
  const [off,setOff]=useState(0),[mon,setMon]=useState(0)
  const get=(id:string):Item[]=>db[id]??seed[id]??[]
  const put=(id:string,l:Item[])=>setDb(d=>({...d,[id]:l}))
  const iso=(d:Date)=>d.toLocaleDateString('en-CA')
  const monday=new Date(now);monday.setDate(now.getDate()-((now.getDay()+6)%7)+off*7)
  const sunday=new Date(monday);sunday.setDate(monday.getDate()+6)
  const tasks=get('tasks'),week=tasks.filter(x=>x.date>=iso(monday)&&x.date<=iso(sunday))
  const live=week.filter(x=>!x.cancelled),done=live.filter(x=>x.done).length
  const score=live.length?Math.round(100*done/live.length):0
  const items=[...tasks,...get('blocks')].filter(x=>!x.cancelled)
  const pct=(l:Item[])=>l.length?Math.round(100*l.filter(x=>x.done).length/l.length):0
  const daily=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((day,k)=>{const d=new Date(monday);d.setDate(monday.getDate()+k);return {day,percent:pct(items.filter(x=>x.date===iso(d)))}})
  const stars=[...starQuotes,...get('stars').filter(x=>x.notes)],star:any=stars[Math.floor(Date.parse(t)/864e5)%stars.length]
  const mark=(id:string,p:object)=>put('tasks',tasks.map(x=>x.id===id?{...x,...p}:x))
  const thisWeek=(id:string)=>{const m=new Date(now);m.setDate(now.getDate()-((now.getDay()+6)%7));return get(id).filter(x=>x.date>=iso(m)&&x.date<=t).reduce((n,x)=>n+Number(x.value||0),0)}
  const coming=[...get('events'),...get('exams'),...get('courses2')].filter(e=>!e.done&&e.date>=t).sort((x,y)=>x.date.localeCompare(y.date)).slice(0,5)
  const todays=[...get('classes').filter(x=>x.day===now.toLocaleDateString('en-GB',{weekday:'long'})),...get('blocks').filter(x=>x.date===t)].sort((x,y)=>String(x.start).localeCompare(y.start))
  const first=new Date(now.getFullYear(),now.getMonth()+mon,1),lead=(first.getDay()+6)%7,len=new Date(first.getFullYear(),first.getMonth()+1,0).getDate()
  const marked=new Set([...get('events'),...get('exams')].map(e=>e.date))
  const screen=get('screen'),drains:Record<string,number>={}
  screen.filter(x=>x.drain==='Yes').forEach(x=>drains[x.title]=(drains[x.title]||0)+Number(x.value||0))
  const miles=get('miles'),progress=miles.length?Math.round(miles.reduce((n,x)=>n+Math.min(100,Number(x.progress||0)),0)/miles.length):0
  const meet=get('meet'),count=(k:string)=>meet.filter(x=>x.kind===k&&x.status==='Attended').length
  const stats:Record<string,[string,string|number][]>={
    hq:[['Classes and blocks today',todays.length],['Open tasks',tasks.filter(x=>!x.done&&!x.cancelled).length],['Week complete',score+'%'],['Code Blossom this week',thisWeek('blossom')+' / 25 h']],
    tech:[['Code Blossom this week',thisWeek('blossom')+' / 25 h'],['Commits this week',thisWeek('commits')]],
    career:[['Hackathons attended',count('Hackathon')],['Meetups attended',count('Meetup')],['Upcoming',meet.filter(x=>x.status==='Upcoming').length],['Milestone progress',progress+'%']],
    wellness:[['Minutes this week',thisWeek('screen')],...Object.entries(drains).sort((x,y)=>y[1]-x[1]).slice(0,3).map(([k,v])=>[k+' drain',v+' min'] as [string,number|string])]
  }
  const exportData=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download=`marcella-backup-${t}.json`;a.click()}
  const importData=async(file?:File)=>{if(!file)return
    try{const d=JSON.parse(await file.text())
      if(!d||Array.isArray(d)||!Object.values(d).every(Array.isArray))throw 0
      if(confirm('Replace your current data with this backup?'))setDb(d)
    }catch{alert('That file is not a Marcella Rouge backup.')}}
  const prints=[leopard,croc,tiger,zebra]
  const coverOf=(id:string)=>db.covers?.find(x=>x.id===id)?.img||prints[folders.findIndex(f=>f.id===id)%4]
  const setCover=async(file?:File)=>{if(!file)return
    try{const bmp=await createImageBitmap(file),k=Math.min(1,500/bmp.width),cv=document.createElement('canvas')
      cv.width=bmp.width*k;cv.height=bmp.height*k;cv.getContext('2d')!.drawImage(bmp,0,0,cv.width,cv.height)
      const img=cv.toDataURL('image/jpeg',.75)
      setDb(d=>({...d,covers:[...(d.covers||[]).filter(x=>x.id!==page),{id:page,img}]}))
    }catch{alert('That picture could not be read. Try a JPG or PNG.')}}
  const h=now.getHours(),greeting=h<12?'Good morning':h<17?'Good afternoon':'Good evening'
  const id=folder?.id||'hq'
  return <div style={{backgroundImage:`linear-gradient(150deg,#1f030be6,#3a0716d9 50%,#0d0105f2),url(${croc})`}} className="min-h-screen bg-fixed p-3 md:p-8">
    <div className="max-w-6xl mx-auto space-y-5">
      <nav className="gloss grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-4 p-4">
        {folders.map(f=><button key={f.id} onClick={()=>setPage(f.id==='hq'?'':f.id)} aria-current={id===f.id} className={`folder ${id===f.id?'open':''}`}>
          <span className="icon"><span className="back" style={{backgroundImage:`url(${coverOf(f.id)})`}}/><span className="paper"/><span className="front" style={{backgroundImage:`url(${coverOf(f.id)})`}}/></span>
          <span className="text-sm font-semibold">{f.name}</span></button>)}
      </nav>
      {!folder?<header className="hero"><img src={flower} alt=""/><h1 className="text-4xl md:text-6xl">{greeting}, Christine</h1><p>{now.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p><p className="italic">{affirmations[Math.floor(Date.parse(t)/864e5)%affirmations.length]}</p></header>
      :<div className="flex flex-wrap items-center gap-3 text-pink-50"><h2 className="text-4xl flex-1">{folder.name}</h2><label className="btn cursor-pointer">Change cover<input type="file" accept="image/*" className="sr-only" onChange={e=>{setCover(e.target.files?.[0]);e.target.value=''}}/></label></div>}
      {(!folder||id==='words')&&<div className="card text-center"><h3 className="text-xl">Quote of the day</h3><p className="text-2xl italic py-2">“{star.notes}”</p><p>{star.title}{star.source&&`, ${star.source}`}</p></div>}
      {stats[id]&&<div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{stats[id].map(([k,v])=><div key={k} className="card"><p className="text-sm">{k}</p><p className="text-3xl font-semibold">{v}</p></div>)}</div>}
      {(!folder||id==='tasks')&&<div className="card"><div className="flex items-center gap-3"><h3 className="text-2xl flex-1">Weekly checkout, {iso(monday).slice(5)} to {iso(sunday).slice(5)}</h3><button className="btn dark" onClick={()=>setOff(off-1)} aria-label="Previous week">‹</button><button className="btn dark" onClick={()=>setOff(off+1)} aria-label="Next week">›</button></div>
        <progress className="w-full accent-pink-700" value={score} max={100}/><p className="text-sm">{done} of {live.length} done</p>
        <ul className="rows">{week.map(x=><li key={x.id} className={`flex gap-3 p-3 ${x.done||x.cancelled?'isdone':''}`}><input type="checkbox" className="!w-5" aria-label="Done" checked={!!x.done} onChange={()=>mark(x.id,{done:!x.done,cancelled:false})}/><span className="flex-1">{x.title}</span><button onClick={()=>mark(x.id,{cancelled:!x.cancelled,done:false})}>{x.cancelled?'Restore':'Cancel'}</button></li>)}</ul>
        {!week.length&&<button className="btn dark" onClick={()=>setPage('tasks')}>Add a task with a due date</button>}</div>}
      {(!folder||id==='tasks')&&<div className="card"><h3 className="text-2xl">Progress: {iso(monday).slice(5)} to {iso(sunday).slice(5)}</h3>
        <p>Today {pct(items.filter(x=>x.date===t))}% done, this week {pct(items.filter(x=>x.date>=iso(monday)&&x.date<=iso(sunday)))}% done</p>
        <div className="h-48"><ResponsiveContainer><BarChart data={daily}><XAxis dataKey="day" tickLine={false}/><YAxis domain={[0,100]} unit="%" width={45}/><Tooltip formatter={v=>v+'%'}/><Bar dataKey="percent" name="Done" fill="#9b0f3a" radius={[8,8,0,0]}/></BarChart></ResponsiveContainer></div>
        <p className="text-sm">Counts tasks and time blocks by their date. Cancelled tasks are left out.</p></div>}
      {!folder&&<div className="grid gap-3 md:grid-cols-3">
        <div className="card"><div className="flex justify-between"><button onClick={()=>setMon(mon-1)} aria-label="Previous month">‹</button><h3>{first.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</h3><button onClick={()=>setMon(mon+1)} aria-label="Next month">›</button></div>
          <div className="grid grid-cols-7 text-center text-sm gap-y-1">{['M','T','W','T','F','S','S'].map((d,i)=><b key={i}>{d}</b>)}{Array.from({length:lead},(_,i)=><span key={'e'+i}/>)}{Array.from({length:len},(_,i)=>{const d=iso(new Date(first.getFullYear(),first.getMonth(),i+1));return <span key={d} className={d===t?'bg-rose-900 text-white':marked.has(d)?'bg-pink-300':''}>{i+1}</span>})}</div></div>
        <div className="card"><h3 className="text-xl">Today’s timeline</h3>{todays.map(x=><p key={x.id} className="border-t border-rose-200 py-1">{x.start} {x.title} {x.venue}</p>)}{!todays.length&&<p>A free day.</p>}</div>
        <div className="card"><h3 className="text-xl">Coming up</h3>{coming.map(e=><p key={e.id} className="border-t border-rose-200 py-1">{e.date.slice(5)} {e.title}</p>)}{!coming.length&&<button className="btn dark" onClick={()=>setPage('studies')}>Add a CAT or exam</button>}</div>
      </div>}
      {resources[id]&&<div className="card"><h3 className="text-2xl">Free study materials</h3><div className="flex flex-wrap gap-2 pt-2">{resources[id].map(([n,u])=><a key={u} className="btn dark" href={u} target="_blank" rel="noreferrer">{n}</a>)}</div></div>}
      {folder&&folder.items.length>0&&(()=>{const n=tabs[id]||0,c=folder.items[n];return <div key={id} className={`space-y-3 ${id==='words'||id==='diary'?'diary':''}`}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">{folder.items.map((k,m)=><button key={k.id} aria-pressed={n===m} onClick={()=>setTabs({...tabs,[id]:m})} className="tile"><b>{get(k.id).length}</b><span>{k.name}</span>{k.check&&<small>{get(k.id).filter(r=>r.done).length} done</small>}</button>)}</div>
        <Section key={c.id} c={c} list={get(c.id)} save={l=>put(c.id,l)}/></div>})()}
      {!import.meta.env.VITE_PREVIEW&&<div className="flex gap-2"><button onClick={exportData} className="btn flex gap-2"><Download size={16}/>Export</button>
        <label className="btn flex gap-2 cursor-pointer"><Upload size={16}/>Import<input type="file" accept=".json" className="sr-only" onChange={e=>{importData(e.target.files?.[0]);e.target.value=''}}/></label></div>}
    </div>
  </div>
}
