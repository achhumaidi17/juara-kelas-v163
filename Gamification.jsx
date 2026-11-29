import React,{useEffect,useState} from 'react'
import {api} from './api'
import {Trophy,Medal,RefreshCw,Star} from 'lucide-react'

export default function GamificationPage({token}) {
  const [board,setBoard]=useState({rows:[],myRank:null})
  const [achievements,setAchievements]=useState([])
  const [error,setError]=useState('')
  const [loading,setLoading]=useState(true)
  async function load(){
    setLoading(true)
    try{
      const [b,a]=await Promise.all([
        api('getLeaderboard',{token}),
        api('getAchievements',{token})
      ])
      setBoard(b.data||{rows:[],myRank:null})
      setAchievements(a.data||[])
      setError('')
    }catch(e){setError(e.message)}
    finally{setLoading(false)}
  }
  useEffect(()=>{load()},[])
  return <div className="gamification-page">
    <div className="welcome-row">
      <div><span className="eyebrow green">APRESIASI PERKEMBANGAN</span><h1>Prestasi & Peringkat 🏆</h1><p className="muted">Belajar konsisten, kumpulkan XP, dan raih lencana.</p></div>
      <button className="soft-btn" onClick={load}><RefreshCw size={16}/> Perbarui</button>
    </div>
    {error&&<div className="alert">{error}</div>}
    <div className="learning-summary">
      <div className="learning-xp"><div className="learning-xp-icon"><Trophy/></div><div><small>Peringkat saya</small><strong>{board.myRank?`#${board.myRank}`:'—'}</strong></div></div>
      <div className="learning-progress"><b>Aturan level</b><p className="muted">Setiap 100 XP meningkatkan level satu tingkat. XP diperoleh dari menyelesaikan materi dan misi belajar.</p></div>
    </div>
    <section className="learning-section">
      <div className="section-heading"><div><h2><Trophy size={20}/> Papan peringkat</h2><p className="muted">Urutan berdasarkan total XP, kemudian rata-rata nilai ujian.</p></div></div>
      <div className="table-card"><div className="table-scroll"><table><thead><tr><th>Rank</th><th>Nama siswa</th><th>Kelas</th><th>Level</th><th>Total XP</th><th>Rata-rata nilai</th></tr></thead><tbody>
        {loading?<tr><td colSpan="6" className="empty">Memuat peringkat…</td></tr>:(board.rows||[]).map(r=><tr key={r.ID_SISWA}><td>{r.RANK===1?'🥇':r.RANK===2?'🥈':r.RANK===3?'🥉':`#${r.RANK}`}</td><td><b>{r.NAMA}</b></td><td>{r.KELAS_ID||'—'}</td><td>{r.LEVEL}</td><td>{r.XP}</td><td>{r.RATA_RATA_NILAI||'—'}</td></tr>)}
        {!loading&&!(board.rows||[]).length&&<tr><td colSpan="6" className="empty">Belum ada data siswa yang terhubung dengan akun.</td></tr>}
      </tbody></table></div></div>
    </section>
    <section className="learning-section">
      <div className="section-heading"><div><h2><Medal size={20}/> Lencana prestasi</h2><p className="muted">Lencana akan diberikan otomatis saat target tercapai.</p></div></div>
      <div className="learning-card-grid">
        {achievements.map(a=><article className="learning-card achievement-card" key={a.ID_ACHIEVEMENT}><div className="learning-card-top"><span className="learning-chip">TERBUKA</span><Star size={21}/></div><h3>{a.NAMA_PRESTASI}</h3><p>{a.DESKRIPSI}</p><small className="muted">{a.DIPEROLEH_AT}</small></article>)}
        {!achievements.length&&<div className="empty-learning">Belum ada lencana. Selesaikan materi dan misi untuk mulai mengumpulkannya.</div>}
      </div>
    </section>
  </div>
}
