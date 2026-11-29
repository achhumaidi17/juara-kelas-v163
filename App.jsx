import React, { useEffect, useMemo, useState } from 'react'
import {
  BookOpen, GraduationCap, LayoutDashboard, Users, School, LibraryBig, ClipboardList,
  Layers3, LogOut, Menu, X, Search, Plus, RefreshCw, ShieldCheck,
  Sparkles, ChevronRight, CircleUserRound, BookMarked, FlaskConical, Target, CheckCircle2, Trophy, FileBarChart, Printer, Download, Brain
} from 'lucide-react'
import { api } from './api'
import { QuestionBank, ExamManager, StudentExams, ExamResults } from './ExamPage'
import GamificationPage from './Gamification'

const nav = [
  ['dashboard', 'Dashboard', LayoutDashboard],
  ['learning', 'Ruang Belajar', BookMarked],
  ['missions', 'Misi Belajar', Target],
  ['labs', 'Laboratorium', FlaskConical],
  ['quiz', 'Quiz', Brain],
  ['exams', 'Latihan & Ujian', ClipboardList],
  ['questions', 'Bank Soal', BookOpen],
  ['results', 'Hasil Ujian', Trophy],
  ['gamification', 'Prestasi & Peringkat', Trophy],
  ['family', 'Keluarga & Akses', Users],
  ['reports', 'Rekap & Cetak', FileBarChart],
  ['classes', 'Kelas', School],
  ['subjects', 'Mata pelajaran', BookOpen],
  ['chapters', 'Bab pembelajaran', Layers3],
  ['lessons', 'Materi belajar', LibraryBig],
  ['students', 'Data siswa', GraduationCap],
  ['users', 'Pengguna', Users]
]

const titleMap = {
  dashboard: 'Dashboard', learning: 'Ruang Belajar', quiz: 'Quiz', exams: 'Latihan & Ujian', questions: 'Bank Soal', results: 'Hasil Ujian', missions: 'Misi Belajar', labs: 'Laboratorium', classes: 'Manajemen kelas',
  subjects: 'Mata pelajaran', chapters: 'Bab pembelajaran',
  lessons: 'Materi belajar', students: 'Data siswa', users: 'Pengguna', gamification: 'Prestasi & Peringkat', family: 'Keluarga & Akses', reports: 'Rekap & Cetak'
}

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('jk_token') || '')
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('jk_user') || 'null'))
  const [page, setPage] = useState('dashboard')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [error, setError] = useState('')

  async function signIn(username, password) {
    setError('')
    let deviceKey = localStorage.getItem('jk_device_key'); if (!deviceKey) { deviceKey = (crypto.randomUUID ? crypto.randomUUID() : 'jk-' + Date.now() + '-' + Math.random().toString(36).slice(2)); localStorage.setItem('jk_device_key', deviceKey) }
    const res = await api('login', { username, password, deviceKey, deviceName: navigator.userAgent.slice(0,100) })
    localStorage.setItem('jk_token', res.token)
    localStorage.setItem('jk_user', JSON.stringify(res.user))
    setToken(res.token); setUser(res.user); setPage('dashboard')
  }

  async function signOut() {
    try { await api('logout', { token }) } catch {}
    localStorage.removeItem('jk_token'); localStorage.removeItem('jk_user')
    setToken(''); setUser(null)
  }

  useEffect(() => { const handler=e=>setPage(e.detail); window.addEventListener('jk-nav',handler); return ()=>window.removeEventListener('jk-nav',handler) }, [])

  useEffect(() => {
    if (!token) return
    api('validateSession', { token }).then(r => setUser(r.user)).catch(() => {
      localStorage.removeItem('jk_token'); localStorage.removeItem('jk_user')
      setToken(''); setUser(null)
    })
  }, [])

  if (!token || !user) return <Login onLogin={signIn} />
  const allowedNav = user.ROLE === 'ADMIN' ? nav : user.ROLE === 'ORANG_TUA' ? nav.filter(n => ['dashboard','family'].includes(n[0])) : user.ROLE === 'SISWA' ? nav.filter(n => ['dashboard','learning','quiz','exams','gamification'].includes(n[0])) : nav.filter(n => ['dashboard','classes','subjects','chapters','lessons','learning','quiz','exams','results','gamification','reports'].includes(n[0]))
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'show' : ''}`}>
      <div className="brand">
        <div className="brand-mark"><GraduationCap size={25}/></div>
        <div><b>JUARA KELAS</b><small>Belajar jadi juara</small></div>
        <button className="mobile-close" onClick={() => setMobileOpen(false)}><X/></button>
      </div>
      <div className="side-label">MENU UTAMA</div>
      <nav>{allowedNav.map(([id,label,Icon]) => <button key={id} className={`nav-item ${page===id?'active':''}`} onClick={() => {setPage(id);setMobileOpen(false)}}><Icon size={18}/><span>{label}</span>{page===id&&<ChevronRight size={16}/>}</button>)}</nav>
      <div className="sidebar-bottom">
        <div className="profile-mini"><div className="avatar">{(user.NAMA||'U').slice(0,1).toUpperCase()}</div><div className="profile-text"><b>{user.NAMA}</b><small>{user.ROLE}</small></div></div>
        <button className="logout" onClick={signOut}><LogOut size={17}/> Keluar</button>
      </div>
    </aside>
    {mobileOpen && <div className="scrim" onClick={()=>setMobileOpen(false)} />}
    <main className="main-area">
      <header className="topbar">
        <button className="mobile-menu" onClick={()=>setMobileOpen(true)}><Menu/></button>
        <div><span className="crumb">JUARA KELAS</span><span className="crumb-sep">/</span><b>{titleMap[page]}</b></div>
        <div className="top-user"><span className="online-dot"></span><span>{user.NAMA}</span><CircleUserRound size={22}/></div>
      </header>
      <div className="content">
        {page==='dashboard' ? <Dashboard token={token} user={user} onNavigate={setPage}/> : page==='learning' ? <LearningPage token={token} user={user}/> : page==='quiz' ? <QuizPage token={token} user={user}/> : page==='questions' ? <QuestionBank token={token}/> : page==='exams' ? (user.ROLE==='SISWA' ? <StudentExams token={token}/> : user.ROLE==='ADMIN' ? <ExamManager token={token}/> : <ExamResults token={token}/>) : page==='results' ? <ExamResults token={token}/> : page==='gamification' ? <GamificationPage token={token}/> : page==='family' ? <FamilyPage token={token} user={user}/> : page==='reports' ? <ReportsPage token={token}/> :
          <DataPage key={page} page={page} token={token} user={user}/>}
      </div>
      <footer>© {new Date().getFullYear()} JUARA KELAS · Platform pembelajaran SD/MI · V1.6</footer>
    </main>
  </div>
}

function Login({ onLogin }) {
  const [username,setUsername]=useState('')
  const [password,setPassword]=useState('')
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  async function submit(e){e.preventDefault();setBusy(true);setError('');try{await onLogin(username,password)}catch(err){setError(err.message)}finally{setBusy(false)}}
  return <div className="login-page">
    <div className="login-art">
      <div className="login-logo"><div className="brand-mark"><GraduationCap size={28}/></div><b>JUARA KELAS</b></div>
      <div className="hero-copy"><span className="eyebrow">PLATFORM BELAJAR SD/MI</span><h1>Belajar hari ini,<br/><em>jadi juara</em> esok hari.</h1><p>Ruang belajar digital untuk menjelajahi materi, berlatih, dan bertumbuh setiap hari.</p></div>
      <div className="hero-stats"><div><b>1–6</b><span>Kelas SD/MI</span></div><div><b>24</b><span>Database terstruktur</span></div><div><b>∞</b><span>Semangat belajar</span></div></div>
      <div className="decor decor-one"></div><div className="decor decor-two"></div>
    </div>
    <div className="login-panel">
      <form className="login-card" onSubmit={submit}>
        <div className="welcome-icon"><ShieldCheck size={26}/></div>
        <span className="eyebrow green">SELAMAT DATANG</span>
        <h2>Masuk ke akun</h2><p className="muted">Gunakan username dan password yang telah dibuat administrator.</p>
        <label>Username atau email</label><input value={username} onChange={e=>setUsername(e.target.value)} placeholder="Masukkan username" autoComplete="username" required/>
        <label>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Masukkan password" autoComplete="current-password" required/>
        {error&&<div className="alert">{error}</div>}
        <button className="primary-btn full" disabled={busy}>{busy?'Memeriksa...':'Masuk ke aplikasi'}</button>
        <div className="login-note"><ShieldCheck size={15}/> Akses dilindungi autentikasi sesi.</div>
      </form>
    </div>
  </div>
}

function Dashboard({token,user,onNavigate}) {
  const [data,setData]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true)
  async function load(){
    setLoading(true)
    try{const r=await api('getDashboard',{token});setData(r.data);setError('')}
    catch(e){setError(e.message)}
    finally{setLoading(false)}
  }
  useEffect(()=>{load()},[])
  const isStudent=user.ROLE==='SISWA'
  const stats=user.ROLE==='ADMIN'
    ? [['Pengguna',data?.totalPengguna??'—','👥','blue'],['Siswa',data?.totalSiswa??'—','🎓','orange'],['Kelas',data?.totalKelas??'—','🏫','green'],['Mata pelajaran',data?.totalMapel??'—','📚','purple']]
    : [['Kelas',data?.totalKelas??'—','🏫','blue'],['Mata pelajaran',data?.totalMapel??'—','📚','orange'],['Materi belajar',data?.totalMateri??'—','📖','green']]
  const subjects=[
    {name:'Membaca',emoji:'📚',tone:'coral',sub:'Ayo gemar membaca'},
    {name:'Matematika',emoji:'🔢',tone:'mint',sub:'Berhitung itu seru'},
    {name:'Bahasa',emoji:'🔤',tone:'sky',sub:'Kenali kata dan cerita'},
    {name:'Sains',emoji:'🔭',tone:'pink',sub:'Jelajahi dunia'},
    {name:'Latihan',emoji:'🧩',tone:'violet',sub:'Uji kemampuanmu'}
  ]
  const shortcuts=isStudent
    ? [{id:'learning',emoji:'📘',title:'Mulai belajar',desc:'Lanjutkan materi terakhir',tone:'yellow'},{id:'quiz',emoji:'🧠',title:'Quiz',desc:'Kerjakan kuis interaktif',tone:'blue'},{id:'gamification',emoji:'🏆',title:'Prestasi',desc:'Lihat XP dan lencana',tone:'pink'}]
    : [{id:'students',emoji:'🎓',title:'Data siswa',desc:'Kelola peserta didik',tone:'blue'},{id:'classes',emoji:'🏫',title:'Kelas',desc:'Atur kelas belajar',tone:'yellow'},{id:'lessons',emoji:'📚',title:'Materi belajar',desc:'Kelola konten pembelajaran',tone:'green'},{id:'quiz',emoji:'🧠',title:'Quiz',desc:'Kelola dan kerjakan kuis',tone:'pink'},{id:'exams',emoji:'📝',title:'Latihan & ujian',desc:'Buat dan kelola evaluasi',tone:'pink'},{id:'reports',emoji:'📊',title:'Laporan',desc:'Rekap dan cetak hasil',tone:'violet'},{id:'gamification',emoji:'🏅',title:'Prestasi siswa',desc:'Pantau pencapaian',tone:'orange'}]
  return <div className={`dashboard-redesign ${isStudent?'student-dashboard':'admin-dashboard'}`}>
    <div className="dash-heading">
      <div><span className="dash-kicker">{isStudent?'LEARNING ADVENTURE':'PUSAT KENDALI SEKOLAH'}</span>
        <h1>{isStudent?<>Hai, {user.NAMA?.split(' ')[0]||'Juara'}! <span>👋</span></>:<>Dashboard <span>✨</span></>}</h1>
        <p>{isStudent?'Siap untuk petualangan belajar hari ini?':'Pantau aktivitas pembelajaran dan kelola JUARA KELAS dari satu tempat.'}</p>
      </div>
      <button className="dash-refresh" onClick={load}><RefreshCw size={16}/> Perbarui</button>
    </div>
    {error&&<div className="alert">{error}</div>}
    {isStudent ? <>
      <section className="student-hero">
        <div className="hero-spark spark-a">✦</div><div className="hero-spark spark-b">✦</div><div className="hero-spark spark-c">✧</div>
        <div className="student-console">
          <div className="console-top"><span className="console-menu">☰</span><span className="console-pill">✦ PETUALANGAN BELAJAR</span><span className="console-avatar">{(user.NAMA||'S').slice(0,1)}</span></div>
          <div className="console-welcome"><div className="console-mascot">🚀</div><div><b>Kamu hebat, {user.NAMA?.split(' ')[0]||'Juara'}!</b><small>Terus belajar dan kumpulkan bintang hari ini.</small></div><div className="console-rewards"><span>⭐ XP</span><span>🏅 Level</span><span>💎 Poin</span></div></div>
          <div className="console-subject-label">Pilih petualanganmu</div>
          <div className="subject-tiles">{subjects.map((s,i)=><button key={s.name} className={`subject-tile ${s.tone}`} onClick={()=>onNavigate(i===4?'exams':'learning')}><span>{s.emoji}</span><b>{s.name}</b><small>{s.sub}</small></button>)}</div>
        </div>
        <div className="floating-sticker sticker-one">🌟</div><div className="floating-sticker sticker-two">😊</div>
      </section>
      <div className="student-stat-row">
        <div className="student-stat"><span className="stat-emoji">⚡</span><div><small>Total XP</small><b>{loading?'…':(data?.totalXP??0)} XP</b></div></div>
        <div className="student-stat"><span className="stat-emoji">🔥</span><div><small>Semangat belajar</small><b>Terus konsisten!</b></div></div>
        <div className="student-stat"><span className="stat-emoji">🏆</span><div><small>Pencapaian</small><b>Lihat prestasimu</b></div><button onClick={()=>onNavigate('gamification')}>Lihat</button></div>
      </div>
      <div className="dash-section-title"><div><span className="dash-kicker">MULAI SEKARANG</span><h2>Petualangan berikutnya</h2><p>Pilih aktivitas yang ingin kamu lakukan.</p></div></div>
      <div className="activity-grid">{shortcuts.map(s=><button className={`activity-card ${s.tone}`} key={s.id} onClick={()=>onNavigate(s.id)}><span className="activity-emoji">{s.emoji}</span><b>{s.title}</b><small>{s.desc}</small><span className="activity-arrow">→</span></button>)}</div>
    </> : <>
      <div className="admin-welcome-panel"><div><span>OVERVIEW · TAHUN PELAJARAN</span><h2>Selamat bekerja, {user.NAMA?.split(' ')[0]||'Admin'}!</h2><p>Semua aktivitas pembelajaran dalam satu dashboard yang mudah dipantau.</p></div><div className="admin-panel-art">📈<span>✨</span></div></div>
      <div className="admin-stat-grid">{stats.map(([label,value,emoji,tone])=><div className="admin-stat-card" key={label}><div className={`admin-stat-icon ${tone}`}>{emoji}</div><div><small>{label}</small><b>{loading?'…':value}</b><span>Data terkini</span></div><i>↗</i></div>)}</div>
      <div className="dash-section-title"><div><span className="dash-kicker">MANAJEMEN APLIKASI</span><h2>Akses cepat</h2><p>Pilih modul yang ingin dikelola.</p></div></div>
      <div className="admin-shortcut-grid">{shortcuts.map(s=><button className="admin-shortcut" key={s.id} onClick={()=>onNavigate(s.id)}><span className={`shortcut-emoji ${s.tone}`}>{s.emoji}</span><span><b>{s.title}</b><small>{s.desc}</small></span><ChevronRight size={18}/></button>)}</div>
      <div className="admin-bottom-grid"><div className="admin-note-card"><span className="note-icon">💡</span><div><b>Tips pengelolaan</b><p>Pastikan data kelas, mata pelajaran, materi, dan akun siswa selalu diperbarui agar pengalaman belajar berjalan lancar.</p></div></div><div className="admin-note-card blue-note"><span className="note-icon">🛡️</span><div><b>Keamanan akun</b><p>Gunakan akun masing-masing dan periksa akses perangkat secara berkala.</p></div></div></div>
    </>}
  </div>
}



function QuizPage({token,user}) {
  const [subjects,setSubjects]=useState([]),[chapters,setChapters]=useState([])
  const [subjectId,setSubjectId]=useState(''),[chapterId,setChapterId]=useState(''),[difficulty,setDifficulty]=useState('')
  const [questions,setQuestions]=useState([]),[index,setIndex]=useState(0),[selected,setSelected]=useState('')
  const [feedback,setFeedback]=useState(null),[loading,setLoading]=useState(false),[checking,setChecking]=useState(false),[error,setError]=useState('')
  const [score,setScore]=useState(0),[answered,setAnswered]=useState(0),[wrong,setWrong]=useState(0),[streak,setStreak]=useState(0),[finished,setFinished]=useState(false)
  useEffect(()=>{api('getLearningHome',{token}).then(r=>{setSubjects(r.data?.subjects||[]);setChapters(r.data?.chapters||[])}).catch(e=>setError(e.message))},[])
  async function start(){
    setLoading(true);setError('');setQuestions([]);setIndex(0);setSelected('');setFeedback(null);setScore(0);setAnswered(0);setWrong(0);setStreak(0);setFinished(false)
    try{const r=await api('getQuizQuestions',{token,subjectId,chapterId,difficulty,limit:10});setQuestions(r.data||[]);if(!(r.data||[]).length)setError('Belum ada soal pilihan ganda aktif untuk filter ini. Minta guru atau Admin menambahkan soal di Bank Soal.')}
    catch(e){setError(e.message)}finally{setLoading(false)}
  }
  async function check(){
    if(!selected||!questions[index]||feedback)return
    setChecking(true);setError('')
    try{
      const r=await api('checkQuizAnswer',{token,questionId:questions[index].ID_SOAL,answer:selected})
      const result=r.data
      setFeedback(result);setAnswered(v=>v+1)
      if(result.correct){setScore(v=>v+10);setStreak(v=>v+1)}else{setWrong(v=>v+1);setStreak(0)}
    }catch(e){setError(e.message)}finally{setChecking(false)}
  }
  function next(){
    if(index+1>=questions.length){setFinished(true);return}
    setIndex(v=>v+1);setSelected('');setFeedback(null)
  }
  const q=questions[index]
  const pct=questions.length?Math.round((answered/questions.length)*100):0
  const subjectName=subjects.find(s=>String(s.ID_MAPEL)===String(subjectId))?.NAMA_MAPEL||'Semua mata pelajaran'
  if(user.ROLE!=='SISWA') return <div className="quiz-admin-info"><span className="eyebrow green">MODUL QUIZ</span><h1>Quiz Interaktif</h1><p>Quiz merupakan mode latihan adaptif untuk siswa. Guru dan Admin menyiapkan soal melalui Bank Soal, kemudian siswa mengerjakan Quiz di akun masing-masing.</p><button className="primary-btn" onClick={()=>window.dispatchEvent(new CustomEvent('jk-nav',{detail:'questions'}))}>Buka Bank Soal</button></div>
  return <div className="quiz-experience">
    <div className="quiz-page-heading"><div><span className="eyebrow">LATIHAN ADAPTIF</span><h1>Quiz <span>🧠</span></h1><p>Jawab satu soal, pahami kesalahan, lalu lanjutkan tantangan berikutnya.</p></div><div className="quiz-streak">🔥 <b>{streak}</b><small>beruntun</small></div></div>
    {!questions.length&&!loading&&!finished&&<section className="quiz-start-panel">
      <div className="quiz-start-illustration">🧩<span>✨</span></div><div className="quiz-start-content"><h2>Siap mengasah kemampuan?</h2><p>Pilih mata pelajaran dan tingkat kesulitan. Kamu akan mendapatkan hingga 10 soal acak dengan umpan balik langsung.</p>
      <div className="quiz-filters"><label>Mata pelajaran<select value={subjectId} onChange={e=>{setSubjectId(e.target.value);setChapterId('')}}><option value="">Semua mata pelajaran</option>{subjects.map(s=><option key={s.ID_MAPEL} value={s.ID_MAPEL}>{s.NAMA_MAPEL}</option>)}</select></label>
      <label>Bab<select value={chapterId} onChange={e=>setChapterId(e.target.value)}><option value="">Semua bab</option>{chapters.filter(c=>!subjectId||String(c.ID_MAPEL)===String(subjectId)).map(c=><option key={c.ID_BAB} value={c.ID_BAB}>{c.JUDUL_BAB}</option>)}</select></label>
      <label>Tingkat<select value={difficulty} onChange={e=>setDifficulty(e.target.value)}><option value="">Campuran</option><option value="MUDAH">Mudah</option><option value="SEDANG">Sedang</option><option value="SULIT">Sulit</option></select></label></div>
      <button className="quiz-primary-btn" onClick={start} disabled={loading}>{loading?'Menyiapkan soal…':'Mulai Quiz  →'}</button></div>
    </section>}
    {loading&&<div className="quiz-loading">Menyiapkan tantangan untukmu…</div>}
    {error&&<div className="alert">{error}</div>}
    {!!questions.length&&!finished&&q&&<><div className="quiz-progress-top"><div><b>{subjectName}</b><small>Soal {index+1} dari {questions.length}</small></div><strong>{score} poin</strong></div><div className="quiz-progress-track"><span style={{width:`${((index+(feedback?1:0))/questions.length)*100}%`}}/></div>
      <section className="quiz-question-card"><div className="quiz-question-meta"><span>PERTANYAAN {index+1}</span><span>{q.TINGKAT_KESULITAN||'SEDANG'}</span></div><h2>{q.PERTANYAAN}</h2><div className="quiz-answer-grid">{(q.OPTIONS||[]).map((o,i)=><button key={o.LABEL_OPSI} disabled={!!feedback} className={`quiz-answer ${selected===o.LABEL_OPSI?'chosen':''} ${feedback&&o.LABEL_OPSI===feedback.correctAnswer?'right':''} ${feedback&&selected===o.LABEL_OPSI&&!feedback.correct?'wrong':''}`} onClick={()=>setSelected(o.LABEL_OPSI)}><span>{o.LABEL_OPSI}</span>{o.TEKS_OPSI}</button>)}</div>
      {!feedback?<button className="quiz-primary-btn" disabled={!selected||checking} onClick={check}>{checking?'Memeriksa jawaban…':'Periksa jawaban'}</button>:<div className={`quiz-feedback ${feedback.correct?'is-correct':'is-wrong'}`}><b>{feedback.correct?'🎉 '+feedback.message:'💡 '+feedback.message}</b>{!feedback.correct&&<p>Jawaban yang tepat: <strong>{feedback.correctAnswer}</strong></p>}{feedback.explanation?<div className="quiz-explanation"><b>Yuk pahami caranya</b><p>{feedback.explanation}</p></div>:<p className="quiz-explanation">Baca kembali materi terkait di Ruang Belajar, lalu lanjutkan ke soal berikutnya.</p>}<button className="quiz-primary-btn" onClick={next}>{index+1===questions.length?'Lihat hasil':'Soal berikutnya →'}</button></div>}</section>
    </>}
    {finished&&<section className="quiz-result-card"><div className="quiz-result-medal">🏆</div><span className="eyebrow">QUIZ SELESAI</span><h2>Usaha hebat! Terus berlatih.</h2><div className="quiz-result-stats"><div><b>{score}</b><small>Poin</small></div><div><b>{answered}</b><small>Dijawab</small></div><div><b>{wrong}</b><small>Perlu latihan</small></div></div><p>{answered&&wrong===0?'Luar biasa! Semua jawabanmu benar.':wrong?'Pelajari pembahasan soal yang keliru dan coba lagi untuk meningkatkan pemahamanmu.':'Mulai lagi untuk berlatih.'}</p><button className="quiz-primary-btn" onClick={start}>Ulangi Quiz</button></section>}
  </div>
}

function LearningPage({token,user}) {
  const [data,setData]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState(''),[busy,setBusy]=useState('')
  async function load(){setLoading(true);try{const r=await api('getLearningHome',{token});setData(r.data);setError('')}catch(e){setError(e.message)}finally{setLoading(false)}}
  useEffect(()=>{load()},[])
  async function complete(action,id){
    setBusy(id);setError('')
    try { const r=await api(action,{token,id}); await load(); window.alert(r.message || 'Berhasil diperbarui.') }
    catch(e){setError(e.message)} finally{setBusy('')}
  }
  if(loading&&!data) return <div className="learning-loading">Menyiapkan ruang belajar…</div>
  const d=data||{}, progress=d.progress||[], missionProgress=d.missionProgress||[]
  const doneLesson=new Set(progress.filter(x=>x.STATUS==='SELESAI').map(x=>x.ID_MATERI))
  const doneMission=new Set(missionProgress.filter(x=>x.STATUS==='SELESAI').map(x=>x.ID_MISI))
  const subjects=d.subjects||[], chapters=d.chapters||[], lessons=d.lessons||[], missions=d.missions||[], labs=d.labs||[]
  const subjectName=id=>subjects.find(x=>x.ID_MAPEL===id)?.NAMA_MAPEL||'Mata pelajaran'
  const chapterName=id=>chapters.find(x=>x.ID_BAB===id)?.JUDUL_BAB||'Bab pembelajaran'
  const total=lessons.length, completed=doneLesson.size, percent=total?Math.round(completed/total*100):0
  return <div className="learning-page">
    <div className="welcome-row"><div><span className="eyebrow green">TEMPAT KAMU BERTUMBUH</span><h1>Ruang Belajar ✨</h1><p className="muted">Pelajari materi, selesaikan misi, dan kumpulkan pengalaman.</p></div><button className="soft-btn" onClick={load}><RefreshCw size={16}/> Perbarui</button></div>
    {error&&<div className="alert">{error}</div>}
    <div className="learning-summary">
      <div className="learning-xp"><div className="learning-xp-icon"><Trophy/></div><div><small>Total pengalaman</small><strong>{d.totalXP||0} XP</strong></div></div>
      <div className="learning-progress"><div className="progress-head"><b>Progres materi</b><strong>{completed}/{total} selesai · {percent}%</strong></div><div className="progress-track"><span style={{width:percent+'%'}}/></div><small>Terus belajar sedikit demi sedikit setiap hari.</small></div>
    </div>
    <section className="learning-section"><div className="section-heading"><div><h2>Materi belajar</h2><p className="muted">Pilih materi dan tandai selesai setelah dipelajari.</p></div></div>
      <div className="learning-card-grid">{lessons.map((l,i)=>{const done=doneLesson.has(l.ID_MATERI);return <article className="learning-card" key={l.ID_MATERI}><div className="learning-card-top"><span className="learning-chip">{subjectName(chapters.find(c=>c.ID_BAB===l.ID_BAB)?.ID_MAPEL)}</span><span className={done?'status-done':'status-open'}>{done?'Selesai':'Belum selesai'}</span></div><h3>{l.JUDUL_MATERI}</h3><p className="muted">{chapterName(l.ID_BAB)}</p><p>{l.RINGKASAN||'Materi pembelajaran tersedia. Buka konten untuk mulai belajar.'}</p>{l.KONTEN&&<details className="lesson-content"><summary>Baca materi</summary><div>{l.KONTEN}</div></details>}<button className={done?'soft-btn full':'primary-btn full'} disabled={done||busy===l.ID_MATERI} onClick={()=>complete('completeLesson',l.ID_MATERI)}>{done?<><CheckCircle2 size={16}/> Sudah selesai</>:busy===l.ID_MATERI?'Menyimpan…':'Tandai selesai · +10 XP'}</button></article>})}{!lessons.length&&<div className="empty-learning">Belum ada materi aktif. Admin perlu menambahkan bab dan materi terlebih dahulu.</div>}</div>
    </section>
    <section className="learning-section"><div className="section-heading"><div><h2>Misi belajar 🎯</h2><p className="muted">Selesaikan tantangan belajar untuk mendapatkan XP.</p></div></div><div className="learning-card-grid">{missions.map(m=>{const done=doneMission.has(m.ID_MISI);return <article className="learning-card mission-card" key={m.ID_MISI}><div className="learning-card-top"><span className="learning-chip">MISI</span><b className="xp-pill">+{m.XP||0} XP</b></div><h3>{m.JUDUL_MISI}</h3><p>{m.DESKRIPSI}</p><small className="muted">{chapterName(m.ID_BAB)}</small><button className={done?'soft-btn full':'primary-btn full'} disabled={done||busy===m.ID_MISI} onClick={()=>complete('completeMission',m.ID_MISI)}>{done?'Misi selesai':busy===m.ID_MISI?'Menyimpan…':'Tandai misi selesai'}</button></article>})}{!missions.length&&<div className="empty-learning">Belum ada misi yang tersedia.</div>}</div></section>
    <section className="learning-section"><div className="section-heading"><div><h2>Laboratorium 🔬</h2><p className="muted">Aktivitas eksplorasi berdasarkan mata pelajaran.</p></div></div><div className="learning-card-grid">{labs.map(l=><article className="learning-card lab-card" key={l.ID_LAB}><div className="learning-card-top"><span className="learning-chip">{subjectName(l.ID_MAPEL)}</span><FlaskConical size={20}/></div><h3>{l.JUDUL_LAB}</h3><p>{l.DESKRIPSI}</p>{l.KONFIGURASI_JSON&&<details className="lesson-content"><summary>Petunjuk aktivitas</summary><pre>{l.KONFIGURASI_JSON}</pre></details>}</article>)}{!labs.length&&<div className="empty-learning">Belum ada aktivitas laboratorium.</div>}</div></section>
  </div>
}

function FamilyPage({token,user}) {
  const [children,setChildren]=useState([]), [links,setLinks]=useState([]), [codes,setCodes]=useState([]), [users,setUsers]=useState([]), [students,setStudents]=useState([]), [devices,setDevices]=useState([]);
  const [familyUserId,setFamilyUserId]=useState(''),[studentId,setStudentId]=useState(''),[relation,setRelation]=useState('Orang tua'),[code,setCode]=useState(''),[newCode,setNewCode]=useState(''),[kind,setKind]=useState('AKTIVASI'),[count,setCount]=useState(1),[message,setMessage]=useState(''),[error,setError]=useState('');
  async function load(){setError('');try{if(user.ROLE==='ORANG_TUA'){const [r,d]=await Promise.all([api('getParentDashboard',{token}),api('getMyDevices',{token})]);setChildren(r.children||[]);setDevices(d.data||[])}else if(user.ROLE==='ADMIN'){const [l,c,u,s]=await Promise.all([api('getFamilyLinks',{token}),api('getAccessCodes',{token}),api('getUsers',{token}),api('getStudents',{token})]);setLinks(l.data||[]);setCodes(c.data||[]);setUsers((u.data||[]).filter(x=>x.ROLE==='ORANG_TUA'&&x.STATUS==='AKTIF'));setStudents(s.data||[])}}catch(e){setError(e.message)}}
  useEffect(()=>{load()},[])
  async function act(fn,payload){setMessage('');setError('');try{const r=await api(fn,{token,...payload});setMessage(r.message||'Berhasil.');if(r.codes){setNewCode(r.codes.join('\n'))}await load()}catch(e){setError(e.message)}}
  return <div><div className="welcome-row"><div><span className="eyebrow green">AKSES KELUARGA</span><h1>{user.ROLE==='ORANG_TUA'?'Perkembangan Anak':'Pengelolaan Keluarga'}</h1><p className="muted">Pantau pembelajaran, kelola hubungan keluarga, dan perangkat akun.</p></div><button className="soft-btn" onClick={load}><RefreshCw size={16}/> Perbarui</button></div>
    {error&&<div className="alert">{error}</div>}{message&&<div className="info-banner"><div><b>{message}</b></div></div>}
    {user.ROLE==='ORANG_TUA'?<><div className="learning-card-grid">{children.map(c=><article className="learning-card" key={c.ID_SISWA}><span className="learning-chip">{c.KELAS_ID||'Siswa'}</span><h3>{c.NAMA}</h3><p>NIS: {c.NIS||'—'} · Hubungan: {c.RELATION}</p><div className="learning-summary"><div><small>Total XP</small><strong>{c.TOTAL_XP}</strong></div><div><small>Level</small><strong>{c.LEVEL}</strong></div></div><p>Materi selesai: {c.MATERI_SELESAI}/{c.TOTAL_MATERI_DIIKUTI}</p><p>Rata-rata ujian: {c.RATA_RATA_UJIAN==null?'Belum ada hasil':c.RATA_RATA_UJIAN}</p></article>)}{!children.length&&<div className="empty-learning">Belum ada siswa yang dihubungkan ke akun ini. Hubungi administrator sekolah.</div>}</div>
      <section className="learning-section"><h2>Perangkat akun</h2>{devices.map(d=><div className="table-card" key={d.ID_DEVICE} style={{padding:14,marginBottom:8}}><b>{d.DEVICE_NAME||'Perangkat'}</b><p className="muted">Terakhir aktif: {d.LAST_SEEN} · {d.STATUS}</p><button className="text-danger" onClick={()=>act('removeDevice',{id:d.ID_DEVICE})}>Cabut akses</button></div>)}</section>
      <section className="learning-section"><h2>Aktifkan kode akses</h2><div className="form-grid"><input placeholder="Masukkan kode akses" value={code} onChange={e=>setCode(e.target.value)}/><button className="primary-btn" onClick={()=>act('redeemAccessCode',{code})}>Aktifkan kode</button></div></section>
    </>:<>
      <section className="learning-section"><h2>Hubungkan akun orang tua dengan siswa</h2><div className="form-grid"><label>Akun orang tua<select value={familyUserId} onChange={e=>setFamilyUserId(e.target.value)}><option value="">Pilih akun orang tua</option>{users.map(u=><option key={u.ID_USER} value={u.ID_USER}>{u.NAMA} · {u.USERNAME}</option>)}</select></label><label>Siswa<select value={studentId} onChange={e=>setStudentId(e.target.value)}><option value="">Pilih siswa</option>{students.map(s=><option key={s.ID_SISWA} value={s.ID_SISWA}>{s.NAMA} · {s.NIS||s.ID_SISWA}</option>)}</select></label><label>Hubungan<input value={relation} onChange={e=>setRelation(e.target.value)}/></label><button className="primary-btn" onClick={()=>act('linkFamilyStudent',{familyUserId,studentId,relation})}>Hubungkan</button></div></section>
      <section className="learning-section"><h2>Daftar hubungan keluarga</h2><div className="table-card"><div className="table-scroll"><table><thead><tr><th>Orang tua</th><th>Siswa</th><th>Hubungan</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{links.map(x=><tr key={x.ID_LINK}><td>{x.NAMA_ORANG_TUA}</td><td>{x.NAMA_SISWA}</td><td>{x.RELATION}</td><td>{x.STATUS}</td><td><button className="text-danger" onClick={()=>act('removeFamilyLink',{id:x.ID_LINK})}>Nonaktifkan</button></td></tr>)}{!links.length&&<tr><td colSpan="5" className="empty">Belum ada hubungan.</td></tr>}</tbody></table></div></div></section>
      <section className="learning-section"><h2>Buat kode akses</h2><div className="form-grid"><label>Jenis kode<select value={kind} onChange={e=>setKind(e.target.value)}><option value="AKTIVASI">Aktivasi akun</option><option value="KELUARGA">Akses keluarga</option><option value="PERANGKAT">Perangkat</option></select></label><label>Jumlah kode<input type="number" min="1" max="100" value={count} onChange={e=>setCount(e.target.value)}/></label><button className="primary-btn" onClick={()=>act('createAccessCode',{kind,count:Number(count),deviceLimit:3})}>Buat kode</button></div>{newCode&&<textarea readOnly rows="4" value={newCode} style={{width:'100%',marginTop:12}}/>}</section>
      <section className="learning-section"><h2>Riwayat kode akses</h2><div className="table-card"><div className="table-scroll"><table><thead><tr><th>Kode</th><th>Jenis</th><th>Status</th><th>Batas perangkat</th><th>Kedaluwarsa</th></tr></thead><tbody>{codes.map(c=><tr key={c.ID_ACCESS}><td>{c.KODE}</td><td>{c.JENIS_AKSES}</td><td>{c.STATUS}</td><td>{c.DEVICE_LIMIT}</td><td>{c.EXPIRES_AT||'—'}</td></tr>)}</tbody></table></div></div></section>
    </>}
  </div>
}

function ReportsPage({token}) {
  const [data,setData]=useState(null),[classes,setClasses]=useState([]),[classId,setClassId]=useState(''),[examId,setExamId]=useState(''),[error,setError]=useState(''),[loading,setLoading]=useState(false)
  async function load(){setLoading(true);setError('');try{const r=await api('getReports',{token,classId,examId});setData(r)}catch(e){setError(e.message)}finally{setLoading(false)}}
  useEffect(()=>{api('getClasses',{token}).then(r=>setClasses(r.data||[])).catch(()=>{});load()},[])
  function csv(){if(!data)return;const cols=['NIS','NAMA','KELAS','JUMLAH_UJIAN','RATA_RATA','NILAI_TERTINGGI','TOTAL_XP','LEVEL','MATERI_SELESAI','TOTAL_MATERI','MISI_SELESAI'];const q=v=>'"'+String(v??'').replaceAll('"','""')+'"';const text=[cols.join(','),...data.students.map(r=>cols.map(c=>q(r[c])).join(','))].join('\n');const blob=new Blob(['\ufeff'+text],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='rekap-juara-kelas.csv';a.click();URL.revokeObjectURL(url)}
  async function print(){try{await api('logPrint',{token,kind:'REKAP_PEMBELAJARAN',count:data?.students?.length||0})}catch{}window.print()}
  return <div className="reports-page">
    <div className="welcome-row no-print"><div><span className="eyebrow green">LAPORAN AKADEMIK</span><h1>Rekap & Cetak</h1><p className="muted">Ringkasan hasil ujian, aktivitas belajar, XP, dan progres siswa.</p></div><button className="soft-btn" onClick={load}><RefreshCw size={16}/> Perbarui</button></div>
    <div className="report-filters no-print"><label>Kelas<select value={classId} onChange={e=>setClassId(e.target.value)}><option value="">Semua kelas</option>{classes.map(c=><option key={c.ID_KELAS} value={c.ID_KELAS}>{c.NAMA_KELAS}</option>)}</select></label><label>ID ujian (opsional)<input value={examId} onChange={e=>setExamId(e.target.value)} placeholder="Filter ID ujian"/></label><button className="primary-btn" onClick={load} disabled={loading}>{loading?'Memuat…':'Terapkan filter'}</button></div>
    {error&&<div className="alert">{error}</div>}
    {data&&<><div className="report-heading"><div><h2>Rekap Pembelajaran JUARA KELAS</h2><p>Dicetak: {data.generatedAt} · Oleh: {data.generatedBy}</p></div><div className="report-actions no-print"><button className="soft-btn" onClick={csv}><Download size={16}/> Ekspor CSV</button><button className="primary-btn" onClick={print}><Printer size={16}/> Cetak / PDF</button></div></div>
      <div className="stat-grid report-stats">{[['Jumlah siswa',data.summary.totalSiswa],['Sesi ujian selesai',data.summary.totalUjian],['Rata-rata nilai',data.summary.rataRataUjian],['Total XP',data.summary.totalXP],['Misi selesai',data.summary.totalMisiSelesai]].map(([k,v])=><div className="stat-card" key={k}><span>{k}</span><strong>{v}</strong></div>)}</div>
      <div className="table-card report-table"><div className="table-toolbar"><b>Rekap per siswa</b><small>{data.students.length} siswa</small></div><div className="table-scroll"><table><thead><tr>{['NIS','Nama','Kelas','Ujian','Rata-rata','Tertinggi','XP','Level','Materi selesai','Total materi','Misi'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{data.students.map(s=><tr key={s.ID_SISWA}><td>{s.NIS||'-'}</td><td>{s.NAMA}</td><td>{s.KELAS}</td><td>{s.JUMLAH_UJIAN}</td><td>{s.RATA_RATA||'-'}</td><td>{s.NILAI_TERTINGGI||'-'}</td><td>{s.TOTAL_XP}</td><td>{s.LEVEL}</td><td>{s.MATERI_SELESAI}</td><td>{s.TOTAL_MATERI}</td><td>{s.MISI_SELESAI}</td></tr>)}</tbody></table></div></div>
      <div className="table-card report-table"><div className="table-toolbar"><b>Ringkasan per ujian</b></div><div className="table-scroll"><table><thead><tr>{['Nama ujian','Peserta selesai','Rata-rata','Nilai tertinggi'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{data.exams.map(e=><tr key={e.ID_UJIAN}><td>{e.NAMA_UJIAN}</td><td>{e.JUMLAH_PESERTA}</td><td>{e.RATA_RATA||'-'}</td><td>{e.NILAI_TERTINGGI||'-'}</td></tr>)}</tbody></table></div></div>
    </>}
  </div>
}

const config = {
  classes:{action:'getClasses',create:'createClass',update:'updateClass',remove:'deleteClass',id:'ID_KELAS',fields:[['NAMA_KELAS','Nama kelas'],['TINGKAT','Tingkat (1–6)'],['URUTAN','Urutan']]},
  subjects:{action:'getSubjects',create:'createSubject',update:'updateSubject',remove:'deleteSubject',id:'ID_MAPEL',fields:[['NAMA_MAPEL','Nama mata pelajaran'],['DESKRIPSI','Deskripsi']]},
  chapters:{action:'getChapters',create:'createChapter',update:'updateChapter',remove:'deleteChapter',id:'ID_BAB',fields:[['ID_KELAS','ID kelas'],['ID_MAPEL','ID mata pelajaran'],['JUDUL_BAB','Judul bab'],['DESKRIPSI','Deskripsi'],['URUTAN','Urutan']]},
  lessons:{action:'getLessons',create:'createLesson',update:'updateLesson',remove:'deleteLesson',id:'ID_MATERI',fields:[['ID_BAB','ID bab'],['JUDUL_MATERI','Judul materi'],['RINGKASAN','Ringkasan'],['KONTEN','Konten materi'],['JENIS_KONTEN','Jenis konten'],['URUTAN','Urutan']]},
  missions:{action:'getMissions',create:'createMission',update:'updateMission',remove:'deleteMission',id:'ID_MISI',fields:[['ID_BAB','ID bab'],['JUDUL_MISI','Judul misi'],['DESKRIPSI','Deskripsi'],['XP','Hadiah XP']]},
  labs:{action:'getLabs',create:'createLab',update:'updateLab',remove:'deleteLab',id:'ID_LAB',fields:[['ID_MAPEL','ID mata pelajaran'],['JUDUL_LAB','Judul laboratorium'],['DESKRIPSI','Deskripsi'],['KONFIGURASI_JSON','Konfigurasi JSON']]}, 
  students:{action:'getStudents',create:'createStudent',update:'updateStudent',remove:'deleteStudent',id:'ID_SISWA',fields:[['NIS','NIS'],['NISN','NISN'],['NAMA','Nama siswa'],['JK','Jenis kelamin'],['KELAS_ID','ID kelas'],['NAMA_ORANG_TUA','Nama orang tua'],['NO_HP_ORANG_TUA','Nomor HP orang tua']]},
  users:{action:'getUsers',create:'createUser',update:'updateUser',remove:'deleteUser',id:'ID_USER',fields:[['USERNAME','Username'],['PASSWORD','Password (min. 10 karakter)'],['EMAIL','Email'],['NAMA','Nama lengkap'],['ROLE','Peran (ADMIN/GURU/ORANG_TUA/SISWA)'],['NO_HP','Nomor HP']]}
}

function DataPage({page,token,user}) {
  const cfg=config[page], [rows,setRows]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[query,setQuery]=useState(''),[modal,setModal]=useState(false),[form,setForm]=useState({}),[saving,setSaving]=useState(false)
  async function load(){setLoading(true);try{const r=await api(cfg.action,{token});setRows(r.data||[]);setError('')}catch(e){setError(e.message)}finally{setLoading(false)}}
  useEffect(()=>{load()},[page])
  const filtered=useMemo(()=>rows.filter(r=>JSON.stringify(r).toLowerCase().includes(query.toLowerCase())),[rows,query])
  async function save(e){e.preventDefault();setSaving(true);try{const data={...form};if(page==='users'&&!data.PASSWORD)throw new Error('Password wajib diisi saat membuat pengguna.');await api(cfg.create,{token,data});setModal(false);setForm({});await load()}catch(e){setError(e.message)}finally{setSaving(false)}}
  async function remove(row){if(!confirm('Hapus data ini?'))return;try{await api(cfg.remove,{token,id:row[cfg.id]});await load()}catch(e){setError(e.message)}}
  const columns=page==='classes'?['NAMA_KELAS','TINGKAT','STATUS']:page==='subjects'?['NAMA_MAPEL','DESKRIPSI','STATUS']:page==='chapters'?['JUDUL_BAB','ID_KELAS','ID_MAPEL','STATUS']:page==='lessons'?['JUDUL_MATERI','ID_BAB','JENIS_KONTEN','STATUS']:page==='missions'?['JUDUL_MISI','ID_BAB','XP','STATUS']:page==='labs'?['JUDUL_LAB','ID_MAPEL','DESKRIPSI','STATUS']:page==='students'?['NIS','NAMA','JK','KELAS_ID','STATUS']:['USERNAME','NAMA','EMAIL','ROLE','STATUS']
  return <div>
    <div className="welcome-row"><div><span className="eyebrow green">PENGELOLAAN DATA</span><h1>{titleMap[page]}</h1><p className="muted">Tambah dan tinjau data {titleMap[page].toLowerCase()}.</p></div>{user.ROLE==='ADMIN'&&<button className="primary-btn" onClick={()=>{setForm({});setModal(true)}}><Plus size={17}/> Tambah data</button>}</div>
    {error&&<div className="alert">{error}</div>}
    <div className="table-card"><div className="table-toolbar"><div><b>Daftar data</b><small>{filtered.length} data ditemukan</small></div><div className="search-box"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari data..."/></div></div>
      <div className="table-scroll"><table><thead><tr>{columns.map(c=><th key={c}>{c.replaceAll('_',' ')}</th>)}{user.ROLE==='ADMIN'&&<th>Aksi</th>}</tr></thead><tbody>
        {loading?<tr><td colSpan={columns.length+1} className="empty">Memuat data…</td></tr>:filtered.length===0?<tr><td colSpan={columns.length+1} className="empty">Belum ada data.</td></tr>:filtered.map((r,i)=><tr key={r[cfg.id]||i}>{columns.map(c=><td key={c}>{String(r[c]??'—')}</td>)}{user.ROLE==='ADMIN'&&<td><button className="text-danger" onClick={()=>remove(r)}>Hapus</button></td>}</tr>)}
      </tbody></table></div>
    </div>
    {modal&&<div className="modal-backdrop" onClick={()=>setModal(false)}><form className="modal" onClick={e=>e.stopPropagation()} onSubmit={save}><div className="modal-head"><div><b>Tambah {titleMap[page]}</b><small>Lengkapi informasi berikut.</small></div><button type="button" className="icon-btn" onClick={()=>setModal(false)}><X/></button></div>
      <div className="form-grid">{cfg.fields.map(([key,label])=><label key={key}>{label}{key==='KONTEN'?<textarea rows="4" value={form[key]||''} onChange={e=>setForm({...form,[key]:e.target.value})}/>:<input required={!['DESKRIPSI','RINGKASAN','EMAIL','NO_HP','NISN'].includes(key)} type={key==='PASSWORD'?'password':'text'} value={form[key]||''} onChange={e=>setForm({...form,[key]:e.target.value})}/>}</label>)}</div>
      {page==='users'&&<p className="form-hint">Password disimpan sebagai hash, bukan teks biasa. Pilih peran dengan benar.</p>}
      <div className="modal-actions"><button type="button" className="soft-btn" onClick={()=>setModal(false)}>Batal</button><button className="primary-btn" disabled={saving}>{saving?'Menyimpan…':'Simpan data'}</button></div>
    </form></div>}
  </div>
}
