import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import { motion } from 'framer-motion';
import {
  CalendarDays,
  ClipboardList,
  ShieldCheck,
  Star,
  BarChart3,
  Users,
  Lock,
  Send,
  Search,
  Trophy,
  Sparkles,
  LogOut,
  KeyRound,
  HeartHandshake,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import './styles.css';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabaseReady = Boolean(supabaseUrl && supabaseAnonKey);
const supabase = supabaseReady ? createClient(supabaseUrl, supabaseAnonKey) : null;

const sports = [
  'バスケット',
  'バレーボール',
  '走り方講座',
  'タグラグビー',
  'アクロバット',
  'フットサル',
  'ドッジボール',
  'バドミントン',
  'ダンス',
  '卓球',
  'クライミング',
  'イベント',
];

const sportTheme = {
  バスケット: ['#fb923c', '#f59e0b'],
  バレーボール: ['#38bdf8', '#3b82f6'],
  走り方講座: ['#a3e635', '#22c55e'],
  タグラグビー: ['#f87171', '#e11d48'],
  アクロバット: ['#e879f9', '#8b5cf6'],
  フットサル: ['#34d399', '#14b8a6'],
  ドッジボール: ['#fde047', '#f97316'],
  バドミントン: ['#22d3ee', '#0ea5e9'],
  ダンス: ['#f472b6', '#d946ef'],
  卓球: ['#818cf8', '#8b5cf6'],
  クライミング: ['#a8a29e', '#475569'],
  イベント: ['#fb7185', '#f97316'],
};

const reviewItems = [
  { key: 'fun', label: '子どもが楽しそうだった', low: '楽しめていなさそう', high: 'とても楽しそう' },
  { key: 'understandable', label: '練習内容がわかりやすかった', low: 'わかりにくい', high: 'とてもわかりやすい' },
  { key: 'staff', label: 'スタッフの声かけ・雰囲気が良かった', low: '不安・不満がある', high: 'とても良かった' },
  { key: 'safety', label: '安全に配慮されていた', low: '不安がある', high: '安心できた' },
  { key: 'again', label: 'また参加させたいと思った', low: '思わない', high: '強く思う' },
];

const emptyScores = () => reviewItems.reduce((acc, item) => ({ ...acc, [item.key]: 3 }), {});

function todayString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function scoreAverage(scores) {
  const values = Object.values(scores || {}).map(Number).filter(Number.isFinite);
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : NaN;
}

function formatAverage(value) {
  return Number.isFinite(value) ? value.toFixed(2) : '-';
}

function navigate(path) {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new Event('popstate'));
}

function RatingInput({ value, onChange }) {
  return (
    <div className="rating-row">
      {[1, 2, 3, 4, 5].map((score) => (
        <button key={score} type="button" onClick={() => onChange(score)} className={`rating-btn ${value === score ? 'selected' : ''}`}>
          {score}
        </button>
      ))}
    </div>
  );
}

function ParentReviewForm() {
  const [date, setDate] = useState(todayString());
  const [sport, setSport] = useState('バスケット');
  const [childName, setChildName] = useState('');
  const [parentName, setParentName] = useState('');
  const [comment, setComment] = useState('');
  const [scores, setScores] = useState(emptyScores);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [saving, setSaving] = useState(false);
  const colors = sportTheme[sport] || sportTheme['イベント'];

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setStatus({ type: '', message: '' });

    if (!supabaseReady) {
      setSaving(false);
      setStatus({ type: 'error', message: 'Supabaseの環境変数が未設定です。公開前にVercelで設定してください。' });
      return;
    }

    const payload = {
      practice_date: date,
      sport,
      child_name: childName.trim() || null,
      parent_name: parentName.trim() || null,
      fun: scores.fun,
      understandable: scores.understandable,
      staff: scores.staff,
      safety: scores.safety,
      again: scores.again,
      comment: comment.trim() || null,
    };

    const { error } = await supabase.from('reviews').insert(payload);
    setSaving(false);

    if (error) {
      setStatus({ type: 'error', message: `送信に失敗しました：${error.message}` });
      return;
    }

    setStatus({ type: 'success', message: 'レビューを送信しました。ご協力ありがとうございます！' });
    setChildName('');
    setParentName('');
    setComment('');
    setScores(emptyScores());
  }

  return (
    <section className="card form-card">
      <div className="form-hero" style={{ background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})` }}>
        <div className="bubble bubble-a" />
        <div className="bubble bubble-b" />
        <div className="hero-title-row">
          <div className="hero-icon"><ClipboardList /></div>
          <div>
            <p>保護者用レビュー</p>
            <h2>今日の練習、どうでしたか？</h2>
          </div>
        </div>
        <p className="hero-text">参加した日を選んで、競技を選択してください。回答結果は管理者だけが確認します。</p>
      </div>

      <form onSubmit={handleSubmit} className="form-body">
        {status.message && <div className={`notice ${status.type}`}>{status.message}</div>}
        {!supabaseReady && (
          <div className="notice error"><AlertTriangle size={18} /> Supabase未接続です。Vercelの環境変数を設定すると本番保存できます。</div>
        )}

        <div className="grid two">
          <label className="field">
            <span><CalendarDays size={16} />参加した日</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </label>
          <label className="field">
            <span><Trophy size={16} />競技</span>
            <select value={sport} onChange={(e) => setSport(e.target.value)} required>
              {sports.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
        </div>

        <div className="grid two">
          <label className="field">
            <span>お子さまの名前 任意</span>
            <input value={childName} onChange={(e) => setChildName(e.target.value)} placeholder="例：なな" />
          </label>
          <label className="field">
            <span>保護者名 任意</span>
            <input value={parentName} onChange={(e) => setParentName(e.target.value)} placeholder="未記入なら匿名" />
          </label>
        </div>

        <div className="sport-grid">
          {sports.map((item) => {
            const c = sportTheme[item] || sportTheme['イベント'];
            return (
              <button key={item} type="button" onClick={() => setSport(item)} className={`sport-chip ${sport === item ? 'active' : ''}`} style={sport === item ? { background: `linear-gradient(135deg, ${c[0]}, ${c[1]})` } : {}}>
                {item}
              </button>
            );
          })}
        </div>

        <div className="review-list">
          {reviewItems.map((item, index) => (
            <div className="review-item" key={item.key}>
              <div className="review-heading">
                <strong><span>{index + 1}</span>{item.label}</strong>
                <small>1：{item.low} / 5：{item.high}</small>
              </div>
              <RatingInput value={scores[item.key]} onChange={(score) => setScores((prev) => ({ ...prev, [item.key]: score }))} />
            </div>
          ))}
        </div>

        <label className="field">
          <span>良かった点・気になった点 任意</span>
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="例：初めてでも入りやすそうでした / 待ち時間が少し長そうでした" />
        </label>

        <button className="submit-btn" type="submit" disabled={saving} style={{ background: `linear-gradient(90deg, ${colors[0]}, ${colors[1]})` }}>
          {saving ? <Loader2 className="spin" /> : <Send />} レビューを送信する
        </button>
      </form>
    </section>
  );
}

function AdminLogin({ onLoggedIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();
    setLoading(true);
    setError('');

    if (!supabaseReady) {
      setLoading(false);
      setError('Supabaseの環境変数が未設定です。Vercelで設定してください。');
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError('ログインできませんでした。メールアドレスかパスワードを確認してください。');
      return;
    }
    onLoggedIn();
  }

  return (
    <section className="card login-card">
      <div className="login-hero">
        <div className="hero-icon"><KeyRound /></div>
        <p>管理者専用</p>
        <h2>レビュー集計を見るにはログイン</h2>
        <p className="hero-text">保護者用URLからは管理画面に入れません。レビュー結果は管理者ログイン後のみ表示されます。</p>
      </div>
      <form onSubmit={handleLogin} className="form-body">
        {error && <div className="notice error">{error}</div>}
        <label className="field"><span>メールアドレス</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="admin@example.com" /></label>
        <label className="field"><span>パスワード</span><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="管理者パスワード" /></label>
        <button className="admin-submit" type="submit" disabled={loading}>{loading ? <Loader2 className="spin" /> : <Lock />} 管理画面にログイン</button>
      </form>
    </section>
  );
}

function AdminDashboard({ onLogout }) {
  const [reviews, setReviews] = useState([]);
  const [filterDate, setFilterDate] = useState('');
  const [filterSport, setFilterSport] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadReviews(); }, []);

  async function loadReviews() {
    setLoading(true);
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .order('practice_date', { ascending: false })
      .order('created_at', { ascending: false });
    setLoading(false);
    if (!error) setReviews(data || []);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    onLogout();
  }

  const normalized = reviews.map((r) => ({
    id: r.id,
    date: r.practice_date,
    sport: r.sport,
    childName: r.child_name || '未記入',
    parentName: r.parent_name || '匿名',
    comment: r.comment || '',
    createdAt: r.created_at ? new Date(r.created_at).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }) : '-',
    scores: { fun: r.fun, understandable: r.understandable, staff: r.staff, safety: r.safety, again: r.again },
  }));

  const filtered = useMemo(() => normalized.filter((review) => {
    const matchDate = !filterDate || review.date === filterDate;
    const matchSport = !filterSport || review.sport === filterSport;
    const text = `${review.childName} ${review.parentName} ${review.comment}`.toLowerCase();
    const matchSearch = !search || text.includes(search.toLowerCase());
    return matchDate && matchSport && matchSearch;
  }), [normalized, filterDate, filterSport, search]);

  const averages = useMemo(() => {
    const result = {};
    reviewItems.forEach((item) => {
      const values = filtered.map((r) => Number(r.scores[item.key])).filter(Number.isFinite);
      result[item.key] = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : NaN;
    });
    const totalValues = filtered.flatMap((r) => Object.values(r.scores).map(Number)).filter(Number.isFinite);
    result.total = totalValues.length ? totalValues.reduce((sum, value) => sum + value, 0) / totalValues.length : NaN;
    return result;
  }, [filtered]);

  const lowReviews = filtered.filter((review) => scoreAverage(review.scores) < 3.5);

  return (
    <section className="card admin-card">
      <div className="admin-hero">
        <div className="admin-title">
          <div className="hero-icon"><Lock /></div>
          <div><p>管理者用 非公開</p><h2>レビュー集計ダッシュボード</h2></div>
        </div>
        <button className="logout" onClick={handleLogout}><LogOut size={18} />ログアウト</button>
      </div>
      <div className="admin-body">
        <div className="filters">
          <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} />
          <select value={filterSport} onChange={(e) => setFilterSport(e.target.value)}><option value="">すべての競技</option>{sports.map((item) => <option key={item}>{item}</option>)}</select>
          <div className="search-box"><Search size={18} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="名前・コメント検索" /></div>
          <button className="refresh" onClick={loadReviews}>再読み込み</button>
        </div>

        {loading ? <div className="loading"><Loader2 className="spin" /> 読み込み中...</div> : null}

        <div className="summary-grid">
          <SummaryCard color="blue" icon={<Users />} label="回答数" value={`${filtered.length}件`} />
          <SummaryCard color="orange" icon={<Star />} label="総合平均" value={formatAverage(averages.total)} />
          <SummaryCard color="rose" icon={<BarChart3 />} label="低評価件数" value={`${lowReviews.length}件`} />
          <SummaryCard color="green" icon={<ShieldCheck />} label="閲覧権限" value="管理者のみ" />
        </div>

        <div className="analysis-grid">
          <div className="panel">
            <h3><BarChart3 size={20} />項目別平均</h3>
            {reviewItems.map((item, index) => {
              const width = Number.isFinite(averages[item.key]) ? (averages[item.key] / 5) * 100 : 0;
              return <div className="bar-row" key={item.key}><div><b>{item.label}</b><span>{formatAverage(averages[item.key])}</span></div><div className="bar-bg"><div className={`bar bar-${index}`} style={{ width: `${width}%` }} /></div></div>;
            })}
          </div>
          <div className="panel warn">
            <h3><HeartHandshake size={20} />改善が必要そうなレビュー</h3>
            {lowReviews.length === 0 ? <p className="empty">低評価レビューはありません。</p> : lowReviews.map((r) => <div className="low-card" key={r.id}><strong>{r.childName}<span>{formatAverage(scoreAverage(r.scores))}</span></strong><p>{r.comment || 'コメントなし'}</p></div>)}
          </div>
        </div>

        <div className="table-wrap">
          <div className="table-head"><h3>個別レビュー一覧</h3><span>{filterDate || '全日程'} / {filterSport || '全競技'}</span></div>
          <div className="scroll">
            <table>
              <thead><tr><th>日時</th><th>競技</th><th>子ども</th><th>保護者</th>{reviewItems.map((item) => <th key={item.key}>{item.label.replace('子どもが', '').replace('スタッフの', '')}</th>)}<th>平均</th><th>コメント</th></tr></thead>
              <tbody>
                {filtered.map((r) => {
                  const c = sportTheme[r.sport] || sportTheme['イベント'];
                  return <tr key={r.id}><td>{r.date}<br /><small>{r.createdAt}</small></td><td><span className="sport-badge" style={{ background: `linear-gradient(90deg, ${c[0]}, ${c[1]})` }}>{r.sport}</span></td><td>{r.childName}</td><td>{r.parentName}</td>{reviewItems.map((item) => <td key={item.key}><b>{r.scores[item.key]}</b></td>)}<td><b>{formatAverage(scoreAverage(r.scores))}</b></td><td className="comment-cell">{r.comment || '-'}</td></tr>;
                })}
                {filtered.length === 0 && <tr><td colSpan="12" className="empty-cell">該当するレビューはありません。</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

function SummaryCard({ icon, label, value, color }) {
  return <div className="summary-card"><div className={`summary-icon ${color}`}>{icon}</div><p>{label}</p><strong>{value}</strong></div>;
}

function StepCard({ color, icon, step, title, text }) {
  return <div className="step-card"><div className={`step-icon ${color}`}>{icon}</div><p>{step}</p><strong>{title}</strong><span>{text}</span></div>;
}

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [session, setSession] = useState(null);
  const isAdminPath = path.startsWith('/admin');

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (!supabaseReady) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => setSession(newSession));
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <div className="app-shell">
      <div className="container">
        <motion.header initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="top-card">
          <div className="brand-block">
            <div className="brand-pill"><Sparkles size={18} /> Sowers Sports Club</div>
            <h1>練習レビューアプリ</h1>
            <p>保護者は参加日と競技を選んで1〜5点レビュー。管理者はログイン後だけ、練習ごとの個別評価と平均評価を確認できます。</p>
          </div>
          <div className="nav-buttons">
            <button className={!isAdminPath ? 'active parent' : ''} onClick={() => navigate('/review')}>保護者画面</button>
            <button className={isAdminPath ? 'active admin' : ''} onClick={() => navigate('/admin')}>管理者ログイン</button>
          </div>
        </motion.header>

        <div className="steps">
          <StepCard color="orange" icon={<CalendarDays />} step="Step 1" title="参加日を選ぶ" text="カレンダーから練習に参加した日をタップします。" />
          <StepCard color="blue" icon={<Trophy />} step="Step 2" title="競技を選ぶ" text="12種類の競技・イベントから選択できます。" />
          <StepCard color="green" icon={<Star />} step="Step 3" title="1〜5でレビュー" text="結果は管理者だけが見られます。" />
        </div>

        <main>
          {!isAdminPath ? <ParentReviewForm /> : session ? <AdminDashboard onLogout={() => setSession(null)} /> : <AdminLogin onLoggedIn={() => navigate('/admin')} />}
        </main>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
