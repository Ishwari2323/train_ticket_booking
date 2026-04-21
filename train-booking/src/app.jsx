import { useState, createContext, useContext } from 'react';
import './style.css';

// ═══════════════════════════════════════════════════════════════
//  CONTEXT
// ═══════════════════════════════════════════════════════════════
const BookingContext = createContext(null);

function BookingProvider({ children }) {
  const [user, setUser] = useState(null);
  const [searchParams, setSearchParams] = useState({
    from: '', to: '',
    date: new Date().toISOString().split('T')[0],
    travelClass: 'ALL', quota: 'GENERAL',
  });
  const [selectedTrain, setSelectedTrain] = useState(null);
  const [seatSelection, setSeatSelection] = useState({ classType: null, passengers: 1, berthPreference: 'No Preference' });

  const login  = (username) => setUser({ username, name: username });
  const logout = () => {
    setUser(null); setSelectedTrain(null);
    setSeatSelection({ classType: null, passengers: 1, berthPreference: 'No Preference' });
    setSearchParams({ from: '', to: '', date: new Date().toISOString().split('T')[0], travelClass: 'ALL', quota: 'GENERAL' });
  };

  return (
    <BookingContext.Provider value={{ user, login, logout, searchParams, setSearchParams, selectedTrain, setSelectedTrain, seatSelection, setSeatSelection }}>
      {children}
    </BookingContext.Provider>
  );
}

function useBooking() { return useContext(BookingContext); }

// ═══════════════════════════════════════════════════════════════
//  DATA / HELPERS
// ═══════════════════════════════════════════════════════════════
const TRAINS = [
  { id:'T001', number:'12951', name:'Rajdhani Express',       type:'superfast', departure:'16:35', arrival:'08:15', duration:'15h 40m', stops:5,  days:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], classes:[{code:'1A',name:'First AC',price:4560,available:12,status:'AVL'},{code:'2A',name:'Second AC',price:2680,available:34,status:'AVL'},{code:'3A',name:'Third AC',price:1865,available:0,status:'WL 14'},{code:'SL',name:'Sleeper',price:720,available:98,status:'AVL'}] },
  { id:'T002', number:'12953', name:'August Kranti Rajdhani', type:'superfast', departure:'17:40', arrival:'10:55', duration:'17h 15m', stops:6,  days:['Mon','Thu'],                               classes:[{code:'1A',name:'First AC',price:4890,available:4,status:'AVL'},{code:'2A',name:'Second AC',price:2870,available:21,status:'AVL'},{code:'3A',name:'Third AC',price:1960,available:63,status:'AVL'}] },
  { id:'T003', number:'12903', name:'Golden Temple Mail',     type:'express',   departure:'21:20', arrival:'21:35', duration:'24h 15m', stops:12, days:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], classes:[{code:'2A',name:'Second AC',price:2210,available:8,status:'AVL'},{code:'3A',name:'Third AC',price:1520,available:45,status:'AVL'},{code:'SL',name:'Sleeper',price:570,available:0,status:'WL 3'}] },
  { id:'T004', number:'12259', name:'Duronto Express',        type:'superfast', departure:'11:05', arrival:'11:25', duration:'24h 20m', stops:2,  days:['Tue','Thu','Sat'],                         classes:[{code:'1A',name:'First AC',price:5120,available:6,status:'AVL'},{code:'2A',name:'Second AC',price:2950,available:18,status:'AVL'},{code:'3A',name:'Third AC',price:1990,available:72,status:'AVL'}] },
  { id:'T005', number:'11077', name:'Jhelum Express',         type:'express',   departure:'18:10', arrival:'23:55', duration:'29h 45m', stops:18, days:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], classes:[{code:'3A',name:'Third AC',price:1680,available:28,status:'AVL'},{code:'SL',name:'Sleeper',price:610,available:0,status:'WL 22'},{code:'2S',name:'2nd Sitting',price:285,available:200,status:'AVL'}] },
];

const CLASS_INFO = {
  '1A':{ name:'First AC',    desc:'Air-conditioned, private cabins with 2 berths',     icon:'' },
  '2A':{ name:'Second AC',   desc:'Air-conditioned, 4-berth open bays with curtains',  icon:'' },
  '3A':{ name:'Third AC',    desc:'Air-conditioned, 6-berth open bays',                icon:'' },
  'SL':{ name:'Sleeper',     desc:'Non-AC, 6-berth compartments, most economical',     icon:'' },
  '2S':{ name:'2nd Sitting', desc:'Non-AC day journey seating',                        icon:'' },
};

const BERTH_OPTIONS  = ['Lower','Middle','Upper','Side Lower','Side Upper','No Preference'];
const QUOTA_OPTIONS  = ['GENERAL','LADIES','TATKAL','PREMIUM TATKAL','DEFENCE','DIVYAANG'];
const CLASS_OPTIONS  = ['ALL','1A','2A','3A','SL','2S','CC'];
const DAY_NAMES      = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const DAYS_SHORT     = ['M','T','W','T','F','S','S'];

const generatePNR = () => {
  const L='ABCDEFGHJKLMNPQRSTUVWXYZ', N='0123456789';
  return [...Array(3)].map(()=>L[Math.floor(Math.random()*L.length)]).join('')+[...Array(7)].map(()=>N[Math.floor(Math.random()*N.length)]).join('');
};
const formatDate = d => d ? new Date(d).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) : '';
const formatDay  = d => d ? new Date(d).toLocaleDateString('en-IN',{weekday:'long'}) : '';

// ═══════════════════════════════════════════════════════════════
//  BACKGROUND
// ═══════════════════════════════════════════════════════════════
function Background() {
  return (
    <div className="bg-pattern" aria-hidden="true">
      <svg style={{position:'absolute',inset:0,width:'100%',height:'100%',opacity:0.3}} xmlns="http://www.w3.org/2000/svg">
        <defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="#dde4f0" strokeWidth="0.8"/></pattern></defs>
        <rect width="100%" height="100%" fill="url(#grid)"/>
      </svg>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  LOGIN
// ═══════════════════════════════════════════════════════════════
function Login() {
  const { login } = useBooking();
  const [form, setForm]       = useState({ username:'', password:'' });
  const [showPwd, setShowPwd] = useState(false);
  const [otp, setOtp]         = useState(false);
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = e => { setForm(f=>({...f,[e.target.name]:e.target.value})); setError(''); };
  const handleSignIn = () => {
    if (!form.username.trim()) { setError('Please enter your User Name.'); return; }
    if (!form.password.trim()) { setError('Please enter your Password.'); return; }
    if (form.password.length < 4) { setError('Password must be at least 4 characters.'); return; }
    setLoading(true);
    setTimeout(() => { setLoading(false); login(form.username.trim()); }, 1200);
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="login-hero">
          <div className="hero-badge"> India's Largest Booking Platform</div>
          <h1>Book Your<br/><span>Train Tickets</span><br/>Instantly</h1>
          <p>Experience seamless train reservations across India. Book tickets, check PNR status, and manage your journeys all in one place.</p>
          <div className="login-stats">
            <div className="stat-item"><div className="num">14M+</div><div className="label">Daily Users</div></div>
            <div className="stat-item"><div className="num">8000+</div><div className="label">Trains</div></div>
            <div className="stat-item"><div className="num">7000+</div><div className="label">Stations</div></div>
          </div>
        </div>
      </div>
      <div className="login-right">
        <div className="login-card">
          <h2>Login</h2>
          <p className="subtitle">Sign in to book your journey</p>
          {error && <div className="error-msg"> {error}</div>}
          <div className="form-group">
            <label>User Name</label>
            <div className="input-wrapper">
              <input type="text" name="username" value={form.username} onChange={handleChange} placeholder="Enter your username" style={{paddingLeft:'1rem'}} onKeyDown={e=>e.key==='Enter'&&handleSignIn()}/>
            </div>
          </div>
          <div className="form-group">
            <label>Password</label>
            <div className="input-wrapper">
              <input type={showPwd?'text':'password'} name="password" value={form.password} onChange={handleChange} placeholder="Enter your password" style={{paddingLeft:'1rem',paddingRight:'2.75rem'}} onKeyDown={e=>e.key==='Enter'&&handleSignIn()}/>
              <button className="eye-btn" onClick={()=>setShowPwd(v=>!v)} type="button">{showPwd?'Deaf':'Blind'}</button>
            </div>
          </div>
          <span className="forgot-link">Forgot Account Details?</span>
          <div className="checkbox-row">
            <input type="checkbox" id="otp-check" checked={otp} onChange={e=>setOtp(e.target.checked)}/>
            <label htmlFor="otp-check">Visually impaired users may select this option to receive OTP instead of CAPTCHA</label>
          </div>
          <button className="btn-primary" onClick={handleSignIn} disabled={loading}>{loading?' Signing In...':'Sign In'}</button>
          <div className="login-divider">or</div>
          <div className="login-bottom-btns">
            <button className="btn-secondary">Register</button>
            <button className="btn-secondary">Agent Login</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  BOOKING / SEARCH
// ═══════════════════════════════════════════════════════════════
function TrainCard({ train, onBook }) {
  return (
    <div className="train-card" onClick={()=>onBook(train)}>
      <div className="train-header">
        <div>
          <div className="train-name">{train.name}</div>
          <div className="train-number">#{train.number}</div>
        </div>
        <span className={`train-badge badge-${train.type}`}>{train.type==='superfast'?'⚡ Superfast':'🚆 Express'}</span>
      </div>
      <div className="train-timing">
        <div className="time-block">
          <div className="time">{train.departure}</div>
          <div className="station">{train.from.name}</div>
        </div>
        <div className="journey-line">
          <div className="journey-duration">{train.duration}</div>
          <div className="journey-track"/>
          <div className="journey-stops">{train.stops} stops</div>
        </div>
        <div className="time-block" style={{textAlign:'right'}}>
          <div className="time">{train.arrival}</div>
          <div className="station">{train.to.name}</div>
        </div>
      </div>
      <div className="train-classes">
        {train.classes.map(cls=>(
          <div key={cls.code} className="class-tag">
            <div style={{fontFamily:'Rajdhani,sans-serif',fontSize:'0.9rem',fontWeight:700}}>{cls.code}</div>
            <div className="class-name">{cls.name}</div>
            <div style={{fontFamily:'Rajdhani,sans-serif',fontSize:'0.85rem',fontWeight:700,color:'var(--navy)'}}>Rs.{cls.price}</div>
            <div className={`avail ${cls.status.startsWith('WL')?'waiting':''}`}>{cls.status.startsWith('AVL')?`${cls.available} Avail`:cls.status}</div>
          </div>
        ))}
      </div>
      <div className="train-footer">
        <div className="train-days">
          {DAY_NAMES.map((d,i)=><div key={d} className={`day-dot ${train.days.includes(d)?'active':''}`}>{DAYS_SHORT[i]}</div>)}
        </div>
        <button className="book-btn" onClick={e=>{e.stopPropagation();onBook(train);}}>Book Now →</button>
      </div>
    </div>
  );
}

function Booking({ onSelectTrain }) {
  const { searchParams, setSearchParams } = useBooking();
  const [trains, setTrains]     = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const today = new Date().toISOString().split('T')[0];

  const handleSearch = () => {
    if (!searchParams.from.trim()) { setError('Please enter From station.'); return; }
    if (!searchParams.to.trim())   { setError('Please enter To station.');   return; }
    if (searchParams.from.trim().toLowerCase()===searchParams.to.trim().toLowerCase()) { setError('From and To cannot be the same.'); return; }
    setError(''); setLoading(true);
    setTimeout(() => {
      setTrains(TRAINS.map(t=>({...t,from:{name:searchParams.from},to:{name:searchParams.to}})));
      setSearched(true); setLoading(false);
    }, 1000);
  };

  return (
    <div className="booking-page">
      <h2 className="section-title">Book <span>Train Tickets</span></h2>
      <p className="section-subtitle">Search from 8000+ trains across India</p>
      <div className="search-card">
        {error && <div className="error-msg" style={{marginBottom:'1rem'}}> {error}</div>}
        <div className="search-row">
          <div className="form-field">
            <label> From Station</label>
            <input type="text" placeholder="e.g. Mumbai, PUNE, NDLS" value={searchParams.from} onChange={e=>setSearchParams(p=>({...p,from:e.target.value}))}/>
          </div>
          <button className="swap-btn" onClick={()=>setSearchParams(p=>({...p,from:p.to,to:p.from}))}>⇄</button>
          <div className="form-field">
            <label> To Station</label>
            <input type="text" placeholder="e.g. Delhi, CSTM, HWH" value={searchParams.to} onChange={e=>setSearchParams(p=>({...p,to:e.target.value}))}/>
          </div>
        </div>
        <div className="search-bottom-row">
          <div className="form-field">
            <label> Date of Journey</label>
            <input type="date" value={searchParams.date} min={today} onChange={e=>setSearchParams(p=>({...p,date:e.target.value}))}/>
          </div>
          <div className="form-field">
            <label> Travel Class</label>
            <select value={searchParams.travelClass} onChange={e=>setSearchParams(p=>({...p,travelClass:e.target.value}))}>
              {CLASS_OPTIONS.map(c=><option key={c}>{c}</option>)}
            </select>
          </div>
          <button className="search-btn" onClick={handleSearch}> Search Trains</button>
        </div>
        <div style={{marginTop:'1rem',display:'flex',gap:'0.5rem',flexWrap:'wrap'}}>
          {QUOTA_OPTIONS.map(q=>(
            <label key={q} style={{display:'flex',alignItems:'center',gap:'0.35rem',cursor:'pointer',fontSize:'0.8rem',fontWeight:600,color:searchParams.quota===q?'var(--navy)':'var(--gray-500)'}}>
              <input type="radio" name="quota" value={q} checked={searchParams.quota===q} onChange={()=>setSearchParams(p=>({...p,quota:q}))} style={{accentColor:'var(--navy)'}}/>
              {q}
            </label>
          ))}
        </div>
      </div>

      {loading && (
        <div className="loading-spinner"><div className="spinner"/><div className="loading-text">Searching trains...</div></div>
      )}
      {searched && !loading && (
        <>
          <div className="results-header">
            <h3 style={{fontFamily:'Rajdhani,sans-serif',fontSize:'1.3rem',fontWeight:700,color:'var(--navy-dark)',textTransform:'uppercase'}}>
              {searchParams.from} → {searchParams.to}
              <span style={{fontSize:'0.85rem',fontWeight:600,color:'var(--gray-500)',fontFamily:'Nunito,sans-serif',textTransform:'none',marginLeft:'0.75rem'}}>{formatDate(searchParams.date)}</span>
            </h3>
            <div className="results-count"><span>{trains.length}</span> Trains Found</div>
          </div>
          {trains.map(train=><TrainCard key={train.id} train={train} onBook={onSelectTrain}/>)}
        </>
      )}
      {!searched && !loading && (
        <div className="empty-state"><div className="empty-icon"></div><p>Enter journey details above and click "Search Trains"</p></div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  SEATS
// ═══════════════════════════════════════════════════════════════
function Seats({ onProceed, onBack }) {
  const { selectedTrain, seatSelection, setSeatSelection, searchParams } = useBooking();
  if (!selectedTrain) return null;

  const { classType, passengers, berthPreference } = seatSelection;
  const selClass  = selectedTrain.classes.find(c=>c.code===classType);
  const basePrice = selClass ? selClass.price : 0;
  const svcFee    = 35 * passengers;
  const gst       = Math.round(basePrice * passengers * 0.05);
  const total     = basePrice * passengers + svcFee + gst;

  return (
    <div className="seats-page">
      <div className="info-banner">
        <div className="journey-info">
          <h3>{selectedTrain.name} <span style={{fontWeight:400,fontSize:'0.85rem',opacity:0.7}}>#{selectedTrain.number}</span></h3>
          <p>{formatDate(searchParams.date)} • Quota: {searchParams.quota}</p>
        </div>
        <div className="journey-route">
          <span>{searchParams.from}</span><span className="arrow">→</span><span>{searchParams.to}</span>
          <span style={{opacity:0.6,fontWeight:400,fontSize:'0.9rem'}}>{selectedTrain.departure} – {selectedTrain.arrival}</span>
        </div>
      </div>

      <h2 className="section-title" style={{marginBottom:'0.4rem'}}>Select <span>Class</span></h2>
      <p className="section-subtitle">Choose your preferred travel class</p>

      <div className="seats-grid">
        {selectedTrain.classes.map(cls=>{
          const info=CLASS_INFO[cls.code]||{name:cls.name,desc:'',icon:'💺'};
          const isWL=cls.status.startsWith('WL');
          return (
            <div key={cls.code} className={`seat-class-card ${classType===cls.code?'selected':''}`} onClick={()=>setSeatSelection(s=>({...s,classType:cls.code}))}>
              <div style={{display:'flex',alignItems:'center',gap:'0.5rem',marginBottom:'0.75rem'}}>
                <span style={{fontSize:'1.5rem'}}>{info.icon}</span>
                <div><div className="seat-class-name">{cls.code} – {info.name}</div><div className="seat-class-desc">{info.desc}</div></div>
              </div>
              <div className="seat-price">Rs.{cls.price.toLocaleString('en-IN')} <span>/ person</span></div>
              <div className={`seat-availability ${isWL?'avail-orange':'avail-green'}`}>{isWL?` ${cls.status}`:` ${cls.available} Available`}</div>
            </div>
          );
        })}
      </div>

      <div className="passengers-section">
        <h3>Passenger Details</h3>
        <div className="passenger-counter">
          <button className="counter-btn" onClick={()=>setSeatSelection(s=>({...s,passengers:Math.max(1,s.passengers-1)}))}>−</button>
          <div className="counter-val">{passengers}</div>
          <button className="counter-btn" onClick={()=>setSeatSelection(s=>({...s,passengers:Math.min(6,s.passengers+1)}))}>+</button>
          <div className="counter-label">Passenger{passengers>1?'s':''} <span style={{fontSize:'0.78rem',color:'var(--gray-300)'}}>(Max 6)</span></div>
        </div>
        {classType && ['SL','2A','3A','1A'].includes(classType) && (
          <div className="berth-prefs">
            <h4>Berth Preference</h4>
            <div className="berth-options">
              {BERTH_OPTIONS.map(b=><button key={b} className={`berth-chip ${berthPreference===b?'selected':''}`} onClick={()=>setSeatSelection(s=>({...s,berthPreference:b}))}>{b}</button>)}
            </div>
          </div>
        )}
      </div>

      <div className="price-summary-card">
        <h3>Fare Summary</h3>
        <div className="price-row"><span className="label">Base Fare ({classType||'---'} x {passengers})</span><span>Rs.{(basePrice*passengers).toLocaleString('en-IN')}</span></div>
        <div className="price-row"><span className="label">Reservation + Service Fee</span><span>Rs.{svcFee}</span></div>
        <div className="price-row"><span className="label">GST (5%)</span><span>Rs.{gst.toLocaleString('en-IN')}</span></div>
        <div className="price-row total"><span className="label">Total Payable</span><span>Rs.{total.toLocaleString('en-IN')}</span></div>
      </div>

      <button className="proceed-btn" disabled={!classType} onClick={()=>classType&&onProceed(total)}>
        {!classType?'Please Select a Class to Continue':`Proceed to Book — Rs.${total.toLocaleString('en-IN')}`}
      </button>
      <button onClick={onBack} style={{width:'100%',marginTop:'0.75rem',background:'none',border:'none',cursor:'pointer',color:'var(--gray-500)',fontWeight:600,fontSize:'0.9rem',padding:'0.5rem'}}>
        ← Back to Train List
      </button>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  CONFIRMATION
// ═══════════════════════════════════════════════════════════════
function Confirmation({ totalFare, onNewBooking }) {
  const { selectedTrain, seatSelection, searchParams, user } = useBooking();
  const [pnr] = useState(generatePNR);

  const selClass  = selectedTrain?.classes.find(c=>c.code===seatSelection.classType);
  const classInfo = CLASS_INFO[seatSelection.classType]||{name:seatSelection.classType};

  const seats = Array.from({length:seatSelection.passengers},(_,i)=>({
    name:   i===0?(user?.name||'Passenger'):`Co-Passenger ${i+1}`,
    age:    25+i*5, gender:i%2===0?'M':'F',
    berth:  seatSelection.berthPreference==='No Preference'?['Lower','Middle','Upper'][i%3]:seatSelection.berthPreference,
    seat:   `B${Math.floor(Math.random()*8)+1}/${40+i}`,
    status: 'CNF',
  }));

  return (
    <div className="confirmation-page">
      <div className="success-banner">
        <div className="success-icon">✓</div>
        <h2>Booking Confirmed!</h2>
        <p>Your ticket has been booked successfully. Check your email for details.</p>
      </div>

      <div className="ticket">
        <div className="ticket-header">
          <div className="irctc-logo">IR<span>CTC</span><div style={{fontSize:'0.72rem',opacity:0.6,fontWeight:400,fontFamily:'Nunito,sans-serif',letterSpacing:0}}>Indian Railway Catering and Tourism</div></div>
          <div className="pnr-block"><div className="pnr-label">PNR Number</div><div className="pnr-num">{pnr}</div></div>
        </div>
        <div className="ticket-body">
          <div className="ticket-route">
            <div className="station-block">
              <div className="station-name">{searchParams.from?.substring(0,6).toUpperCase()}</div>
              <div className="station-city">{searchParams.from}</div>
              <div className="depart-time">{selectedTrain?.departure}</div>
              <div className="depart-date">{formatDay(searchParams.date)}, {formatDate(searchParams.date)}</div>
            </div>
            <div className="route-middle">
              <div className="train-icon"></div>
              <div className="dotted-line"/>
              <div className="duration">{selectedTrain?.duration}</div>
              <div className="dotted-line"/>
            </div>
            <div className="station-block right">
              <div className="station-name">{searchParams.to?.substring(0,6).toUpperCase()}</div>
              <div className="station-city">{searchParams.to}</div>
              <div className="depart-time">{selectedTrain?.arrival}</div>
              <div className="depart-date">{formatDay(searchParams.date)}, {formatDate(searchParams.date)}</div>
            </div>
          </div>
          <hr className="ticket-divider"/>
          <div className="ticket-details-grid">
            <div className="detail-item"><div className="detail-label">Train</div><div className="detail-val">{selectedTrain?.name}</div></div>
            <div className="detail-item"><div className="detail-label">Train No.</div><div className="detail-val">{selectedTrain?.number}</div></div>
            <div className="detail-item"><div className="detail-label">Class</div><div className="detail-val">{seatSelection.classType} - {classInfo.name}</div></div>
            <div className="detail-item"><div className="detail-label">Quota</div><div className="detail-val">{searchParams.quota}</div></div>
          </div>
          <hr className="ticket-divider"/>
          <table className="passenger-table">
            <thead><tr><th>#</th><th>Name</th><th>Age</th><th>Gender</th><th>Berth</th><th>Seat</th><th>Status</th></tr></thead>
            <tbody>
              {seats.map((s,i)=>(
                <tr key={i}>
                  <td>{i+1}</td><td style={{fontWeight:700}}>{s.name}</td><td>{s.age}</td><td>{s.gender}</td>
                  <td>{s.berth}</td><td style={{fontFamily:'Rajdhani,sans-serif',fontWeight:700}}>{s.seat}</td>
                  <td style={{color:'var(--success)',fontWeight:700}}>{s.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <hr className="ticket-divider"/>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1rem'}}>
            <div>
              <div className="detail-item" style={{marginBottom:'0.5rem'}}><div className="detail-label">Booked By</div><div className="detail-val">{user?.name?.toUpperCase()}</div></div>
              <div className="detail-item"><div className="detail-label">Transaction ID</div><div className="detail-val" style={{fontSize:'0.85rem'}}>TXN{Date.now().toString().slice(-10)}</div></div>
            </div>
            {selClass&&(
              <div>
                <div style={{fontSize:'0.78rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'0.5px',color:'var(--gray-500)',marginBottom:'0.4rem'}}>Fare Breakdown</div>
                <div style={{display:'flex',justifyContent:'space-between',fontSize:'0.85rem',marginBottom:'0.2rem'}}><span style={{color:'var(--gray-500)'}}>Base (x{seatSelection.passengers})</span><span style={{fontWeight:700}}>Rs.{(selClass.price*seatSelection.passengers).toLocaleString('en-IN')}</span></div>
                <div style={{display:'flex',justifyContent:'space-between',fontSize:'0.85rem',marginBottom:'0.2rem'}}><span style={{color:'var(--gray-500)'}}>Reservation</span><span style={{fontWeight:700}}>Rs.{35*seatSelection.passengers}</span></div>
                <div style={{display:'flex',justifyContent:'space-between',fontSize:'0.85rem'}}><span style={{color:'var(--gray-500)'}}>GST (5%)</span><span style={{fontWeight:700}}>Rs.{Math.round(selClass.price*seatSelection.passengers*0.05)}</span></div>
              </div>
            )}
          </div>
        </div>
        <div className="ticket-footer">
          <div className="total-fare"><div className="fare-label">Total Fare Paid</div><div className="fare-amount">Rs.{totalFare?.toLocaleString('en-IN')}</div></div>
          <div className="status-badge">✓ Booking Confirmed</div>
        </div>
      </div>

      <div className="action-btns">
        <button className="btn-outline" onClick={()=>window.print&&window.print()}> Print Ticket</button>
        <button className="btn-outline"> Email Ticket</button>
        <button className="btn-home" onClick={onNewBooking}> New Booking</button>
      </div>
      <div style={{marginTop:'1rem',padding:'1rem',background:'#fefce8',border:'1px solid #fde68a',borderRadius:'10px',fontSize:'0.82rem',color:'#92400e',lineHeight:1.6}}>
        Important: Please carry a valid photo ID proof during journey. This ticket is valid only with a government-issued ID.
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  STEPS BAR + HEADER + ROOT
// ═══════════════════════════════════════════════════════════════
const STEPS = [{id:'search',label:'Search'},{id:'seats',label:'Seats'},{id:'confirm',label:'Confirm'}];

function StepsBar({ currentStep }) {
  const idx = STEPS.findIndex(s=>s.id===currentStep);
  return (
    <div className="steps-bar">
      {STEPS.map((step,i)=>(
        <div key={step.id} style={{display:'flex',alignItems:'center'}}>
          <div className={`step ${i===idx?'active':i<idx?'completed':''}`}>
            <div className="step-num">{i<idx?'✓':i+1}</div>{step.label}
          </div>
          {i<STEPS.length-1&&<div className={`step-divider ${i<idx?'completed':''}`}/>}
        </div>
      ))}
    </div>
  );
}

function Header() {
  const { user, logout } = useBooking();
  return (
    <header className="header">
      <div className="header-logo">
        <div className="logo-icon">IR</div>
        <div className="logo-text">IR<span>CTC</span></div>
      </div>
      {user&&(
        <>
          <nav className="header-nav">
            <span className="nav-item">PNR Status</span>
            <span className="nav-item">Charts / Vacancy</span>
            <span className="nav-item">Cancel Ticket</span>
          </nav>
          <div className="header-user" onClick={logout} title="Click to logout">
            👤 {user.name} <span style={{fontSize:'0.75rem',opacity:0.6,marginLeft:'0.25rem'}}>(Logout)</span>
          </div>
        </>
      )}
    </header>
  );
}

function AppInner() {
  const { user, setSelectedTrain } = useBooking();
  const [page, setPage]           = useState('search');
  const [totalFare, setTotalFare] = useState(0);
  if (!user) return <Login/>;
  return (
    <div className="page-wrapper">
      <StepsBar currentStep={page}/>
      {page==='search'  && <Booking      onSelectTrain={t=>{setSelectedTrain(t);setPage('seats');}}/>}
      {page==='seats'   && <Seats        onProceed={fare=>{setTotalFare(fare);setPage('confirm');}} onBack={()=>setPage('search')}/>}
      {page==='confirm' && <Confirmation totalFare={totalFare} onNewBooking={()=>{setSelectedTrain(null);setPage('search');}}/>}
    </div>
  );
}

export default function App() {
  return (
    <BookingProvider>
      <Background/>
      <Header/>
      <AppInner/>
    </BookingProvider>
  );
}