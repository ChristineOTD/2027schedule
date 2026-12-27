export type Field={key:string;label:string;type?:'date'|'number'|'time'|'long'|'url';options?:string[]}
export type Collection={id:string;name:string;fields:Field[];check?:boolean}
export type Folder={id:string;name:string;color:string;items:Collection[]}
const f=(key:string,label:string,type?:Field['type'],options?:string[]):Field=>({key,label,type,options})
const title=f('title','Title'),date=f('date','Date','date'),due=f('date','Due date','date'),notes=f('notes','Notes','long')
const level=f('level','Level',undefined,['Beginner','Intermediate','Advanced'])
const priority=f('priority','Priority',undefined,['High','Medium','Low'])
const c=(id:string,name:string,fields:Field[],check=false):Collection=>({id,name,fields,check})
const days=['Monday','Tuesday','Wednesday','Thursday','Friday']
const yn=['No','Yes']
export const folders:Folder[]=[
{id:'hq',name:'Headquarters',color:'',items:[]},
{id:'tasks',name:'Tasks',color:'',items:[c('tasks','All tasks',[title,due,priority,f('span','Horizon',undefined,['Weekly','Daily','Monthly','Long-term']),f('category','Category')],true)]},
{id:'calendar',name:'Calendar',color:'',items:[c('events','Events',[title,date,f('time','Time','time'),f('category','Category',undefined,['Personal','Class','Interview','Meeting','Deadline']),priority])]},
{id:'schedule',name:'Daily schedule',color:'',items:[c('blocks','Time blocks',[title,date,f('start','Start','time'),f('end','End','time'),f('category','Category')],true)]},
{id:'studies',name:'My studies',color:'',items:[c('exams','Upcoming CATs and exams',[title,date,f('kind','Type',undefined,['CAT','Exam']),f('venue','Venue')],true),c('courses','Courses',[title,f('grade','Grade (%)','number')]),c('classes','Class timetable',[title,f('day','Day',undefined,days),f('start','Start','time'),f('end','End','time'),f('venue','Venue')]),c('assignments','Assignments',[title,f('unit','Course'),due],true),c('study','Study sessions',[title,date,f('value','Hours','number')]),c('topics','Topics',[title,f('unit','Course'),f('status','Status',undefined,['Revisit','Understood'])])]},
{id:'career',name:'Career lab',color:'',items:[c('meet','Hackathons and meetups',[title,date,f('kind','Type',undefined,['Meetup','Hackathon']),f('status','Status',undefined,['Upcoming','Attended'])]),c('miles','Milestones',[title,f('progress','Progress (%)','number'),due]),c('apps','Applications',[title,date,f('status','Status',undefined,['Planned','Applied','Interview','Offer','Closed'])]),c('skills','Skills and certifications',[title,level],true)]},
{id:'money',name:'Money muse',color:'',items:[c('lessons','Learning tracker',[title,f('level','Stage',undefined,['Foundations','Banking','Investing','Markets','Advanced']),f('confidence','Confidence (1-5)','number'),notes],true),c('expenses','Expenses',[title,date,f('value','Amount (KES)','number')]),c('income','Income',[title,date,f('value','Amount (KES)','number')]),c('savings','Savings',[title,date,f('value','Amount (KES)','number')])]},
{id:'tech',name:'Tech girl diaries',color:'',items:[c('blossom','Code Blossom hours (25 a week)',[title,date,f('value','Hours','number'),f('notes','Lessons','long')]),c('courses2','Coursera deadlines',[title,due],true),c('commits','GitHub commits',[title,date,f('value','Commits','number')]),c('projects','Projects',[title,f('tech','Technologies'),f('repo','GitHub link','url'),f('live','Live link','url')],true)]},
{id:'diary',name:'Dear Marcella',color:'',items:[c('journal','Journal',[title,date,f('mood','Feeling'),f('notes','Write freely','long')])]},
{id:'wellness',name:'Digital wellness',color:'',items:[c('screen','Screen time',[f('title','App',undefined,['TikTok','Instagram','Pinterest','YouTube','X','Other']),date,f('value','Minutes','number'),f('limit','Limit (minutes)','number'),f('drain','Draining me?',undefined,yn)])]},
{id:'words',name:'Words by me',color:'',items:[c('stars','Star quotes I add',[f('title','Who said it'),f('notes','Quote','long'),f('source','Where it is from')]),c('quotes','My little diary',[f('kind','Page',undefined,['Manifestation','Quote']),date,f('notes','Dear me','long')])]},
{id:'archive',name:'Everything else',color:'',items:[c('archive','Archive',[title,f('category','Your category'),f('link','Link','url'),notes])]}
]
const rows=(p:string,list:Record<string,string>[])=>list.map((x,i)=>({id:p+i,...x}))
const names=(p:string,t:string[],extra:Record<string,string>={})=>rows(p,t.map(title=>({title,...extra})))
export const seed:Record<string,any[]>={
courses:names('c',['Advanced Calculus','Vector Analysis','Computational Methodology','Discrete Mathematics','Introduction to Abstract Algebra','Linear Algebra']),
classes:rows('k',[['3250 Lec 1',0,'08','10','Sync online'],['3205 Lec 1a',0,'14','15','Agric Lab'],['3203B Lec 1',0,'15','17','MH II'],['3205 Lec 1',1,'08','10','MH I'],['3250 Lec 1a',1,'10','11','SLT'],['3221 Lec 1a',1,'16','17','Exam H2'],['3201A Lec 1',2,'08','10','MH I'],['3203B Lec 1a',2,'13','14','MH II'],['3223 Lec 1',3,'09','11','BLT I'],['3201A Lec 1a',3,'13','14','MH II'],['3221 Lec 1',3,'14','16','Exam HI'],['3223 Lec 1a',4,'10','11','SLT']].map(([t,d,a,b,v])=>({title:'SMA '+t,day:days[+d],start:a+':00',end:b+':00',venue:String(v)}))),
courses2:names('d',['Microsoft Power BI','Intro to Data Science']),
lessons:names('l',['Budgeting and emergency funds','Compound interest','Money market funds','Treasury bills and bonds','Stocks and the NSE','ETFs and diversification'],{level:'Foundations'})
}
export const resources:Record<string,[string,string][]>={
tech:[['freeCodeCamp','https://www.freecodecamp.org'],['The Odin Project','https://www.theodinproject.com'],['MDN Web Docs','https://developer.mozilla.org'],['Python tutorial','https://docs.python.org/3/tutorial/'],['Pro Git book','https://git-scm.com/book/en/v2'],['SQLBolt','https://sqlbolt.com'],['React docs','https://react.dev']],
money:[['Nairobi Securities Exchange','https://www.nse.co.ke'],['Central Bank of Kenya: T-bills and bonds','https://www.centralbank.go.ke'],['Capital Markets Authority Kenya','https://www.cma.or.ke'],['Investor.gov basics','https://www.investor.gov'],['Khan Academy','https://www.khanacademy.org'],['Investopedia','https://www.investopedia.com']]
}
export const affirmations=['I build the life I describe.','Small, steady work counts.','I can be soft and exacting.','I am allowed to learn slowly and well.','My money gets my attention.','I finish what matters.','I am already in my era.']
export const starQuotes=[
{title:'Nicki Minaj',notes:'I believe in my gift wholeheartedly.',source:'New York Times Magazine, 2017'},
{title:'Rihanna',notes:'How you gonna learn without making mistakes?',source:'T Magazine'},
{title:'Beyoncé',notes:'I have worked harder than anyone I know. And now I work smarter.',source:'GQ'},
{title:'Nicki Minaj',notes:'I can’t stop working, because it’s bigger than work to me.',source:'New York Times Magazine, 2015'},
{title:'Rihanna',notes:'I don’t want to get lost in this big cushion of success.',source:'T Magazine'},
{title:'Beyoncé',notes:'The shorter answer: Put it in that work.',source:'Dear Class of 2020 speech'},
{title:'Nicki Minaj',notes:'I always say hard work pays off.',source:'BET'}
]
