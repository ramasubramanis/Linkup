import { useEffect, useMemo, useState } from 'react';
import {
  Activity, ArrowRight, Bell, BookOpen, BriefcaseBusiness, Building2, Check,
  ChevronDown, Compass, GraduationCap, Heart, LayoutDashboard, LogOut, Menu,
  MessageCircle, MoreHorizontal, Plus, Search, ShieldCheck, Sparkles, Users,
  X, Eye, EyeOff, UserRound, Settings, Megaphone, CalendarDays, FileText
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
type Role = 'student' | 'professor' | 'staff' | 'admin';
type User = { _id: string; fullName: string; role: Role; email?: string; registrationNumber?: string; department?: string; degree?: string; yearOfStudy?: string; collegeName?: string; designation?: string; status?: string; };
type Post = { _id: string; body: string; category: string; likes: string[]; comments: any[]; author: { fullName: string; role: Role; department?: string }; createdAt: string; status?: string };

async function api(path: string, token?: string, options: RequestInit = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Request failed');
  return data;
}

function App() {
  const [token, setToken] = useState(localStorage.getItem('linkup_token') || '');
  const [user, setUser] = useState<User | null>(null);
  const [route, setRoute] = useState(location.pathname.startsWith('/admin') ? 'admin' : 'user');
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [role, setRole] = useState<Role>('student');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const onPop = () => setRoute(location.pathname.startsWith('/admin') ? 'admin' : 'user');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (!token) { setUser(null); return; }
    api('/auth/me', token).then(d => setUser(d.user)).catch(() => {
      localStorage.removeItem('linkup_token'); setToken(''); setUser(null);
    });
  }, [token]);

  const navigate = (to: string) => {
    history.pushState({}, '', to);
    setRoute(to.startsWith('/admin') ? 'admin' : 'user');
    setMode('login'); setError(''); setNotice('');
  };
  const logout = () => {
    localStorage.removeItem('linkup_token'); setToken(''); setUser(null);
    navigate(route === 'admin' ? '/admin' : '/');
  };

  async function submitAuth(form: FormData) {
    setLoading(true); setError(''); setNotice('');
    try {
      let path = '';
      let payload: any = {};
      if (route === 'admin') {
        path = mode === 'signup' ? '/auth/admin/signup' : '/auth/admin/login';
        payload = Object.fromEntries(form.entries());
      } else if (mode === 'signup') {
        path = '/auth/signup'; payload = { ...Object.fromEntries(form.entries()), role };
      } else {
        path = '/auth/login'; payload = { identifier: form.get('identifier'), password: form.get('password'), role };
      }
      const data = await api(path, undefined, { method: 'POST', body: JSON.stringify(payload) });
      if (data.token) {
        localStorage.setItem('linkup_token', data.token); setToken(data.token); setUser(data.user);
      } else {
        setNotice(data.message || 'Registration submitted for verification.');
        setMode('login');
      }
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  if (token && user) {
    if (user.role === 'admin') return <AdminApp user={user} token={token} onLogout={logout} />;
    return <CommunityApp user={user} token={token} onLogout={logout} />;
  }

  return <AuthPage route={route} mode={mode} setMode={setMode} role={role} setRole={setRole}
    onSubmit={submitAuth} loading={loading} error={error} notice={notice} navigate={navigate} />;
}

function Brand() {
  return <div className="brand"><div className="brand-mark"><Sparkles size={20}/></div><span>linkup<span className="brand-dot">.</span></span></div>;
}

function AuthPage({ route, mode, setMode, role, setRole, onSubmit, loading, error, notice, navigate }: any) {
  const admin = route === 'admin';
  const [showPassword, setShowPassword] = useState(false);
  return <main className="auth-shell">
    <div className="auth-orb orb-one"/><div className="auth-orb orb-two"/>
    <header className="auth-top"><Brand/><button className="text-button" onClick={() => navigate(admin ? '/' : '/admin')}>{admin ? 'University portal' : 'Admin portal'} <ArrowRight size={15}/></button></header>
    <section className="auth-layout">
      <div className="auth-story">
        <div className="eyebrow"><span className="pulse"/> THE UNIVERSITY NETWORK</div>
        <h1>Where your<br/><span>campus connects.</span></h1>
        <p className="lead">A shared space for ideas, research, opportunity and the people shaping tomorrow.</p>
        <div className="story-points">
          <div><Users/><span><b>One community</b><small>Students, professors and university staff together.</small></span></div>
          <div><BookOpen/><span><b>Knowledge in motion</b><small>Share projects, research and campus updates.</small></span></div>
          <div><ShieldCheck/><span><b>Trusted access</b><small>Role-aware accounts with university verification.</small></span></div>
        </div>
        <div className="auth-footnote">A university community, built around connection.</div>
      </div>
      <div className="auth-card glass">
        <div className="card-kicker">{admin ? 'RESTRICTED ACCESS' : 'WELCOME TO YOUR COMMUNITY'}</div>
        <h2>{mode === 'login' ? 'Sign in' : 'Create your account'}</h2>
        <p className="muted">{admin ? 'Central authority workspace' : 'Your university network starts here'}</p>
        {!admin && <div className="role-tabs">
          {(['student','professor','staff'] as Role[]).map(r => <button key={r} className={role === r ? 'active' : ''} onClick={() => setRole(r)}>{r === 'staff' ? 'Staff' : r[0].toUpperCase()+r.slice(1)}</button>)}
        </div>}
        {error && <div className="alert error">{error}</div>}
        {notice && <div className="alert success">{notice}</div>}
        <form onSubmit={e => { e.preventDefault(); onSubmit(new FormData(e.currentTarget)); }}>
          {mode === 'signup' && <>
            <Field label="Full name" name="fullName" placeholder="Your full name" required/>
            <Field label={admin ? 'Admin email' : 'University email'} name="email" type="email" placeholder="name@university.edu" required/>
            {!admin && role === 'student' && <>
              <Field label="University registration number" name="registrationNumber" placeholder="e.g. 24UCS001" required/>
              <div className="form-grid">
                <SelectField label="Degree" name="degree" options={['BCA','B.Sc','B.Com','BBA','BA','MCA','M.Sc','M.Com','MBA','PhD','Other']}/>
                <SelectField label="Year of study" name="yearOfStudy" options={['1st Year','2nd Year','3rd Year','4th Year','Final Year','Research Scholar']}/>
              </div>
              <Field label="College name" name="collegeName" placeholder="College / institution" required/>
              <Field label="Department" name="department" placeholder="e.g. Computer Science" required/>
            </>}
            {!admin && role !== 'student' && <>
              <Field label="Department" name="department" placeholder="e.g. Computer Science" required/>
              <Field label="Designation" name="designation" placeholder={role === 'professor' ? 'Assistant Professor' : 'Administrative Officer'} required/>
            </>}
            {admin && <Field label="Private invitation code" name="inviteCode" placeholder="Provided by the platform owner" required/>}
          </>}
          {mode === 'login' && <Field label={admin || role !== 'student' ? 'Email address' : 'University registration number'} name="identifier" type={admin || role !== 'student' ? 'email' : 'text'} placeholder={admin || role !== 'student' ? 'name@university.edu' : 'Enter your registration number'} required/>}
          <div className="password-wrap"><Field label="Password" name="password" type={showPassword ? 'text' : 'password'} placeholder={mode === 'signup' ? 'At least 8 characters' : 'Enter your password'} required minLength={8}/><button type="button" className="password-eye" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div>
          {mode === 'signup' && <label className="check-row"><input type="checkbox" required/><span>I agree to the university community guidelines and privacy notice.</span></label>}
          {mode === 'login' && <div className="form-meta"><span>Secure sign-in</span><span className="tiny-lock"><ShieldCheck size={13}/> Protected session</span></div>}
          <button className="primary-button full" disabled={loading}>{loading ? 'Please wait…' : mode === 'login' ? 'Sign in securely' : admin ? 'Request admin access' : 'Create account'} <ArrowRight size={17}/></button>
        </form>
        <div className="auth-switch">{mode === 'login' ? 'New to LINKUP?' : 'Already registered?'} <button onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>{mode === 'login' ? 'Create account' : 'Sign in'}</button></div>
        {!admin && <div className="auth-bottom-note">Student accounts use registration numbers. Professor and staff accounts use official email addresses. New accounts require approval.</div>}
        {admin && <div className="auth-bottom-note">Admin sign-up is invitation-only. Never share your invitation code.</div>}
      </div>
    </section>
    <footer className="auth-footer"><span>© {new Date().getFullYear()} LINKUP University Network</span><span>Connection • Knowledge • Opportunity</span></footer>
  </main>;
}

function Field({ label, name, type='text', placeholder='', required=false, minLength }: any) {
  return <label className="field"><span>{label}</span><input name={name} type={type} placeholder={placeholder} required={required} minLength={minLength}/></label>;
}
function SelectField({ label, name, options }: any) {
  return <label className="field"><span>{label}</span><select name={name} required defaultValue=""><option value="" disabled>Select</option>{options.map((o: string) => <option key={o}>{o}</option>)}</select></label>;
}

function Shell({ user, onLogout, children, admin=false }: any) {
  const [mobile, setMobile] = useState(false);
  const [active, setActive] = useState('Home');
  const items = admin ? [
    ['Overview',LayoutDashboard],['People',Users],['Moderation',ShieldCheck],['Activity',Activity]
  ] : [
    ['Home',LayoutDashboard],['Discover',Compass],['Messages',MessageCircle],['Events',CalendarDays],['Opportunities',BriefcaseBusiness]
  ];
  return <div className="app-shell">
    <header className="app-header"><button className="mobile-menu" onClick={() => setMobile(!mobile)}><Menu/></button><Brand/><div className="global-search"><Search size={17}/><input placeholder={admin ? 'Search people, roles, records…' : 'Search people, posts, opportunities…'}/><kbd>⌘ K</kbd></div><div className="header-actions"><button className="icon-button"><Bell size={19}/><i/></button><div className="mini-avatar">{initials(user.fullName)}</div><div className="header-user"><b>{user.fullName}</b><small>{roleLabel(user.role)}</small></div><button className="icon-button" onClick={onLogout} title="Sign out"><LogOut size={18}/></button></div></header>
    <div className="app-body">
      <aside className={`sidebar ${mobile ? 'show' : ''}`}><div className="side-profile"><div className="large-avatar">{initials(user.fullName)}</div><b>{user.fullName}</b><small>{user.department || 'University community'}</small><span className="role-pill">{roleLabel(user.role)}</span></div><div className="side-label">{admin ? 'CONTROL CENTER' : 'YOUR WORKSPACE'}</div><nav>{items.map(([label, Icon]: any) => <button key={label} className={active === label ? 'selected' : ''} onClick={() => {setActive(label);setMobile(false);}}><Icon size={18}/>{label}{label === 'Messages' && <span className="nav-count">3</span>}</button>)}</nav><div className="sidebar-bottom"><div className="help-card"><Sparkles size={17}/><b>{admin ? 'Platform health' : 'Make connections matter'}</b><small>{admin ? 'Review pending accounts and reports.' : 'Share your next idea with the community.'}</small></div><button className="side-settings"><Settings size={17}/> Settings</button></div></aside>
      <main className="main-content">{children}</main>
      <aside className="right-rail"><div className="rail-card"><div className="rail-title">Your university</div><div className="university-art"><Building2 size={26}/><span>UNIVERSITY<br/>COMMUNITY</span></div><b>One campus. Many perspectives.</b><p>Discover people, exchange knowledge and build something meaningful together.</p><div className="rail-stat"><span>Community status</span><b><i className="online-dot"/> Connected</b></div></div><div className="rail-card"><div className="rail-title">Quick links</div><a><Megaphone size={16}/> Announcements</a><a><CalendarDays size={16}/> Campus calendar</a><a><FileText size={16}/> Community guidelines</a></div><div className="rail-footer">Privacy · Guidelines · Help<br/>LINKUP © {new Date().getFullYear()}</div></aside>
    </div>
  </div>;
}
function initials(name='U') { return name.split(' ').map((x: string) => x[0]).slice(0,2).join('').toUpperCase(); }
function roleLabel(role: Role) { return ({student:'Student',professor:'Professor',staff:'University Staff',admin:'Super Admin'} as any)[role]; }

function CommunityApp({ user, token, onLogout }: any) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('Community');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function load() { try { const d = await api('/posts', token); setPosts(d.posts); } catch(e:any) { setError(e.message); } }
  useEffect(() => { load(); }, []);
  async function createPost() {
    if (!body.trim()) return;
    setBusy(true); setError('');
    try { await api('/posts', token, { method:'POST', body:JSON.stringify({body,category}) }); setBody(''); await load(); }
    catch(e:any) { setError(e.message); } finally { setBusy(false); }
  }
  async function like(id: string) { try { await api(`/posts/${id}/like`, token, {method:'POST'}); await load(); } catch(e:any) {setError(e.message);} }
  return <Shell user={user} onLogout={onLogout}>
    <div className="welcome-row"><div><div className="eyebrow">YOUR UNIVERSITY, IN ONE PLACE</div><h1>Good to see you, {user.fullName.split(' ')[0]}.</h1><p>Explore what's happening across your university community.</p></div><button className="soft-button"><Sparkles size={16}/> Community highlights</button></div>
    <div className="stat-strip"><div><span>YOUR ROLE</span><b>{roleLabel(user.role)}</b></div><div><span>DEPARTMENT</span><b>{user.department || 'Not set'}</b></div><div><span>NETWORK</span><b>University-wide</b></div></div>
    <div className="feed-layout"><section className="feed-column">
      <div className="composer glass"><div className="composer-top"><div className="large-avatar">{initials(user.fullName)}</div><button className="composer-input" onClick={() => document.getElementById('post-body')?.focus()}>Share an idea, update or achievement…</button></div><textarea id="post-body" value={body} onChange={e=>setBody(e.target.value)} placeholder="What's happening in your university community?"/><div className="composer-bottom"><select value={category} onChange={e=>setCategory(e.target.value)}><option>Community</option><option>Academic</option><option>Project</option><option>Career</option>{['professor','staff'].includes(user.role) && <option>Announcement</option>}</select><button className="primary-button compact" onClick={createPost} disabled={busy || !body.trim()}><Plus size={16}/> {busy?'Posting…':'Publish post'}</button></div></div>
      {error && <div className="alert error">{error}</div>}
      <div className="feed-heading"><h2>Community feed</h2><button className="filter-button">Latest <ChevronDown size={15}/></button></div>
      {posts.length === 0 && <div className="empty-state glass"><div className="empty-icon"><MessageCircle/></div><h3>Your community starts here</h3><p>Share the first update, project or idea with your university.</p></div>}
      {posts.map(post=><article className="post-card glass" key={post._id}><div className="post-head"><div className="large-avatar">{initials(post.author?.fullName || 'U')}</div><div className="post-author"><b>{post.author?.fullName || 'University member'}</b><small>{roleLabel(post.author?.role || 'student')} · {post.author?.department || 'University'} · {new Date(post.createdAt).toLocaleDateString()}</small></div><span className="category-tag">{post.category}</span><button className="more-button"><MoreHorizontal/></button></div><p className="post-body">{post.body}</p><div className="post-meta"><span>{post.likes?.length || 0} appreciations</span><span>{post.comments?.length || 0} comments</span></div><div className="post-actions"><button onClick={()=>like(post._id)}><Heart size={17}/> Appreciate</button><button><MessageCircle size={17}/> Comment</button><button><ArrowRight size={17}/> Share</button></div></article>)}
    </section><aside className="feed-side"><div className="mini-card glass"><div className="rail-title">Your profile</div><div className="profile-completion"><div className="completion-ring">72%</div><div><b>Build your presence</b><small>Add skills and a short bio to help people discover you.</small></div></div><button className="link-button">Complete profile <ArrowRight size={15}/></button></div><div className="mini-card glass"><div className="rail-title">Trending on campus</div><div className="trend"><span>#</span><div><b>Research & innovation</b><small>Academic conversations</small></div></div><div className="trend"><span>#</span><div><b>Student projects</b><small>Ideas in progress</small></div></div><div className="trend"><span>#</span><div><b>Career readiness</b><small>Opportunities and skills</small></div></div></div></aside></div>
  </Shell>;
}

function AdminApp({ user, token, onLogout }: any) {
  const [stats, setStats] = useState<any>({});
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [tab, setTab] = useState('Overview');
  const [filter, setFilter] = useState('pending');
  const [error, setError] = useState('');
  async function load() {
    try {
      const [a,b,c] = await Promise.all([api('/admin/overview',token),api(`/admin/users?status=${filter}`,token),api('/admin/posts',token)]);
      setStats(a.stats); setUsers(b.users); setPosts(c.posts);
    } catch(e:any) {setError(e.message);}
  }
  useEffect(()=>{load();},[filter]);
  async function setStatus(id:string,status:string) { try {await api(`/admin/users/${id}/status`,token,{method:'PATCH',body:JSON.stringify({status})});await load();}catch(e:any){setError(e.message);} }
  async function moderate(id:string,status:string) { try {await api(`/admin/posts/${id}/status`,token,{method:'PATCH',body:JSON.stringify({status})});await load();}catch(e:any){setError(e.message);} }
  return <Shell user={user} onLogout={onLogout} admin>
    <div className="welcome-row"><div><div className="eyebrow">CENTRAL AUTHORITY · CONTROL CENTER</div><h1>Platform overview</h1><p>Manage university access, community standards and platform health.</p></div><div className="admin-status"><i className="online-dot"/> Super Admin session</div></div>
    {error && <div className="alert error">{error}</div>}
    <div className="admin-tabs">{['Overview','People','Moderation','Activity'].map(t=><button className={tab===t?'active':''} onClick={()=>setTab(t)} key={t}>{t}</button>)}</div>
    {tab==='Overview' && <>
      <div className="admin-stats">
        <Metric label="Students" value={stats.students||0} icon={<GraduationCap/>}/>
        <Metric label="Professors" value={stats.professors||0} icon={<BookOpen/>}/>
        <Metric label="University staff" value={stats.staff||0} icon={<Users/>}/>
        <Metric label="Pending approval" value={stats.pending||0} icon={<Activity/>}/>
      </div>
      <div className="admin-grid"><div className="admin-panel glass"><h3>Access review</h3><p>Review new university accounts before they enter the community.</p><div className="review-row"><div className="review-icon"><ShieldCheck/></div><div><b>{stats.pending||0} accounts need attention</b><small>Pending verification</small></div><button className="primary-button compact" onClick={()=>setTab('People')}>Review <ArrowRight size={15}/></button></div></div><div className="admin-panel glass"><h3>Platform snapshot</h3><div className="snapshot-line"><span>Published and hidden posts</span><b>{stats.posts||0}</b></div><div className="snapshot-line"><span>Suspended accounts</span><b>{stats.suspended||0}</b></div><div className="snapshot-line"><span>Access model</span><b>Role-based</b></div></div></div>
    </>}
    {tab==='People' && <div className="admin-panel glass"><div className="panel-heading"><div><h3>University accounts</h3><p>Approve or suspend students, professors and staff.</p></div><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="pending">Pending</option><option value="active">Active</option><option value="suspended">Suspended</option></select></div><div className="table-wrap"><table><thead><tr><th>Member</th><th>Role</th><th>Department</th><th>Status</th><th>Action</th></tr></thead><tbody>{users.map(u=><tr key={u._id}><td><b>{u.fullName}</b><small>{u.email || u.registrationNumber}</small></td><td>{roleLabel(u.role)}</td><td>{u.department||'—'}</td><td><span className={`status ${u.status}`}>{u.status}</span></td><td>{u.status==='pending'?<button className="table-action approve" onClick={()=>setStatus(u._id,'active')}><Check size={14}/> Approve</button>:u.status==='active'?<button className="table-action suspend" onClick={()=>setStatus(u._id,'suspended')}>Suspend</button>:<button className="table-action approve" onClick={()=>setStatus(u._id,'active')}>Reactivate</button>}</td></tr>)}</tbody></table>{users.length===0&&<div className="empty-table">No accounts in this filter.</div>}</div></div>}
    {tab==='Moderation' && <div className="admin-panel glass"><h3>Community moderation</h3><p>Hide content that violates community guidelines.</p>{posts.map(p=><div className="moderation-row" key={p._id}><div><b>{p.author?.fullName || 'Member'} · {p.category}</b><p>{p.body}</p><small>{p.status}</small></div><button className="table-action suspend" onClick={()=>moderate(p._id,p.status==='hidden'?'published':'hidden')}>{p.status==='hidden'?'Restore':'Hide post'}</button></div>)}</div>}
    {tab==='Activity' && <div className="admin-panel glass"><h3>Platform activity</h3><p>At-a-glance platform records.</p><div className="snapshot-line"><span>Total posts</span><b>{stats.posts||0}</b></div><div className="snapshot-line"><span>Pending users</span><b>{stats.pending||0}</b></div><div className="snapshot-line"><span>Suspended users</span><b>{stats.suspended||0}</b></div></div>}
  </Shell>;
}
function Metric({label,value,icon}:any){return <div className="metric glass"><div className="metric-icon">{icon}</div><span>{label}</span><b>{value.toLocaleString()}</b><small>Current records</small></div>}

export default App;
