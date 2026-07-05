import { useState, useEffect } from "react";
import "./App.css";

// Theme configuration
const BLUE = "#3B82F6";
const BLUE_BRIGHT = "#60A5FA";
const BLUE_DIM = "rgba(59,130,246,0.15)";
const SURFACE2 = "#13131a";
const BORDER = "rgba(255,255,255,0.07)";
const TEXT = "#f0f0f5";
const MUTED = "#8b8ba0";

// API client and caching
const cache = new Map();

async function apiFetch(endpoint, ttl = 60) {
  const now = Date.now();
  if (cache.has(endpoint)) {
    const { data, ts } = cache.get(endpoint);
    if (now - ts < ttl * 1000) return data;
  }
  const res = await fetch(`/api${endpoint}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  cache.set(endpoint, { data, ts: now });
  return data;
}

const api = {
  matches: (status) => apiFetch(`/matches${status ? `?status=${status}` : ''}`, 60),
  standings: () => apiFetch('/standings?competition=WC', 300),
  teams: () => apiFetch('/teams', 600),
  scorers: () => apiFetch('/scorers', 120),
};

function getSquadForTeam(name) {
  const defaults = [
    { name: "GK Player", shirtNumber: 1, position: "Goalkeeper" },
    { name: "DF Player", shirtNumber: 4, position: "Defender" },
    { name: "MF Player", shirtNumber: 8, position: "Midfielder" },
    { name: "FW Player", shirtNumber: 10, position: "Forward" },
  ];
  if (name === "Brazil") {
    return [
      { name: "Alisson Becker", shirtNumber: 1, position: "Goalkeeper" },
      { name: "Marquinhos", shirtNumber: 4, position: "Defender" },
      { name: "Casemiro", shirtNumber: 5, position: "Midfielder" },
      { name: "Vinicius Jr", shirtNumber: 11, position: "Forward" },
      { name: "Rodrygo Goes", shirtNumber: 10, position: "Forward" },
    ];
  }
  if (name === "Norway") {
    return [
      { name: "Ørjan Nyland", shirtNumber: 1, position: "Goalkeeper" },
      { name: "Leo Østigård", shirtNumber: 4, position: "Defender" },
      { name: "Martin Ødegaard", shirtNumber: 10, position: "Midfielder" },
      { name: "Alexander Sørloth", shirtNumber: 7, position: "Forward" },
      { name: "Erling Haaland", shirtNumber: 9, position: "Forward" },
    ];
  }
  if (name === "Argentina") {
    return [
      { name: "Emiliano Martínez", shirtNumber: 23, position: "Goalkeeper" },
      { name: "Cristian Romero", shirtNumber: 13, position: "Defender" },
      { name: "Rodrigo De Paul", shirtNumber: 7, position: "Midfielder" },
      { name: "Alexis Mac Allister", shirtNumber: 20, position: "Midfielder" },
      { name: "Lionel Messi", shirtNumber: 10, position: "Forward" },
    ];
  }
  if (name === "Egypt") {
    return [
      { name: "Mohamed El Shenawy", shirtNumber: 1, position: "Goalkeeper" },
      { name: "Ahmed Hegazi", shirtNumber: 6, position: "Defender" },
      { name: "Mohamed Elneny", shirtNumber: 17, position: "Midfielder" },
      { name: "Omar Marmoush", shirtNumber: 22, position: "Forward" },
      { name: "Mohamed Salah", shirtNumber: 10, position: "Forward" },
    ];
  }
  if (name === "France") {
    return [
      { name: "Mike Maignan", shirtNumber: 16, position: "Goalkeeper" },
      { name: "William Saliba", shirtNumber: 4, position: "Defender" },
      { name: "Aurelien Tchouameni", shirtNumber: 8, position: "Midfielder" },
      { name: "Antoine Griezmann", shirtNumber: 7, position: "Forward" },
      { name: "Kylian Mbappé", shirtNumber: 10, position: "Forward" },
    ];
  }
  if (name === "Paraguay") {
    return [
      { name: "Gatito Fernández", shirtNumber: 1, position: "Goalkeeper" },
      { name: "Gustavo Gómez", shirtNumber: 15, position: "Defender" },
      { name: "Mathías Villasanti", shirtNumber: 14, position: "Midfielder" },
      { name: "Miguel Almirón", shirtNumber: 10, position: "Forward" },
      { name: "Julio Enciso", shirtNumber: 19, position: "Forward" },
    ];
  }
  if (name === "Morocco") {
    return [
      { name: "Yassine Bounou", shirtNumber: 1, position: "Goalkeeper" },
      { name: "Achraf Hakimi", shirtNumber: 2, position: "Defender" },
      { name: "Sofyan Amrabat", shirtNumber: 4, position: "Midfielder" },
      { name: "Hakim Ziyech", shirtNumber: 7, position: "Forward" },
      { name: "Youssef En-Nesyri", shirtNumber: 19, position: "Forward" },
    ];
  }
  if (name === "Canada") {
    return [
      { name: "Maxime Crépeau", shirtNumber: 16, position: "Goalkeeper" },
      { name: "Alphonso Davies", shirtNumber: 19, position: "Defender" },
      { name: "Stephen Eustáquio", shirtNumber: 7, position: "Midfielder" },
      { name: "Jonathan David", shirtNumber: 20, position: "Forward" },
      { name: "Cyle Larin", shirtNumber: 9, position: "Forward" },
    ];
  }
  if (name === "Spain") {
    return [
      { name: "Unai Simón", shirtNumber: 23, position: "Goalkeeper" },
      { name: "Robin Le Normand", shirtNumber: 3, position: "Defender" },
      { name: "Rodri", shirtNumber: 16, position: "Midfielder" },
      { name: "Lamine Yamal", shirtNumber: 19, position: "Forward" },
      { name: "Nico Williams", shirtNumber: 17, position: "Forward" },
    ];
  }
  if (name === "Portugal") {
    return [
      { name: "Diogo Costa", shirtNumber: 22, position: "Goalkeeper" },
      { name: "Rúben Dias", shirtNumber: 4, position: "Defender" },
      { name: "Bruno Fernandes", shirtNumber: 8, position: "Midfielder" },
      { name: "Bernardo Silva", shirtNumber: 10, position: "Midfielder" },
      { name: "Cristiano Ronaldo", shirtNumber: 7, position: "Forward" },
    ];
  }
  return defaults;
}

// Mock fallback data
let FB_MATCHES = [
  { 
    id: 1, 
    homeTeam: { id: 1, name: "Brazil", shortName: "BRA", crest: null }, 
    awayTeam: { id: 10, name: "Norway", shortName: "NOR", crest: null }, 
    score: { fullTime: { home: 1, away: 1 } }, 
    status: "IN_PLAY", 
    minute: "72", 
    competition: { name: "FIFA World Cup" }, 
    stage: "ROUND_OF_16", 
    utcDate: "2026-07-05T14:00:00Z",
    goals: [
      { minute: 28, scorer: { name: "Erling Haaland" }, team: { id: 10 } },
      { minute: 54, scorer: { name: "Vinicius Jr" }, team: { id: 1 } },
    ],
    bookings: [
      { minute: 15, player: { name: "Martin Ødegaard" }, card: "YELLOW_CARD", team: { id: 10 } },
      { minute: 42, player: { name: "Casemiro" }, card: "YELLOW_CARD", team: { id: 1 } },
    ]
  },
  { 
    id: 2, 
    homeTeam: { id: 2, name: "Argentina", shortName: "ARG", crest: null }, 
    awayTeam: { id: 11, name: "Egypt", shortName: "EGY", crest: null }, 
    score: { fullTime: { home: 2, away: 0 } }, 
    status: "IN_PLAY", 
    minute: "35", 
    competition: { name: "FIFA World Cup" }, 
    stage: "ROUND_OF_16", 
    utcDate: "2026-07-05T16:00:00Z",
    goals: [
      { minute: 12, scorer: { name: "Lionel Messi" }, team: { id: 2 } },
      { minute: 31, scorer: { name: "Lautaro Martínez" }, team: { id: 2 } },
    ],
    bookings: [
      { minute: 20, player: { name: "Mohamed Elneny" }, card: "YELLOW_CARD", team: { id: 11 } },
    ]
  },
  { 
    id: 3, 
    homeTeam: { id: 3, name: "France", shortName: "FRA", crest: null }, 
    awayTeam: { id: 12, name: "Paraguay", shortName: "PAR", crest: null }, 
    score: { fullTime: { home: 3, away: 1 } }, 
    status: "FINISHED", 
    competition: { name: "FIFA World Cup" }, 
    stage: "ROUND_OF_16", 
    utcDate: "2026-07-04T18:00:00Z" 
  },
  { 
    id: 4, 
    homeTeam: { id: 13, name: "Morocco", shortName: "MAR", crest: null }, 
    awayTeam: { id: 14, name: "Canada", shortName: "CAN", crest: null }, 
    score: { fullTime: { home: 2, away: 1 } }, 
    status: "FINISHED", 
    competition: { name: "FIFA World Cup" }, 
    stage: "ROUND_OF_16", 
    utcDate: "2026-07-04T20:00:00Z" 
  },
  { 
    id: 5, 
    homeTeam: { id: 7, name: "Portugal", shortName: "POR", crest: null }, 
    awayTeam: { id: 5, name: "Spain", shortName: "ESP", crest: null }, 
    score: { fullTime: { home: null, away: null } }, 
    status: "SCHEDULED", 
    competition: { name: "FIFA World Cup" }, 
    stage: "ROUND_OF_16", 
    utcDate: "2026-07-06T18:00:00Z" 
  },
  { 
    id: 6, 
    homeTeam: { id: 16, name: "Mexico", shortName: "MEX", crest: null }, 
    awayTeam: { id: 6, name: "England", shortName: "ENG", crest: null }, 
    score: { fullTime: { home: null, away: null } }, 
    status: "SCHEDULED", 
    competition: { name: "FIFA World Cup" }, 
    stage: "ROUND_OF_16", 
    utcDate: "2026-07-06T20:00:00Z" 
  },
  { 
    id: 7, 
    homeTeam: { id: 15, name: "USA", shortName: "USA", crest: null }, 
    awayTeam: { id: 9, name: "Belgium", shortName: "BEL", crest: null }, 
    score: { fullTime: { home: null, away: null } }, 
    status: "SCHEDULED", 
    competition: { name: "FIFA World Cup" }, 
    stage: "ROUND_OF_16", 
    utcDate: "2026-07-07T18:00:00Z" 
  },
  { 
    id: 8, 
    homeTeam: { id: 17, name: "Switzerland", shortName: "SUI", crest: null }, 
    awayTeam: { id: 18, name: "Colombia", shortName: "COL", crest: null }, 
    score: { fullTime: { home: null, away: null } }, 
    status: "SCHEDULED", 
    competition: { name: "FIFA World Cup" }, 
    stage: "ROUND_OF_16", 
    utcDate: "2026-07-07T20:00:00Z" 
  },
];

// Simulate matches updating
setInterval(() => {
  FB_MATCHES = FB_MATCHES.map(m => {
    if (m.status !== "IN_PLAY") return m;

    const currentMin = Number(m.minute || 0);
    const nextMinute = currentMin + 1;
    let nextStatus = "IN_PLAY";
    let score = { ...m.score };
    let goals = [...(m.goals || [])];
    let bookings = [...(m.bookings || [])];

    if (nextMinute > 90) {
      nextStatus = "FINISHED";
    }

    // Random goal generator
    if (nextStatus === "IN_PLAY" && Math.random() < 0.05) {
      const isHome = Math.random() < 0.5;
      const teamName = isHome ? m.homeTeam.name : m.awayTeam.name;
      let scorer = "Unknown Player";
      if (teamName === "Brazil") scorer = "Vinicius Jr";
      else if (teamName === "Norway") scorer = "Erling Haaland";
      else if (teamName === "Argentina") scorer = "Lionel Messi";
      else if (teamName === "Egypt") scorer = "Mohamed Salah";
      else scorer = isHome ? "Home Striker" : "Away Striker";

      if (isHome) {
        score.fullTime.home = (score.fullTime.home || 0) + 1;
      } else {
        score.fullTime.away = (score.fullTime.away || 0) + 1;
      }

      goals.push({
        minute: nextMinute,
        scorer: { name: scorer },
        team: { id: isHome ? m.homeTeam.id : m.awayTeam.id }
      });
    }

    // Random booking generator
    if (nextStatus === "IN_PLAY" && Math.random() < 0.08) {
      const isHome = Math.random() < 0.5;
      const teamName = isHome ? m.homeTeam.name : m.awayTeam.name;
      let player = "Unknown Player";
      if (teamName === "Brazil") player = "Casemiro";
      else if (teamName === "Norway") player = "Martin Ødegaard";
      else if (teamName === "Argentina") player = "Cristian Romero";
      else if (teamName === "Egypt") player = "Mohamed Elneny";
      else player = isHome ? "Home Midfielder" : "Away Midfielder";
      const card = Math.random() < 0.15 ? "RED_CARD" : "YELLOW_CARD";

      bookings.push({
        minute: nextMinute,
        player: { name: player },
        card,
        team: { id: isHome ? m.homeTeam.id : m.awayTeam.id }
      });
    }

    return {
      ...m,
      minute: nextStatus === "IN_PLAY" ? String(nextMinute) : null,
      status: nextStatus,
      score,
      goals,
      bookings
    };
  });
}, 12000);

const FB_SCORERS = [
  { player:{name:"Kylian Mbappé"}, team:{name:"France",crest:null}, goals:4, assists:2 },
  { player:{name:"Erling Haaland"}, team:{name:"Norway",crest:null}, goals:3, assists:1 },
  { player:{name:"Vinicius Jr."}, team:{name:"Brazil",crest:null}, goals:3, assists:3 },
  { player:{name:"Harry Kane"}, team:{name:"England",crest:null}, goals:2, assists:1 },
  { player:{name:"Lautaro Martinez"}, team:{name:"Argentina",crest:null}, goals:2, assists:0 },
  { player:{name:"Bukayo Saka"}, team:{name:"England",crest:null}, goals:2, assists:2 },
];

const FB_STANDINGS = {
  standings: [
    {
      group: "GROUP_A",
      table: [
        { position: 1, team: { id: 101, name: "Brazil", shortName: "BRA", crest: null }, playedGames: 3, won: 2, draw: 1, lost: 0, goalsFor: 6, goalsAgainst: 2, goalDifference: 4, points: 7 },
        { position: 2, team: { id: 102, name: "Germany", shortName: "GER", crest: null }, playedGames: 3, won: 2, draw: 0, lost: 1, goalsFor: 5, goalsAgainst: 3, goalDifference: 2, points: 6 },
        { position: 3, team: { id: 103, name: "Cameroon", shortName: "CMR", crest: null }, playedGames: 3, won: 1, draw: 0, lost: 2, goalsFor: 3, goalsAgainst: 5, goalDifference: -2, points: 3 },
        { position: 4, team: { id: 104, name: "Serbia", shortName: "SRB", crest: null }, playedGames: 3, won: 0, draw: 1, lost: 2, goalsFor: 2, goalsAgainst: 6, goalDifference: -4, points: 1 },
      ]
    },
    {
      group: "GROUP_B",
      table: [
        { position: 1, team: { id: 105, name: "Argentina", shortName: "ARG", crest: null }, playedGames: 3, won: 2, draw: 1, lost: 0, goalsFor: 6, goalsAgainst: 3, goalDifference: 3, points: 7 },
        { position: 2, team: { id: 106, name: "Poland", shortName: "POL", crest: null }, playedGames: 3, won: 1, draw: 1, lost: 1, goalsFor: 2, goalsAgainst: 2, goalDifference: 0, points: 4 },
        { position: 3, team: { id: 107, name: "Mexico", shortName: "MEX", crest: null }, playedGames: 3, won: 1, draw: 1, lost: 1, goalsFor: 2, goalsAgainst: 3, goalDifference: -1, points: 4 },
        { position: 4, team: { id: 108, name: "Saudi Arabia", shortName: "KSA", crest: null }, playedGames: 3, won: 0, draw: 1, lost: 2, goalsFor: 1, goalsAgainst: 3, goalDifference: -2, points: 1 },
      ]
    },
    {
      group: "GROUP_C",
      table: [
        { position: 1, team: { id: 109, name: "France", shortName: "FRA", crest: null }, playedGames: 3, won: 3, draw: 0, lost: 0, goalsFor: 8, goalsAgainst: 1, goalDifference: 7, points: 9 },
        { position: 2, team: { id: 110, name: "Denmark", shortName: "DEN", crest: null }, playedGames: 3, won: 1, draw: 1, lost: 1, goalsFor: 3, goalsAgainst: 3, goalDifference: 0, points: 4 },
        { position: 3, team: { id: 111, name: "Australia", shortName: "AUS", crest: null }, playedGames: 3, won: 1, draw: 0, lost: 2, goalsFor: 3, goalsAgainst: 6, goalDifference: -3, points: 3 },
        { position: 4, team: { id: 112, name: "Tunisia", shortName: "TUN", crest: null }, playedGames: 3, won: 0, draw: 1, lost: 2, goalsFor: 1, goalsAgainst: 5, goalDifference: -4, points: 1 },
      ]
    },
    {
      group: "GROUP_D",
      table: [
        { position: 1, team: { id: 113, name: "Spain", shortName: "ESP", crest: null }, playedGames: 3, won: 2, draw: 1, lost: 0, goalsFor: 5, goalsAgainst: 0, goalDifference: 5, points: 7 },
        { position: 2, team: { id: 114, name: "Japan", shortName: "JPN", crest: null }, playedGames: 3, won: 2, draw: 0, lost: 1, goalsFor: 4, goalsAgainst: 3, goalDifference: 1, points: 6 },
        { position: 3, team: { id: 115, name: "Costa Rica", shortName: "CRC", crest: null }, playedGames: 3, won: 1, draw: 0, lost: 2, goalsFor: 3, goalsAgainst: 8, goalDifference: -5, points: 3 },
        { position: 4, team: { id: 116, name: "Belgium", shortName: "BEL", crest: null }, playedGames: 3, won: 0, draw: 1, lost: 2, goalsFor: 1, goalsAgainst: 2, goalDifference: -1, points: 1 },
      ]
    }
  ]
};



// Helper components

const STATIC_TEAMS = [
  { id: 1, name: "Argentina", crest: null },
  { id: 2, name: "France", crest: null },
  { id: 3, name: "Brazil", crest: null },
  { id: 4, name: "Germany", crest: null },
  { id: 5, name: "Spain", crest: null },
  { id: 6, name: "England", crest: null },
  { id: 7, name: "Portugal", crest: null },
  { id: 8, name: "Netherlands", crest: null },
  { id: 9, name: "Belgium", crest: null },
  { id: 10, name: "Italy", crest: null },
  { id: 11, name: "Uruguay", crest: null },
  { id: 12, name: "Croatia", crest: null },
  { id: 13, name: "Morocco", crest: null },
  { id: 14, name: "Japan", crest: null },
  { id: 15, name: "USA", crest: null },
  { id: 16, name: "Mexico", crest: null },
];

function NavBar({ page, setPage, onSelectTeam }) {
  const links = [
    { label:"Home", key:"home" },
    { label:"Live", key:"live" },
    { label:"Standings", key:"standings" },
    { label:"Top Scorers", key:"scorers" },
    { label:"Compare", key:"compare" },
    { label:"FIFA TV", key:"fifatv" },
  ];

  const [teams, setTeams] = useState([]);
  const [searchVal, setSearchVal] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    api.teams().then(d => {
      if (d.teams?.length > 0) {
        setTeams(d.teams.map(t => ({
          id: t.id,
          name: t.name,
          crest: t.crest,
        })));
      } else {
        setTeams(STATIC_TEAMS);
      }
    }).catch(() => {
      setTeams(STATIC_TEAMS);
    });
  }, []);

  const handleSearchChange = (e) => {
    const sanitizedVal = e.target.value.replace(/[^A-Za-z\s-]/g, "").slice(0, 50);
    setSearchVal(sanitizedVal);
    setShowDropdown(true);
  };

  const filtered = searchVal.trim() 
    ? teams.filter(t => t.name.toLowerCase().includes(searchVal.toLowerCase())).slice(0, 8)
    : [];

  return (
    <nav className="nav">
      <div className="nav-inner">
        <div className="logo" onClick={() => setPage("home")}>Goal.io</div>
        <ul className="nav-links">
          {links.map(l => (
            <li key={l.key}>
              <span className={`nav-link${page===l.key?" active":""}`} onClick={() => setPage(l.key)}>{l.label}</span>
            </li>
          ))}
        </ul>
        <div className="search-wrap" style={{position:"relative"}}>
          <span className="ms text-muted" style={{fontSize:18}}>search</span>
          <input 
            placeholder="Search teams..." 
            value={searchVal}
            maxLength={50}
            onChange={handleSearchChange}
            onFocus={() => setShowDropdown(true)}
            onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
          />
          {showDropdown && filtered.length > 0 && (
            <div className="search-dropdown" style={{position:"absolute",top:"100%",right:0,left:0,background:SURFACE2,border:`1px solid ${BORDER}`,borderRadius:8,zIndex:1000,marginTop:6,maxHeight:250,overflowY:"auto",boxShadow:"0 10px 25px rgba(0,0,0,0.5)"}}>
              {filtered.map(t => (
                <div key={t.id} onClick={() => {
                  if (onSelectTeam) onSelectTeam(t);
                  setSearchVal("");
                  setShowDropdown(false);
                }} style={{padding:"10px 14px",cursor:"pointer",display:"flex",alignItems:"center",gap:10,fontSize:13,fontWeight:600,color:TEXT,transition:"background 0.2s"}} onMouseDown={e=>e.preventDefault()}
                  onMouseOver={e=>e.currentTarget.style.background=BLUE_DIM} onMouseOut={e=>e.currentTarget.style.background="transparent"}>
                  <CrestImg crest={t.crest} name={t.name} size="sm" />
                  <span>{t.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

function BottomNav({ page, setPage }) {
  const items = [
    { label:"Home", icon:"home", key:"home" },
    { label:"Live", icon:"sports_soccer", key:"live" },
    { label:"Table", icon:"leaderboard", key:"standings" },
    { label:"Scorers", icon:"emoji_events", key:"scorers" },
    { label:"FIFA TV", icon:"live_tv", key:"fifatv" },
  ];
  return (
    <div className="bottom-nav">
      <div className="bottom-nav-inner">
        {items.map(it => (
          <div key={it.key} className={`bnav-item${page===it.key?" active":""}`} onClick={() => setPage(it.key)}>
            <span className="ms" style={{fontSize:22}}>{it.icon}</span>
            {it.label}
          </div>
        ))}
      </div>
    </div>
  );
}

function Ticker({ matches }) {
  const items = matches.length > 0
    ? matches.map(m => {
        const h = m.homeTeam?.shortName || m.homeTeam?.name || "?";
        const a = m.awayTeam?.shortName || m.awayTeam?.name || "?";
        const sh = m.score?.fullTime?.home;
        const sa = m.score?.fullTime?.away;
        const score = sh !== null && sh !== undefined ? `${sh}-${sa}` : "vs";
        const status = m.status === "IN_PLAY" ? `• ${m.minute || "LIVE"}'` : m.status === "FINISHED" ? "• FT" : "• " + new Date(m.utcDate).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
        return `${h} ${score} ${a} ${status}`;
      })
    : ["🔵 Panama vs England • 02:30","🔵 Croatia vs Ghana • 02:30","🔵 Colombia vs Portugal • 05:00","⚽ Mexico 3-0 South Africa • FT","⚽ South Korea 2-1 Czechia • FT"];

  const doubled = [...items,...items];
  return (
    <div className="ticker-bar">
      <div className="ticker-anim" style={{display:"flex",gap:56,width:"max-content"}}>
        {doubled.map((t,i) => (
          <span key={i} style={{color:BLUE_BRIGHT,fontWeight:700,fontSize:12,letterSpacing:"0.06em"}}>{t}</span>
        ))}
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"50vh",flexDirection:"column",gap:16}}>
      <div style={{width:44,height:44,border:`3px solid ${BLUE_DIM}`,borderTop:`3px solid ${BLUE}`,borderRadius:"50%",animation:"spin 0.8s linear infinite"}} />
      <div style={{color:MUTED,fontSize:13,fontWeight:600}}>Loading...</div>
    </div>
  );
}

function ErrorBanner({ msg }) {
  if (!msg) return null;
  return (
    <div style={{background:"rgba(59,130,246,0.06)",border:"1px solid rgba(59,130,246,0.2)",borderRadius:10,padding:"10px 20px",margin:"12px 0",fontSize:13,color:BLUE_BRIGHT,display:"flex",alignItems:"center",gap:8}}>
      <span className="ms" style={{fontSize:18}}>info</span>{msg}
    </div>
  );
}

function CrestImg({ crest, name, size = "sm" }) {
  const cls = `crest crest-${size}`;
  if (crest) return <div className={cls}><img src={crest} alt={name} style={{width:"65%",height:"65%",objectFit:"contain"}} /></div>;
  return <div className={cls} style={{fontSize: size==="lg"?32:18}}>⚽</div>;
}

// Home view

function HomePage({ setPage }) {
  const [liveMatches, setLiveMatches] = useState([]);
  const [upcomingMatches, setUpcomingMatches] = useState([]);
  const [recentResults, setRecentResults] = useState([]);
  const [allMatches, setAllMatches] = useState([]);
  const [topScorers, setTopScorers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load(isInitial = false) {
      try {
        if (isInitial) setLoading(true);
        const [liveD, schedD, finD, scorersD] = await Promise.allSettled([
          api.matches("IN_PLAY"),
          api.matches("SCHEDULED"),
          api.matches("FINISHED"),
          api.scorers(),
        ]);
        
        let hasRejected = false;

        if (liveD.status === "fulfilled") {
          setLiveMatches(liveD.value.matches || []);
        } else {
          setLiveMatches(FB_MATCHES.filter(m=>m.status==="IN_PLAY"));
          hasRejected = true;
        }

        if (schedD.status === "fulfilled") {
          setUpcomingMatches((schedD.value.matches || []).slice(0,5));
        } else {
          setUpcomingMatches(FB_MATCHES.filter(m=>m.status==="SCHEDULED"));
          hasRejected = true;
        }

        if (finD.status === "fulfilled") {
          const fin = finD.value.matches || [];
          setRecentResults(fin.slice(-5).reverse());
          setAllMatches(fin);
        } else {
          const fin = FB_MATCHES.filter(m=>m.status==="FINISHED");
          setRecentResults(fin.slice(-5).reverse());
          setAllMatches(FB_MATCHES);
          hasRejected = true;
        }

        if (scorersD.status === "fulfilled") {
          setTopScorers((scorersD.value.scorers || []).slice(0,3));
        } else {
          setTopScorers(FB_SCORERS.slice(0,3));
          hasRejected = true;
        }

        if (hasRejected) {
          setError("Live data unavailable — showing demo data");
        } else {
          setError(null);
        }
      } catch {
        setError("Live data unavailable — showing demo data");
        setLiveMatches(FB_MATCHES.filter(m=>m.status==="IN_PLAY"));
        setUpcomingMatches(FB_MATCHES.filter(m=>m.status==="SCHEDULED"));
      } finally {
        if (isInitial) setLoading(false);
      }
    }
    load(true);
    const t = setInterval(() => load(false), 15000);
    return () => clearInterval(t);
  }, []);

  if (loading) return <><Ticker matches={[]} /><Spinner /></>;

  return (
    <div className="fade-up">
      <ErrorBanner msg={error} />
      <Ticker matches={allMatches} />
      <div className="page" style={{paddingTop:32}}>

        {/* Hero */}
        <div className="hero glass glass-blue" style={{marginBottom:36}}>
          <div className="hero-bg" />
          <div className="hero-grid" />
          <div className="hero-glow" />
          <div className="hero-content" style={{flex:1}}>
            <div style={{display:"flex",alignItems:"center",gap:8,color:BLUE_BRIGHT,marginBottom:14,fontSize:12,fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase"}}>
              <span className="ms ms-fill" style={{fontSize:18}}>trophy</span> Global Championship 2026
            </div>
            <h1 className="font-mont" style={{fontSize:"clamp(40px,5vw,72px)",fontWeight:900,lineHeight:1,letterSpacing:"-0.04em",marginBottom:16,color:"#fff"}}>
              FIFA World<br/><span style={{color:BLUE_BRIGHT}}>Cup 2026</span>
            </h1>
            <p style={{color:MUTED,fontSize:16,maxWidth:440,lineHeight:1.7,marginBottom:28}}>
              Real-time scores, live standings, top scorers, and exclusive FIFA content — all in one place.
            </p>
            <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
              <button className="btn-primary" onClick={() => setPage("live")}>
                <span className="ms ms-fill" style={{fontSize:18}}>sports_soccer</span> Live Scores
              </button>
              <button className="btn-ghost" onClick={() => setPage("scorers")}>
                <span style={{display:"flex",alignItems:"center",gap:6}}><span className="ms ms-fill" style={{fontSize:18,color:BLUE_BRIGHT}}>emoji_events</span> Top Scorers</span>
              </button>
            </div>
          </div>
          {/* Stats strip */}
          <div style={{position:"relative",zIndex:2,padding:"0 64px 0 0",display:"flex",flexDirection:"column",gap:16,minWidth:200}}>
            {[
              {label:"Live Matches",val:liveMatches.length,icon:"sports_soccer"},
              {label:"Teams",val:32,icon:"groups"},
              {label:"Groups",val:8,icon:"grid_view"},
            ].map(s => (
              <div key={s.label} className="glass" style={{padding:"16px 20px",display:"flex",alignItems:"center",gap:14,border:"1px solid rgba(59,130,246,0.2)"}}>
                <span className="ms ms-fill" style={{color:BLUE,fontSize:24}}>{s.icon}</span>
                <div>
                  <div className="font-mont" style={{fontSize:28,fontWeight:900,color:"#fff"}}>{s.val}</div>
                  <div style={{fontSize:11,color:MUTED,fontWeight:600,letterSpacing:"0.06em"}}>{s.label.toUpperCase()}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="g12" style={{marginBottom:36}}>
          {/* Left col */}
          <div className="c8">
            {/* Live Now */}
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
              <h2 className="sec-title">Live Now</h2>
              <div style={{display:"flex",alignItems:"center",gap:6,color:BLUE_BRIGHT}}>
                <span className="pulse-dot" style={{width:8,height:8,borderRadius:"50%",background:BLUE,display:"inline-block"}} />
                <span style={{fontSize:12,fontWeight:700,letterSpacing:"0.08em"}}>{liveMatches.length} ACTIVE</span>
              </div>
            </div>

            {liveMatches.length === 0 ? (
              <div className="glass" style={{padding:40,textAlign:"center",marginBottom:28}}>
                <span style={{fontSize:40}}>⚽</span>
                <div style={{color:MUTED,marginTop:12,fontSize:15}}>No live matches right now</div>
                <div style={{color:MUTED,fontSize:12,marginTop:4,opacity:0.6}}>Check the schedule below for upcoming fixtures</div>
              </div>
            ) : (
              <div className="grid-2" style={{marginBottom:28}}>
                {liveMatches.slice(0,4).map(m => <LiveCard key={m.id} match={m} />)}
              </div>
            )}

            {/* Recent Results */}
            {recentResults.length > 0 && (
              <>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
                  <h2 className="sec-title" style={{fontSize:20}}>Recent Results</h2>
                  <button className="btn-ghost" style={{fontSize:12,padding:"6px 14px"}} onClick={() => setPage("live")}>View All →</button>
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:28}}>
                  {recentResults.map((m,i) => <ResultRow key={m.id||i} match={m} />)}
                </div>
              </>
            )}

            {/* Top Scorers mini */}
            {topScorers.length > 0 && (
              <>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
                  <h2 className="sec-title" style={{fontSize:20}}>Top Scorers</h2>
                  <button className="btn-ghost" style={{fontSize:12,padding:"6px 14px"}} onClick={() => setPage("scorers")}>Full List →</button>
                </div>
                <div className="glass" style={{overflow:"hidden",marginBottom:8}}>
                  {topScorers.map((s,i) => <ScorerRow key={i} scorer={s} rank={i+1} mini />)}
                </div>
              </>
            )}
          </div>

          {/* Right col */}
          <div className="c4" style={{display:"flex",flexDirection:"column",gap:16}}>
            {/* FIFA TV card */}
            <div className="glass glass-blue" style={{overflow:"hidden"}}>
              <div style={{padding:"14px 16px",borderBottom:`1px solid ${BORDER}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <span style={{fontWeight:700,fontSize:14,display:"flex",alignItems:"center",gap:6}}>
                  <span className="ms ms-fill" style={{color:"#ff4444",fontSize:18}}>live_tv</span> FIFA TV
                </span>
                <span style={{background:"#cc0000",color:"white",fontSize:9,fontWeight:800,padding:"2px 8px",borderRadius:4,letterSpacing:"0.06em"}}>LIVE</span>
              </div>
              <div style={{position:"relative",paddingBottom:"56.25%",height:0,overflow:"hidden",cursor:"pointer"}} onClick={() => setPage("fifatv")}>
                <div style={{position:"absolute",inset:0,background:"linear-gradient(135deg,#080818,#0d1535)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                  <div style={{textAlign:"center"}}>
                    <div style={{width:52,height:52,borderRadius:"50%",background:BLUE_DIM,border:`2px solid ${BLUE}`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 10px"}}>
                      <span className="ms ms-fill" style={{color:BLUE_BRIGHT,fontSize:26}}>play_arrow</span>
                    </div>
                    <div style={{color:BLUE_BRIGHT,fontWeight:700,fontSize:12}}>Watch FIFA TV</div>
                  </div>
                </div>
              </div>
              <div style={{padding:14}}>
                <div style={{fontWeight:700,fontSize:13,marginBottom:4}}>World Cup 2026 Highlights</div>
                <div style={{color:MUTED,fontSize:12,marginBottom:10}}>Goals, drama and match analysis</div>
                <a href="https://www.youtube.com/channel/UCpcTrCXblq78GZrTUTLWeBw" target="_blank" rel="noreferrer" style={{color:BLUE_BRIGHT,fontSize:12,fontWeight:700,display:"flex",alignItems:"center",gap:4}}>
                  FIFA YouTube <span className="ms" style={{fontSize:14}}>arrow_forward</span>
                </a>
              </div>
            </div>

            {/* Upcoming */}
            <div className="glass" style={{padding:20}}>
              <h3 className="sec-title-sm">Upcoming Fixtures</h3>
              {upcomingMatches.length === 0 ? (
                <div style={{color:MUTED,fontSize:13}}>No upcoming fixtures</div>
              ) : upcomingMatches.map((m,i) => {
                const h = m.homeTeam?.shortName || m.homeTeam?.name || "?";
                const a = m.awayTeam?.shortName || m.awayTeam?.name || "?";
                const time = m.utcDate ? new Date(m.utcDate).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}) : "TBD";
                return (
                  <div key={m.id||i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"11px 0",borderBottom:`1px solid ${BORDER}`}}>
                    <div style={{fontSize:13,fontWeight:600}}>{h} vs {a}</div>
                    <span className="badge-up">{time}</span>
                  </div>
                );
              })}
            </div>

            {/* Quick links */}
            <div className="glass" style={{padding:20}}>
              <h3 className="sec-title-sm">Quick Links</h3>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {[
                  {label:"Full Standings", icon:"leaderboard", key:"standings"},
                  {label:"Team Compare", icon:"compare_arrows", key:"compare"},
                  {label:"Top Scorers", icon:"emoji_events", key:"scorers"},
                ].map(l => (
                  <button key={l.key} onClick={() => setPage(l.key)} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 12px",borderRadius:8,background:"rgba(59,130,246,0.06)",border:"1px solid rgba(59,130,246,0.12)",color:BLUE_BRIGHT,fontWeight:600,fontSize:13,cursor:"pointer",transition:"all 0.2s",textAlign:"left"}}
                    onMouseOver={e=>e.currentTarget.style.background="rgba(59,130,246,0.12)"}
                    onMouseOut={e=>e.currentTarget.style.background="rgba(59,130,246,0.06)"}>
                    <span className="ms ms-fill" style={{fontSize:18}}>{l.icon}</span> {l.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LiveCard({ match: m }) {
  const h = m.homeTeam?.shortName || m.homeTeam?.name || "?";
  const a = m.awayTeam?.shortName || m.awayTeam?.name || "?";
  const sh = m.score?.fullTime?.home ?? m.score?.halfTime?.home ?? "-";
  const sa = m.score?.fullTime?.away ?? m.score?.halfTime?.away ?? "-";
  return (
    <div className="glass glass-blue glass-hover match-card">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
        <span className="badge-live">
          <span className="pulse-dot" style={{width:5,height:5,borderRadius:"50%",background:"white",display:"inline-block"}} />
          LIVE {m.minute}'
        </span>
        <span style={{color:MUTED,fontSize:11}}>{m.competition?.name || "WC 2026"}</span>
      </div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{textAlign:"center",flex:1}}>
          <CrestImg crest={m.homeTeam?.crest} name={h} size="sm" />
          <div style={{fontWeight:700,fontSize:12,marginTop:8,color:TEXT}}>{h}</div>
        </div>
        <div style={{textAlign:"center",padding:"0 12px"}}>
          <div className="font-mont" style={{fontSize:36,fontWeight:900,color:BLUE_BRIGHT,letterSpacing:"-0.02em"}}>{sh} : {sa}</div>
          <div style={{fontSize:10,color:MUTED,letterSpacing:"0.06em",marginTop:4,textTransform:"uppercase"}}>
            {m.stage ? m.stage.replace(/_/g," ") : "Group Stage"}
          </div>
        </div>
        <div style={{textAlign:"center",flex:1}}>
          <CrestImg crest={m.awayTeam?.crest} name={a} size="sm" />
          <div style={{fontWeight:700,fontSize:12,marginTop:8,color:TEXT}}>{a}</div>
        </div>
      </div>
    </div>
  );
}

function ResultRow({ match: m }) {
  const h = m.homeTeam?.name || "?";
  const a = m.awayTeam?.name || "?";
  const sh = m.score?.fullTime?.home;
  const sa = m.score?.fullTime?.away;
  const winner = sh > sa ? "home" : sa > sh ? "away" : "draw";
  return (
    <div className="glass" style={{padding:"12px 16px",display:"flex",alignItems:"center",gap:16}}>
      <div style={{flex:1,textAlign:"right",fontWeight:winner==="home"?700:400,fontSize:14,color:winner==="home"?TEXT:MUTED}}>{h}</div>
      <div style={{background:"rgba(59,130,246,0.1)",border:"1px solid rgba(59,130,246,0.2)",borderRadius:8,padding:"6px 14px",fontSize:16,fontWeight:900,fontFamily:"Montserrat,sans-serif",color:BLUE_BRIGHT,minWidth:72,textAlign:"center"}}>{sh} - {sa}</div>
      <div style={{flex:1,fontWeight:winner==="away"?700:400,fontSize:14,color:winner==="away"?TEXT:MUTED}}>{a}</div>
      <span className="badge-ft">FT</span>
    </div>
  );
}

// Live matches view

function LivePage({ goToMatch }) {
  const [tab, setTab] = useState("LIVE");
  const [matches, setMatches] = useState(FB_MATCHES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const tabs = ["LIVE","UPCOMING","RESULTS","ALL"];

  useEffect(() => {
    let active = true;
    async function load(isInitial = false) {
      if (isInitial) setLoading(true);
      try {
        const map = { LIVE:"IN_PLAY", UPCOMING:"SCHEDULED", RESULTS:"FINISHED", ALL:undefined };
        const data = await api.matches(map[tab]);
        if (active) {
          setMatches(data.matches || []);
          setError(null);
        }
      } catch {
        if (active) {
          setError("Using demo data");
          const map = { LIVE:"IN_PLAY", UPCOMING:"SCHEDULED", RESULTS:"FINISHED", ALL:undefined };
          const s = map[tab];
          setMatches(s ? FB_MATCHES.filter(m=>m.status===s) : FB_MATCHES);
        }
      } finally {
        if (active && isInitial) setLoading(false);
      }
    }
    load(true);
    const t = setInterval(() => load(false), 15000);
    return () => {
      active = false;
      clearInterval(t);
    };
  }, [tab]);

  return (
    <div className="fade-up">
      <div className="page" style={{paddingTop:32}}>
        <div style={{display:"flex",flexWrap:"wrap",justifyContent:"space-between",alignItems:"flex-end",gap:16,marginBottom:28}}>
          <div>
            <h1 className="font-mont" style={{fontSize:"clamp(28px,4vw,44px)",fontWeight:900,letterSpacing:"-0.02em"}}>Match Centre</h1>
            <p style={{color:MUTED,fontSize:14,marginTop:6}}>Live scores, results and upcoming fixtures</p>
          </div>
          <div className="tab-row">
            {tabs.map(t => <button key={t} className={`tab-btn${tab===t?" active":""}`} onClick={()=>setTab(t)}>{t}</button>)}
          </div>
        </div>
        <ErrorBanner msg={error} />
        {loading ? <Spinner /> : matches.length === 0 ? (
          <div className="glass" style={{padding:60,textAlign:"center"}}>
            <span style={{fontSize:44}}>⚽</span>
            <div style={{color:MUTED,marginTop:12}}>No matches found</div>
          </div>
        ) : (
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            {matches.map((m,i) => (
              <div key={m.id||i} onClick={() => goToMatch && m.id && goToMatch(m.id)} style={{cursor: m.id ? "pointer" : "default"}}>
                <MatchCardFull match={m} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MatchCardFull({ match: m }) {
  const h = m.homeTeam?.name || "?";
  const a = m.awayTeam?.name || "?";
  const sh = m.score?.fullTime?.home ?? null;
  const sa = m.score?.fullTime?.away ?? null;
  const isLive = m.status === "IN_PLAY";
  const isFin = m.status === "FINISHED";
  const statusLabel = isLive ? `LIVE ${m.minute||""}'` : isFin ? "FULL TIME" : m.utcDate ? new Date(m.utcDate).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}) : "TBD";

  return (
    <div className={`glass match-card glass-hover${isLive?" glass-blue":""}`}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",paddingBottom:14,borderBottom:BORDER,marginBottom:16}}>
        <span style={{fontSize:11,fontWeight:700,color:isLive?BLUE_BRIGHT:MUTED,letterSpacing:"0.08em"}}>{m.competition?.name || "FIFA World Cup"} · {m.stage?.replace(/_/g," ") || "Group Stage"}</span>
        <div style={{display:"flex",alignItems:"center",gap:6}}>
          {isLive && <span className="pulse-dot" style={{width:7,height:7,borderRadius:"50%",background:BLUE,display:"inline-block"}} />}
          <span className={isLive?"badge-live":isFin?"badge-ft":"badge-up"}>{statusLabel}</span>
        </div>
      </div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 0"}}>
        <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:10,flex:1}}>
          <CrestImg crest={m.homeTeam?.crest} name={h} size="lg" />
          <div className="font-mont" style={{fontWeight:700,fontSize:15,textAlign:"center"}}>{h}</div>
        </div>
        <div style={{textAlign:"center",padding:"0 32px"}}>
          {sh !== null ? (
            <div className="font-mont" style={{fontSize:"clamp(40px,5vw,60px)",fontWeight:900,letterSpacing:"-0.03em",color:isLive?BLUE_BRIGHT:TEXT}}>{sh} : {sa}</div>
          ) : (
            <div className="font-mont" style={{fontSize:28,fontWeight:800,color:MUTED}}>vs</div>
          )}
          {m.utcDate && <div style={{fontSize:11,color:MUTED,marginTop:6}}>{new Date(m.utcDate).toLocaleDateString([],{month:"short",day:"numeric"})}</div>}
        </div>
        <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:10,flex:1}}>
          <CrestImg crest={m.awayTeam?.crest} name={a} size="lg" />
          <div className="font-mont" style={{fontWeight:700,fontSize:15,textAlign:"center"}}>{a}</div>
        </div>
      </div>
    </div>
  );
}

// Standings view

function StandingsPage() {
  const [data, setData] = useState({});
  const [groups, setGroups] = useState([]);
  const [activeGroup, setActiveGroup] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const handleStandingsData = (standingsList) => {
      const grouped = {};
      standingsList.forEach(s => {
        const key = s.group ? s.group.replace("GROUP_","") : s.stage || "?";
        grouped[key] = s.table.map(t => ({
          pos: t.position, name: t.team.shortName || t.team.name,
          fullName: t.team.name, crest: t.team.crest,
          p:t.playedGames, w:t.won, d:t.draw, l:t.lost,
          gf:t.goalsFor, ga:t.goalsAgainst,
          gd: t.goalDifference >= 0 ? `+${t.goalDifference}` : `${t.goalDifference}`,
          pts:t.points,
        }));
      });
      const grps = Object.keys(grouped);
      setData(grouped); setGroups(grps); setActiveGroup(grps[0]);
    };

    api.standings().then(d => {
      if (d.standings?.length > 0) {
        handleStandingsData(d.standings);
      } else {
        setError("Using demo data");
        handleStandingsData(FB_STANDINGS.standings);
      }
    }).catch(() => {
      setError("Using demo data");
      handleStandingsData(FB_STANDINGS.standings);
    }).finally(() => setLoading(false));
  }, []);

  const rows = data[activeGroup] || [];

  return (
    <div className="fade-up">
      <div className="page" style={{paddingTop:32}}>
        <div style={{display:"flex",flexWrap:"wrap",justifyContent:"space-between",alignItems:"flex-end",gap:16,marginBottom:28}}>
          <div>
            <h1 className="font-mont" style={{fontSize:"clamp(28px,4vw,44px)",fontWeight:900,letterSpacing:"-0.02em"}}>Standings</h1>
            <p style={{color:MUTED,fontSize:14,marginTop:6}}>Group tables and qualification status</p>
          </div>
          <div className="glass" style={{padding:"10px 16px",display:"flex",alignItems:"center",gap:8}}>
            <span className="ms ms-fill" style={{color:BLUE}}>emoji_events</span>
            <span style={{fontWeight:700,fontSize:13}}>FIFA World Cup 2026</span>
          </div>
        </div>
        <ErrorBanner msg={error} />
        {loading ? <Spinner /> : (
          <div className="glass" style={{overflow:"hidden"}}>
            <div className="group-row no-scroll">
              {groups.map(g => (
                <button key={g} className={`group-btn${activeGroup===g?" active":""}`} onClick={()=>setActiveGroup(g)}>
                  Group {g}
                </button>
              ))}
            </div>
            <div style={{overflowX:"auto"}}>
              <table className="s-table">
                <thead>
                  <tr><th>#</th><th>Team</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GF</th><th>GA</th><th>GD</th><th>Pts</th></tr>
                </thead>
                <tbody>
                  {rows.map(r => (
                    <tr key={r.pos} className={r.pos<=2?"qual-row":"elim-row"}>
                      <td className="font-mont" style={{fontWeight:800,color:r.pos<=2?BLUE_BRIGHT:MUTED}}>{String(r.pos).padStart(2,"0")}</td>
                      <td>
                        <div style={{display:"flex",alignItems:"center",gap:10}}>
                          <CrestImg crest={r.crest} name={r.name} size="sm" />
                          <span style={{fontWeight:600}}>{r.name}</span>
                          {r.pos<=2 && <span style={{background:BLUE_DIM,color:BLUE_BRIGHT,fontSize:9,fontWeight:800,padding:"1px 6px",borderRadius:4}}>Q</span>}
                        </div>
                      </td>
                      <td style={{fontWeight:700}}>{r.p}</td>
                      <td>{r.w}</td><td>{r.d}</td><td>{r.l}</td>
                      <td>{r.gf}</td><td>{r.ga}</td>
                      <td style={{color:r.gd.includes("+")||r.gd==="0"?"#4ade80":"#f87171",fontWeight:600}}>{r.gd}</td>
                      <td className="font-mont" style={{fontWeight:900,color:r.pos<=2?BLUE_BRIGHT:TEXT,fontSize:18}}>{r.pts}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{padding:"12px 16px",display:"flex",gap:20,fontSize:11,borderTop:`1px solid ${BORDER}`}}>
              <span style={{display:"flex",alignItems:"center",gap:6}}><span style={{width:10,height:10,background:BLUE,display:"inline-block",borderRadius:2}} />Qualified</span>
              <span style={{display:"flex",alignItems:"center",gap:6,opacity:0.5}}><span style={{width:10,height:10,background:MUTED,display:"inline-block",borderRadius:2}} />Eliminated</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Top scorers view

function ScorersPage() {
  const [scorers, setScorers] = useState(FB_SCORERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.scorers().then(d => {
      if (d.scorers?.length > 0) setScorers(d.scorers);
    }).catch(() => setError("Using demo scorers data")).finally(() => setLoading(false));
  }, []);

  return (
    <div className="fade-up">
      <div className="page" style={{paddingTop:32}}>
        <div style={{marginBottom:28}}>
          <h1 className="font-mont" style={{fontSize:"clamp(28px,4vw,44px)",fontWeight:900,letterSpacing:"-0.02em"}}>Top Scorers</h1>
          <p style={{color:MUTED,fontSize:14,marginTop:6}}>Leading goalscorers at FIFA World Cup 2026</p>
        </div>
        <ErrorBanner msg={error} />
        {loading ? <Spinner /> : (
          <div className="g12">
            <div className="c8">
              <div className="glass" style={{overflow:"hidden"}}>
                <div style={{padding:"14px 20px",borderBottom:`1px solid ${BORDER}`,display:"flex",gap:24,fontSize:11,fontWeight:700,letterSpacing:"0.08em",color:MUTED,textTransform:"uppercase"}}>
                  <span style={{width:32}}>#</span>
                  <span style={{flex:1}}>Player</span>
                  <span style={{width:60,textAlign:"center"}}>Goals</span>
                  <span style={{width:60,textAlign:"center"}}>Assists</span>
                </div>
                {scorers.map((s,i) => <ScorerRow key={i} scorer={s} rank={i+1} />)}
              </div>
            </div>
            <div className="c4" style={{display:"flex",flexDirection:"column",gap:16}}>
              {/* Top 3 podium */}
              <div className="glass glass-blue" style={{padding:24,textAlign:"center"}}>
                <div style={{fontSize:11,fontWeight:700,color:BLUE_BRIGHT,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:16}}>🏆 Golden Boot Race</div>
                {scorers.slice(0,3).map((s,i) => (
                  <div key={i} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 0",borderBottom:i<2?`1px solid ${BORDER}`:"none"}}>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <span style={{fontSize:18}}>{["🥇","🥈","🥉"][i]}</span>
                      <div style={{textAlign:"left"}}>
                        <div style={{fontWeight:700,fontSize:13}}>{s.player?.name || s.name}</div>
                        <div style={{color:MUTED,fontSize:11}}>{s.team?.name || s.team}</div>
                      </div>
                    </div>
                    <div className="font-mont" style={{fontSize:24,fontWeight:900,color:[BLUE_BRIGHT,"#C0C0C0","#CD7F32"][i]}}>{s.goals}</div>
                  </div>
                ))}
              </div>
              {/* Stats card */}
              <div className="glass" style={{padding:20}}>
                <div style={{fontSize:11,fontWeight:700,color:MUTED,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:16}}>Tournament Stats</div>
                {[
                  {label:"Total Goals", val: scorers.reduce((a,s)=>a+(s.goals||0),0)},
                  {label:"Total Assists", val: scorers.reduce((a,s)=>a+(s.assists||0),0)},
                  {label:"Players on Board", val: scorers.length},
                ].map(st => (
                  <div key={st.label} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:`1px solid ${BORDER}`}}>
                    <span style={{color:MUTED,fontSize:13}}>{st.label}</span>
                    <span className="font-mont" style={{fontWeight:800,fontSize:20,color:BLUE_BRIGHT}}>{st.val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ScorerRow({ scorer: s, rank, mini }) {
  const name = s.player?.name || s.name || "?";
  const team = s.team?.name || s.team || "?";
  const rankColors = {1:"gold", 2:"silver", 3:"bronze"};

  return (
    <div className="scorer-row">
      <span className={`scorer-rank ${rankColors[rank]||""}`}>{rank}</span>
      <CrestImg crest={s.team?.crest} name={team} size="sm" />
      <div style={{flex:1}}>
        <div style={{fontWeight:700,fontSize:14}}>{name}</div>
        <div style={{color:MUTED,fontSize:12}}>{team}</div>
      </div>
      <div style={{display:"flex",gap:16,alignItems:"center"}}>
        <div style={{textAlign:"center"}}>
          <div className="font-mont" style={{fontSize:22,fontWeight:900,color:BLUE_BRIGHT}}>{s.goals}</div>
          {!mini && <div style={{color:MUTED,fontSize:10,letterSpacing:"0.06em"}}>GOALS</div>}
        </div>
        {!mini && (
          <div style={{textAlign:"center"}}>
            <div className="font-mont" style={{fontSize:22,fontWeight:900,color:"#FBBF24"}}>{s.assists||0}</div>
            <div style={{color:MUTED,fontSize:10,letterSpacing:"0.06em"}}>ASSISTS</div>
          </div>
        )}
      </div>
    </div>
  );
}

// Compare view

function ComparePage() {
  const [teams, setTeams] = useState([
    {id:1,name:"Argentina",shortName:"ARG",crest:null,pos:2,pts:6,gf:6,ga:3,gd:"+3",form:["W","W","D","W","W"]},
    {id:2,name:"France",shortName:"FRA",crest:null,pos:1,pts:9,gf:8,ga:1,gd:"+7",form:["W","L","W","W","W"]},
    {id:3,name:"Brazil",shortName:"BRA",crest:null,pos:1,pts:9,gf:9,ga:2,gd:"+7",form:["W","W","W","D","W"]},
    {id:4,name:"Germany",shortName:"GER",crest:null,pos:2,pts:6,gf:5,ga:2,gd:"+3",form:["W","D","W","L","W"]},
    {id:5,name:"Spain",shortName:"ESP",crest:null,pos:1,pts:6,gf:5,ga:0,gd:"+5",form:["W","W","D","W","W"]},
    {id:6,name:"England",shortName:"ENG",crest:null,pos:3,pts:4,gf:4,ga:3,gd:"+1",form:["D","W","L","W","D"]},
  ]);
  const [teamA, setTeamA] = useState(null);
  const [teamB, setTeamB] = useState(null);
  const [searchA, setSearchA] = useState("");
  const [searchB, setSearchB] = useState("");
  const [showA, setShowA] = useState(false);
  const [showB, setShowB] = useState(false);

  useEffect(() => {
    Promise.allSettled([api.teams(), api.standings()])
      .then(([teamsRes, standingsRes]) => {
        // Map standings by team ID
        const standingsMap = {};
        if (standingsRes.status === "fulfilled") {
          (standingsRes.value.standings || []).forEach(group => {
            (group.table || []).forEach(row => {
              standingsMap[row.team.id] = {
                pos: row.position,
                pts: row.points,
                gf: row.goalsFor,
                ga: row.goalsAgainst,
                gd: row.goalDifference >= 0 ? `+${row.goalDifference}` : `${row.goalDifference}`,
              };
            });
          });
        }

        if (teamsRes.status === "fulfilled" && teamsRes.value.teams?.length > 0) {
          const t = teamsRes.value.teams.map(team => ({
            id: team.id,
            name: team.name,
            shortName: team.shortName || team.tla || team.name,
            crest: team.crest,
            pos: standingsMap[team.id]?.pos || 0,
            pts: standingsMap[team.id]?.pts || 0,
            gf: standingsMap[team.id]?.gf || 0,
            ga: standingsMap[team.id]?.ga || 0,
            gd: standingsMap[team.id]?.gd || "0",
            form: ["?","?","?","?","?"],
          }));
          setTeams(t);
          setTeamA(t[0]); setTeamB(t[1]);
          setSearchA(t[0].name); setSearchB(t[1].name);
        } else {
          // Use static fallback data
          const fallback = [
            {id:1,name:"Argentina",shortName:"ARG",crest:null,pos:2,pts:6,gf:6,ga:3,gd:"+3",form:["W","W","D","W","W"]},
            {id:2,name:"France",shortName:"FRA",crest:null,pos:1,pts:9,gf:8,ga:1,gd:"+7",form:["W","L","W","W","W"]},
          ];
          setTeamA(fallback[0]); setTeamB(fallback[1]);
          setSearchA(fallback[0].name); setSearchB(fallback[1].name);
        }
      });
  }, []);

  if (!teamA || !teamB) return <Spinner />;

  const stats = [
    {label:"Points", a:teamA.pts, b:teamB.pts},
    {label:"Goals For", a:teamA.gf, b:teamB.gf},
    {label:"Goals Against", a:teamA.ga, b:teamB.ga},
  ];

  return (
    <div className="fade-up">
      <div className="page" style={{paddingTop:32}}>
        <div style={{marginBottom:28}}>
          <h1 className="font-mont" style={{fontSize:"clamp(28px,4vw,44px)",fontWeight:900,letterSpacing:"-0.02em"}}>Team Compare</h1>
          <p style={{color:MUTED,fontSize:14,marginTop:6}}>Head-to-head stats for any two World Cup squads</p>
        </div>

        {/* Selectors */}
        <div style={{display:"grid",gridTemplateColumns:"1fr auto 1fr",gap:20,alignItems:"center",marginBottom:40}}>
          <TeamPicker label="Team A" teams={teams} selected={teamA} search={searchA} setSearch={setSearchA} show={showA} setShow={setShowA} onSelect={t=>{setTeamA(t);setSearchA(t.name);setShowA(false);}} color={BLUE} />
          <div style={{textAlign:"center"}}>
            <div className="vs-ring">VS</div>
          </div>
          <TeamPicker label="Team B" teams={teams} selected={teamB} search={searchB} setSearch={setSearchB} show={showB} setShow={setShowB} onSelect={t=>{setTeamB(t);setSearchB(t.name);setShowB(false);}} color="#F59E0B" />
        </div>

        <div className="g12" style={{marginBottom:32}}>
          <div className="c8 glass" style={{padding:28}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
              <h3 className="font-mont" style={{fontWeight:700,fontSize:18}}>Statistical Comparison</h3>
              <div style={{display:"flex",gap:16,fontSize:12,fontWeight:700}}>
                <span style={{display:"flex",alignItems:"center",gap:5}}><span style={{width:10,height:10,background:BLUE,borderRadius:"50%",display:"inline-block"}} />{teamA.name}</span>
                <span style={{display:"flex",alignItems:"center",gap:5}}><span style={{width:10,height:10,background:"#F59E0B",borderRadius:"50%",display:"inline-block"}} />{teamB.name}</span>
              </div>
            </div>
            {stats.map(s => {
              const total = (s.a||0)+(s.b||0);
              const pa = total ? Math.round((s.a/total)*100) : 50;
              const pb = 100-pa;
              return (
                <div key={s.label} style={{marginBottom:24}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                    <span className="font-mont" style={{fontSize:24,fontWeight:900,color:BLUE_BRIGHT}}>{s.a}</span>
                    <span style={{fontSize:11,fontWeight:700,letterSpacing:"0.1em",color:MUTED,textTransform:"uppercase"}}>{s.label}</span>
                    <span className="font-mont" style={{fontSize:24,fontWeight:900,color:"#FBBF24"}}>{s.b}</span>
                  </div>
                  <div className="stat-track">
                    <div className="stat-a" style={{width:`${pa}%`}} />
                    <div className="stat-b" style={{width:`${pb}%`}} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="c4" style={{display:"flex",flexDirection:"column",gap:14}}>
            <FormCard team={teamA} />
            <FormCard team={teamB} />
            <div style={{background:`linear-gradient(135deg,${BLUE_DIM},rgba(59,130,246,0.05))`,border:`1px solid rgba(59,130,246,0.2)`,borderRadius:14,padding:20}}>
              <div style={{display:"flex",gap:10,alignItems:"flex-start"}}>
                <span className="ms ms-fill" style={{fontSize:22,color:BLUE_BRIGHT}}>psychology</span>
                <div>
                  <div style={{fontWeight:700,fontSize:15,marginBottom:6,color:BLUE_BRIGHT}}>Analysis</div>
                  <div style={{fontSize:13,lineHeight:1.6,color:MUTED}}>
                    {teamA.name} has {teamA.pts>=teamB.pts?"equal or more":"fewer"} points than {teamB.name}. {teamA.gf>teamB.gf?teamA.name+" is more prolific in attack.":teamB.name+" has better attacking numbers."}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TeamPicker({ label, teams, selected, search, setSearch, show, setShow, onSelect, color }) {
  const filtered = teams.filter(t => t.name.toLowerCase().includes(search.toLowerCase())).slice(0,8);
  
  const handleSearchChange = (e) => {
    // Filter character inputs
    const sanitizedVal = e.target.value.replace(/[^A-Za-z\s-]/g, "").slice(0, 50);
    setSearch(sanitizedVal);
    setShow(true);
  };

  return (
    <div className="glass" style={{padding:20,position:"relative",border:`1px solid ${color}33`}}>
      <div style={{position:"relative",marginBottom:16}}>
        <span className="ms" style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",color:MUTED,fontSize:18}}>search</span>
        <input 
          value={search} 
          onChange={handleSearchChange} 
          onFocus={()=>setShow(true)} 
          onBlur={()=>setTimeout(()=>setShow(false),200)}
          maxLength={50}
          style={{width:"100%",background:"rgba(255,255,255,0.04)",border:`1px solid ${BORDER}`,borderRadius:8,padding:"9px 12px 9px 36px",color:TEXT,fontSize:14,fontWeight:600}} 
        />
        {show && filtered.length > 0 && (
          <div style={{position:"absolute",top:"100%",left:0,right:0,background:SURFACE2,border:`1px solid ${color}44`,borderRadius:8,zIndex:100,maxHeight:200,overflowY:"auto"}}>
            {filtered.map(t => (
              <div key={t.id} onClick={()=>onSelect(t)} style={{padding:"10px 14px",cursor:"pointer",display:"flex",alignItems:"center",gap:10,fontSize:13,fontWeight:600}} onMouseDown={e=>e.preventDefault()}
                onMouseOver={e=>e.currentTarget.style.background=BLUE_DIM} onMouseOut={e=>e.currentTarget.style.background="transparent"}>
                <CrestImg crest={t.crest} name={t.name} size="sm" />{t.name}
              </div>
            ))}
          </div>
        )}
      </div>
      <div style={{textAlign:"center",padding:"12px 0"}}>
        <CrestImg crest={selected.crest} name={selected.name} size="lg" />
        <div className="font-mont" style={{fontWeight:800,fontSize:20,marginTop:10}}>{selected.name}</div>
        <div style={{color,fontSize:11,fontWeight:700,letterSpacing:"0.08em",marginTop:4}}>{label}</div>
      </div>
    </div>
  );
}

function FormCard({ team }) {
  return (
    <div className="glass" style={{padding:18}}>
      <div style={{fontWeight:600,fontSize:13,marginBottom:12,color:MUTED}}>{team.name} — Last 5</div>
      <div style={{display:"flex",gap:6}}>
        {team.form.map((f,i) => (
          <span key={i} className={`form-badge${f!=="?"?` form-${f}`:""}`} style={f==="?"?{background:"rgba(255,255,255,0.05)",color:MUTED,border:`1px solid ${BORDER}`}:{}}>{f}</span>
        ))}
      </div>
    </div>
  );
}

// FIFA TV view

function FifaTVPage() {
  return (
    <div className="fade-up">
      <div className="page" style={{paddingTop:32}}>
        <div style={{display:"flex",flexWrap:"wrap",justifyContent:"space-between",alignItems:"flex-end",gap:16,marginBottom:28}}>
          <div>
            <h1 className="font-mont" style={{fontSize:"clamp(28px,4vw,44px)",fontWeight:900,letterSpacing:"-0.02em",display:"flex",alignItems:"center",gap:12}}>
              FIFA TV <span className="ms ms-fill" style={{color:BLUE,fontSize:36}}>live_tv</span>
            </h1>
            <p style={{color:MUTED,fontSize:14,marginTop:6,maxWidth:480}}>Official FIFA highlights, player features, and World Cup archives.</p>
          </div>
          <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
            <a href="https://www.youtube.com/channel/UCpcTrCXblq78GZrTUTLWeBw" target="_blank" rel="noreferrer">
              <button className="btn-primary"><span className="ms ms-fill" style={{fontSize:18}}>play_circle</span> FIFA YouTube</button>
            </a>
            <a href="https://www.zee5.com/sports/football/fifa-world-cup/2026" target="_blank" rel="noreferrer">
              <button className="btn-purple">🇮🇳 Watch on Zee5</button>
            </a>
          </div>
        </div>

        <div className="glass glass-blue" style={{marginBottom:10,overflow:"hidden"}}>
          <div className="yt-wrap">
            <iframe src="https://www.youtube.com/embed/gX-V6l-3z4g" title="FIFA World Cup 2026 Official Highlights" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
          </div>
          <div style={{padding:24,display:"flex",flexWrap:"wrap",justifyContent:"space-between",alignItems:"center",gap:16}}>
            <div>
              <div style={{fontSize:11,fontWeight:700,color:BLUE_BRIGHT,letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:6}}>Featured</div>
              <h2 className="font-mont" style={{fontSize:"clamp(16px,2.5vw,24px)",fontWeight:800}}>⚽ FIFA World Cup 2026 — Official Highlights</h2>
            </div>
            <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
              <a href="https://www.youtube.com/channel/UCpcTrCXblq78GZrTUTLWeBw" target="_blank" rel="noreferrer">
                <button className="btn-primary" style={{fontSize:13}}>More on FIFA YouTube <span className="ms" style={{fontSize:16}}>open_in_new</span></button>
              </a>
              <a href="https://www.zee5.com/sports/football/fifa-world-cup/2026" target="_blank" rel="noreferrer">
                <button className="btn-purple" style={{fontSize:13}}>🇮🇳 Zee5 Live Stream</button>
              </a>
            </div>
          </div>
        </div>
        <p style={{color:MUTED,fontSize:11,marginBottom:36,opacity:0.5,textAlign:"center"}}>
          Video content belongs to FIFA. Embedded via YouTube's official embed API. © FIFA 2026
        </p>


      </div>
    </div>
  );
}

// Match details view

function MatchDetailPage({ matchId, goBack }) {
  const [matchData, setMatchData] = useState(null);
  const [h2h, setH2h] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    async function load(isInitial = false) {
      if (isInitial) setLoading(true);
      try {
        const res = await fetch(`/api/match?matchId=${matchId}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (active) {
          setMatchData(data.match);
          setH2h(data.h2h?.matches || []);
          setError(null);
        }
      } catch {
        if (active) {
          // Use mock fallback details
          const demoMatch = FB_MATCHES.find(m => m.id === Number(matchId)) || FB_MATCHES[0];
          const mockMatch = {
            ...demoMatch,
            venue: "MetLife Stadium, East Rutherford",
            referee: { name: "Szymon Marciniak" },
            competition: { name: "FIFA World Cup" },
            stage: demoMatch.stage || "ROUND_OF_16",
            homeTeam: {
              ...demoMatch.homeTeam,
              id: demoMatch.homeTeam?.id || 1,
              squad: getSquadForTeam(demoMatch.homeTeam?.name)
            },
            awayTeam: {
              ...demoMatch.awayTeam,
              id: demoMatch.awayTeam?.id || 2,
              squad: getSquadForTeam(demoMatch.awayTeam?.name)
            },
            goals: demoMatch.goals || [],
            bookings: demoMatch.bookings || []
          };
          
          setMatchData(mockMatch);
          setH2h([
            { utcDate: "2023-11-22T00:30:00Z", homeTeam: { name: "Brazil", shortName: "BRA" }, awayTeam: { name: "Argentina", shortName: "ARG" }, score: { fullTime: { home: 0, away: 1 } } },
            { utcDate: "2021-07-11T00:00:00Z", homeTeam: { name: "Brazil", shortName: "BRA" }, awayTeam: { name: "Argentina", shortName: "ARG" }, score: { fullTime: { home: 0, away: 1 } } },
          ]);
          setError(null);
        }
      } finally {
        if (active && isInitial) setLoading(false);
      }
    }
    if (matchId) {
      load(true);
      const t = setInterval(() => load(false), 15000);
      return () => {
        active = false;
        clearInterval(t);
      };
    }
  }, [matchId]);

  if (loading) return <Spinner />;

  if (error || !matchData) return (
    <div className="page" style={{paddingTop:32}}>
      <button onClick={() => goBack()} className="btn-ghost" style={{marginBottom:24,display:"flex",alignItems:"center",gap:8}}>
        <span className="ms">arrow_back</span> Back
      </button>
      <div className="glass" style={{padding:40,textAlign:"center"}}>
        <span style={{fontSize:40}}>⚽</span>
        <div style={{color:MUTED,marginTop:12}}>{error || "Match not found"}</div>
      </div>
    </div>
  );

  const m = matchData;
  const h = m.homeTeam?.name || "?";
  const a = m.awayTeam?.name || "?";
  const sh = m.score?.fullTime?.home ?? null;
  const sa = m.score?.fullTime?.away ?? null;
  const isLive = m.status === "IN_PLAY";
  const isFin = m.status === "FINISHED";
  const homeSquad = m.homeTeam?.squad || [];
  const awaySquad = m.awayTeam?.squad || [];
  const goals = m.goals || [];
  const bookings = m.bookings || [];

  return (
    <div className="fade-up">
      <div className="page" style={{paddingTop:28}}>

        {/* Back button */}
        <button onClick={() => goBack()} className="btn-ghost" style={{marginBottom:24,display:"flex",alignItems:"center",gap:8,fontSize:13,padding:"8px 16px"}}>
          <span className="ms">arrow_back</span> Back to Matches
        </button>

        {/* Match header */}
        <div className="glass glass-blue" style={{marginBottom:24,overflow:"hidden"}}>
          <div style={{padding:"12px 24px",borderBottom:`1px solid ${BORDER}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span style={{fontSize:12,fontWeight:700,color:BLUE_BRIGHT,letterSpacing:"0.08em"}}>
              {m.competition?.name || "FIFA World Cup"} · {m.stage?.replace(/_/g," ") || "Group Stage"}
            </span>
            <span className={isLive?"badge-live":isFin?"badge-ft":"badge-up"}>
              {isLive ? `LIVE ${m.minute}'` : isFin ? "FULL TIME" : m.utcDate ? new Date(m.utcDate).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}) : "TBD"}
            </span>
          </div>

          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"32px 48px"}}>
            <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:12,flex:1}}>
              <CrestImg crest={m.homeTeam?.crest} name={h} size="lg" />
              <div className="font-mont" style={{fontWeight:800,fontSize:22,textAlign:"center"}}>{h}</div>
            </div>
            <div style={{textAlign:"center",padding:"0 32px"}}>
              {sh !== null ? (
                <div className="font-mont" style={{fontSize:"clamp(48px,6vw,72px)",fontWeight:900,color:isLive?BLUE_BRIGHT:TEXT,letterSpacing:"-0.03em"}}>{sh} : {sa}</div>
              ) : (
                <>
                  <div className="font-mont" style={{fontSize:32,fontWeight:800,color:MUTED}}>vs</div>
                  {m.utcDate && <div style={{color:MUTED,fontSize:13,marginTop:8}}>{new Date(m.utcDate).toLocaleDateString([],{weekday:"short",month:"short",day:"numeric"})}</div>}
                </>
              )}
              {m.venue && <div style={{color:MUTED,fontSize:12,marginTop:8}}>📍 {m.venue}</div>}
            </div>
            <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:12,flex:1}}>
              <CrestImg crest={m.awayTeam?.crest} name={a} size="lg" />
              <div className="font-mont" style={{fontWeight:800,fontSize:22,textAlign:"center"}}>{a}</div>
            </div>
          </div>
        </div>

        <div className="g12" style={{marginBottom:24}}>

          {/* Goals timeline */}
          {goals.length > 0 && (
            <div className="c8">
              <div className="glass" style={{padding:24,marginBottom:16}}>
                <h3 className="font-mont" style={{fontWeight:700,fontSize:18,marginBottom:20,display:"flex",alignItems:"center",gap:8}}>
                  <span className="ms ms-fill" style={{color:BLUE}}>sports_soccer</span> Goals
                </h3>
                {goals.map((g,i) => {
                  const isHome = g.team?.id === m.homeTeam?.id;
                  return (
                    <div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderBottom:`1px solid ${BORDER}`}}>
                      <span style={{fontWeight:800,color:BLUE_BRIGHT,fontSize:13,fontFamily:"Montserrat,sans-serif",width:36}}>{g.minute}'</span>
                      {isHome ? (
                        <>
                          <span style={{flex:1,fontWeight:600,fontSize:14}}>{g.scorer?.name || "?"}</span>
                          <span style={{color:MUTED,fontSize:12}}>⚽</span>
                          <span style={{width:120,textAlign:"right",color:MUTED,fontSize:12}}></span>
                        </>
                      ) : (
                        <>
                          <span style={{flex:1,color:MUTED,fontSize:12}}></span>
                          <span style={{color:MUTED,fontSize:12}}>⚽</span>
                          <span style={{width:120,fontWeight:600,fontSize:14,textAlign:"right"}}>{g.scorer?.name || "?"}</span>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Bookings */}
              {bookings.length > 0 && (
                <div className="glass" style={{padding:24}}>
                  <h3 className="font-mont" style={{fontWeight:700,fontSize:18,marginBottom:20,display:"flex",alignItems:"center",gap:8}}>
                    <span style={{fontSize:18}}>🟨</span> Cards
                  </h3>
                  {bookings.map((b,i) => {
                    const isHome = b.team?.id === m.homeTeam?.id;
                    const cardColor = b.card === "RED_CARD" ? "#f87171" : "#FBBF24";
                    return (
                      <div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:"8px 0",borderBottom:`1px solid ${BORDER}`}}>
                        <span style={{fontWeight:800,color:BLUE_BRIGHT,fontSize:13,fontFamily:"Montserrat,sans-serif",width:36}}>{b.minute}'</span>
                        <span style={{width:12,height:16,background:cardColor,borderRadius:2,display:"inline-block",flexShrink:0}} />
                        <span style={{flex:1,fontWeight:600,fontSize:13}}>{b.player?.name || "?"}</span>
                        <span style={{color:MUTED,fontSize:12}}>{isHome ? h : a}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* H2H */}
          {h2h.length > 0 && (
            <div className={goals.length > 0 ? "c4" : "c8"}>
              <div className="glass" style={{padding:24}}>
                <h3 className="font-mont" style={{fontWeight:700,fontSize:18,marginBottom:20,display:"flex",alignItems:"center",gap:8}}>
                  <span className="ms ms-fill" style={{color:BLUE}}>history</span> Head to Head
                </h3>
                {h2h.slice(0,5).map((match,i) => {
                  const hh = match.homeTeam?.shortName || match.homeTeam?.name || "?";
                  const ha = match.awayTeam?.shortName || match.awayTeam?.name || "?";
                  const hs = match.score?.fullTime?.home;
                  const as_ = match.score?.fullTime?.away;
                  return (
                    <div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"10px 0",borderBottom:`1px solid ${BORDER}`,fontSize:13}}>
                      <span style={{color:MUTED,fontSize:11,width:60}}>{match.utcDate ? new Date(match.utcDate).toLocaleDateString([],{month:"short",year:"2-digit"}) : ""}</span>
                      <span style={{flex:1,fontWeight:600,textAlign:"right"}}>{hh}</span>
                      <span style={{background:BLUE_DIM,color:BLUE_BRIGHT,fontWeight:800,padding:"3px 10px",borderRadius:6,fontFamily:"Montserrat,sans-serif",minWidth:52,textAlign:"center"}}>{hs} - {as_}</span>
                      <span style={{flex:1,fontWeight:600}}>{ha}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* If no goals and no H2H show info */}
          {goals.length === 0 && h2h.length === 0 && (
            <div className="c8">
              <div className="glass" style={{padding:40,textAlign:"center"}}>
                <span style={{fontSize:36}}>📋</span>
                <div style={{color:MUTED,marginTop:12,fontSize:15}}>
                  {isFin ? "No detailed stats available for this match" : "Match details will appear once the game starts"}
                </div>
              </div>
            </div>
          )}

          {/* Match info sidebar */}
          <div className={goals.length > 0 || h2h.length > 0 ? "c4" : "c4"}>
            <div className="glass" style={{padding:20}}>
              <h3 className="font-mont" style={{fontWeight:700,fontSize:16,marginBottom:16}}>Match Info</h3>
              {[
                {label:"Competition", val: m.competition?.name || "FIFA World Cup"},
                {label:"Stage", val: m.stage?.replace(/_/g," ") || "Group Stage"},
                {label:"Date", val: m.utcDate ? new Date(m.utcDate).toLocaleDateString([],{weekday:"long",month:"long",day:"numeric"}) : "TBD"},
                {label:"Kickoff", val: m.utcDate ? new Date(m.utcDate).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}) : "TBD"},
                {label:"Venue", val: m.venue || "TBD"},
                {label:"Referee", val: m.referees?.[0]?.name || "TBD"},
              ].map(info => (
                <div key={info.label} style={{display:"flex",flexDirection:"column",padding:"10px 0",borderBottom:`1px solid ${BORDER}`}}>
                  <span style={{color:MUTED,fontSize:11,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:3}}>{info.label}</span>
                  <span style={{fontWeight:600,fontSize:13}}>{info.val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Squads */}
        {(homeSquad.length > 0 || awaySquad.length > 0) && (
          <div className="glass" style={{padding:24,marginBottom:24}}>
            <h3 className="font-mont" style={{fontWeight:700,fontSize:18,marginBottom:20,display:"flex",alignItems:"center",gap:8}}>
              <span className="ms ms-fill" style={{color:BLUE}}>groups</span> Squads
            </h3>
            <div className="grid-2">
              <div>
                <div style={{fontWeight:700,fontSize:15,marginBottom:12,color:BLUE_BRIGHT}}>{h}</div>
                {homeSquad.map((p,i) => (
                  <div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:`1px solid ${BORDER}`}}>
                    <span style={{width:28,height:28,borderRadius:"50%",background:BLUE_DIM,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:800,color:BLUE_BRIGHT,flexShrink:0}}>{p.shirtNumber || i+1}</span>
                    <span style={{fontSize:13,fontWeight:600}}>{p.name}</span>
                    <span style={{color:MUTED,fontSize:11,marginLeft:"auto"}}>{p.position}</span>
                  </div>
                ))}
              </div>
              <div>
                <div style={{fontWeight:700,fontSize:15,marginBottom:12,color:"#FBBF24"}}>{a}</div>
                {awaySquad.map((p,i) => (
                  <div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:`1px solid ${BORDER}`}}>
                    <span style={{width:28,height:28,borderRadius:"50%",background:"rgba(245,158,11,0.15)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:800,color:"#FBBF24",flexShrink:0}}>{p.shirtNumber || i+1}</span>
                    <span style={{fontSize:13,fontWeight:600}}>{p.name}</span>
                    <span style={{color:MUTED,fontSize:11,marginLeft:"auto"}}>{p.position}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Team modal component
function TeamModal({ team, onClose }) {
  const [squad, setSquad] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadTeam() {
      try {
        setLoading(true);
        const res = await fetch(`/api/teams?teamId=${team.id}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setSquad(data.squad || []);
      } catch {
        // Mock squad fallback data
        const fallbackSquad = [
          { name: "Alisson Becker", shirtNumber: 1, position: "Goalkeeper" },
          { name: "Marquinhos", shirtNumber: 4, position: "Defender" },
          { name: "Casemiro", shirtNumber: 5, position: "Midfielder" },
          { name: "Neymar Jr", shirtNumber: 10, position: "Forward" },
          { name: "Vinicius Jr", shirtNumber: 11, position: "Forward" },
          { name: "Richarlison", shirtNumber: 9, position: "Forward" },
          { name: "Lucas Paquetá", shirtNumber: 7, position: "Midfielder" },
        ];
        
        if (team.name !== "Brazil") {
          const initials = team.name.slice(0, 3).toUpperCase();
          const customized = fallbackSquad.map((p) => ({
            ...p,
            name: `${p.name.split(" ")[0]} (${initials})`
          }));
          setSquad(customized);
        } else {
          setSquad(fallbackSquad);
        }
      } finally {
        setLoading(false);
      }
    }
    if (team) loadTeam();
  }, [team]);

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(5,5,8,0.85)",backdropFilter:"blur(16px)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:9999,padding:20}}>
      <div className="glass glass-blue fade-up" style={{width:"100%",maxWidth:500,maxHeight:"90vh",display:"flex",flexDirection:"column",boxShadow:"0 20px 50px rgba(0,0,0,0.6)",border:"1px solid rgba(59,130,246,0.3)"}}>
        
        {/* Header */}
        <div style={{padding:"20px 24px",borderBottom:`1px solid ${BORDER}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div style={{display:"flex",alignItems:"center",gap:14}}>
            <CrestImg crest={team.crest} name={team.name} size="lg" />
            <div>
              <h2 className="font-mont" style={{fontSize:20,fontWeight:800,color:"#fff"}}>{team.name}</h2>
              <div style={{color:BLUE_BRIGHT,fontSize:11,fontWeight:700,letterSpacing:"0.06em",marginTop:2}}>WORLD CUP SQUAD</div>
            </div>
          </div>
          <button onClick={onClose} style={{background:"transparent",border:"none",color:MUTED,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",padding:4}}
            onMouseOver={e=>e.currentTarget.style.color="#fff"} onMouseOut={e=>e.currentTarget.style.color=MUTED}>
            <span className="ms" style={{fontSize:24}}>close</span>
          </button>
        </div>

        {/* Body */}
        <div style={{padding:24,overflowY:"auto",flex:1}}>
          {loading ? (
            <div style={{display:"flex",alignItems:"center",justifyContent:"center",padding:"40px 0",flexDirection:"column",gap:12}}>
              <div style={{width:32,height:32,border:`3px solid ${BLUE_DIM}`,borderTop:`3px solid ${BLUE}`,borderRadius:"50%",animation:"spin 0.8s linear infinite"}} />
              <div style={{color:MUTED,fontSize:12}}>Loading squad...</div>
            </div>
          ) : squad.length === 0 ? (
            <div style={{color:MUTED,textAlign:"center",padding:"20px 0"}}>No squad information available.</div>
          ) : (
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {squad.map((p,i) => (
                <div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 12px",background:"rgba(255,255,255,0.02)",border:`1px solid ${BORDER}`,borderRadius:8}}>
                  <span style={{width:26,height:26,borderRadius:"50%",background:BLUE_DIM,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:800,color:BLUE_BRIGHT,flexShrink:0}}>{p.shirtNumber || i+1}</span>
                  <span style={{fontSize:13,fontWeight:600,color:TEXT}}>{p.name}</span>
                  <span style={{color:MUTED,fontSize:11,marginLeft:"auto"}}>{p.position}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{padding:"14px 24px",borderTop:`1px solid ${BORDER}`,background:"rgba(0,0,0,0.2)",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div style={{fontSize:11,color:MUTED}}>FIFA World Cup 2026 Official Squad</div>
          <button className="btn-primary" style={{padding:"6px 16px",fontSize:12}} onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

// Main application router

export default function App() {
  const [page, setPage] = useState("home");
  const [matchId, setMatchId] = useState(null);
  const [selectedTeam, setSelectedTeam] = useState(null);

  // Handle navigation to match details
  const goToMatch = (id) => { setMatchId(id); setPage("match"); };
  const goBack = (to = "live") => { setMatchId(null); setPage(to); };

  const render = () => {
    switch(page) {
      case "home": return <HomePage setPage={setPage} goToMatch={goToMatch} />;
      case "live": return <LivePage goToMatch={goToMatch} />;
      case "standings": return <StandingsPage />;
      case "scorers": return <ScorersPage />;
      case "compare": return <ComparePage />;
      case "fifatv": return <FifaTVPage />;
      case "match": return <MatchDetailPage matchId={matchId} goBack={goBack} />;
      default: return <HomePage setPage={setPage} goToMatch={goToMatch} />;
    }
  };
  return (
    <>
      <NavBar page={page} setPage={setPage} onSelectTeam={(team) => setSelectedTeam(team)} />
      {render()}
      <BottomNav page={page} setPage={setPage} />
      {selectedTeam && (
        <TeamModal team={selectedTeam} onClose={() => setSelectedTeam(null)} />
      )}
    </>
  );
}
