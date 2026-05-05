const { useState, useEffect } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "heroVariant": "classic",
  "accent": "lime",
  "density": "comfort"
}/*EDITMODE-END*/;

function TweaksPanel({ open, onClose, values, onChange }) {
  if (!open) return null;
  const groups = [
    { key:"heroVariant", label:"Hero", options:[["classic","Classic"],["editorial","Editorial"],["dense","Dense"]] },
    { key:"accent", label:"Accent", options:[["lime","Lime"],["violet","Viola"],["mono","Mono"]] },
    { key:"density", label:"Densità", options:[["comfort","Comfort"],["compact","Compact"]] },
  ];
  return (
    <div className="tweaks tweaks--open">
      <div className="tweaks__head">
        <span>Tweaks</span>
        <button className="tweaks__close" onClick={onClose}>×</button>
      </div>
      <div className="tweaks__body">
        {groups.map(g => (
          <div key={g.key} className="tweak-group">
            <label className="tweak-group__label">{g.label}</label>
            <div className="tweak-options" style={{ gridTemplateColumns: `repeat(${g.options.length}, 1fr)` }}>
              {g.options.map(([v, label]) => (
                <button key={v} className={`tweak-opt ${values[g.key]===v?"tweak-opt--active":""}`} onClick={()=>onChange(g.key, v)}>{label}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function applyTweaks(values) {
  const root = document.documentElement;
  // accent
  const accentMap = {
    lime: { primary: "#b9ff69", primaryDark: "#9fe247", contrast: "#0a0a0a" },
    violet: { primary: "#7a42ff", primaryDark: "#5a28d9", contrast: "#ffffff" },
    mono: { primary: "#0a0a0a", primaryDark: "#2c2c2c", contrast: "#ffffff" },
  };
  const a = accentMap[values.accent] || accentMap.lime;
  root.style.setProperty("--brand-accent", a.primary);
  if (values.accent !== "lime") {
    root.style.setProperty("--brand-primary", values.accent === "mono" ? "#4400b3" : a.primary);
  }
  // density
  root.style.setProperty("--content-max", values.density === "compact" ? "1180px" : "1240px");
}

function Shell() {
  const [tweaks, setTweaks] = useState(() => {
    try { return { ...TWEAK_DEFAULTS, ...(JSON.parse(localStorage.getItem("fitp-tweaks")||"{}")) }; }
    catch { return TWEAK_DEFAULTS; }
  });
  const [tweaksOpen, setTweaksOpen] = useState(false);
  const [editModeActive, setEditModeActive] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");

  useEffect(() => { applyTweaks(tweaks); }, [tweaks]);

  useEffect(() => {
    const onMsg = (e) => {
      if (e.data?.type === "__activate_edit_mode") { setEditModeActive(true); setTweaksOpen(true); }
      if (e.data?.type === "__deactivate_edit_mode") { setEditModeActive(false); setTweaksOpen(false); }
    };
    window.addEventListener("message", onMsg);
    window.parent.postMessage({ type: "__edit_mode_available" }, "*");
    return () => window.removeEventListener("message", onMsg);
  }, []);

  useEffect(() => {
    const sections = ["overview","trajectory","baseline","short","medium","long","method"];
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) setActiveSection(e.target.id); });
    }, { rootMargin:"-40% 0px -55% 0px" });
    sections.forEach(s => { const el = document.getElementById(s); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);

  const setTweak = (k, v) => {
    const next = { ...tweaks, [k]: v };
    setTweaks(next);
    try { localStorage.setItem("fitp-tweaks", JSON.stringify(next)); } catch {}
    window.parent.postMessage({ type:"__edit_mode_set_keys", edits: { [k]: v } }, "*");
  };

  const R = window.REPORT;
  const links = [
    { id:"overview", label:"Panoramica" },
    { id:"trajectory", label:"Traiettoria" },
    { id:"baseline", label:"Baseline" },
    { id:"short", label:"Breve termine" },
    { id:"medium", label:"Medio termine" },
    { id:"long", label:"Lungo termine" },
    { id:"method", label:"Metodologia" },
  ];
  const fitpLogoSrc = "assets/logo-fitp.png";

  return (
    <React.Fragment>
      <nav className="topnav">
        <div className="topnav__inner">
          <div className="topnav__client">
            <img className="topnav__logo topnav__logo--fitp" src={fitpLogoSrc} alt="FITP" />
            <span>{R.brand.client}</span>
          </div>
          <span className="topnav__sep"></span>
          <div className="topnav__author"><strong style={{ color:"var(--ink)", fontWeight:500 }}>{R.brand.author}</strong></div>
          <div className="topnav__nav">
            {links.map(l => (
              <a key={l.id} href={`#${l.id}`} className={`topnav__link ${activeSection===l.id?"topnav__link--active":""}`}>{l.label}</a>
            ))}
          </div>
          <button className="topnav__cta" onClick={() => window.print()}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
            Scarica PDF
          </button>
        </div>
      </nav>

      <window.Hero />
      <window.TrajectorySection />
      <window.BaselineSection />
      <window.ShortTermSection />
      <window.MediumSection />
      <window.LongSection />
      <window.MethodologySection />

      <footer className="footer">
        <div className="footer__inner">
          <div className="footer__brand">
            <img className="topnav__logo topnav__logo--fitp" src={fitpLogoSrc} alt="FITP" />
            <span>Report ESG — {R.brand.client}</span>
          </div>
          <div className="footer__partner">
            <div>Analisi a cura di</div>
            <img className="footer__logo footer__logo--oe" src="assets/logo-openeconomics.svg" alt="OpenEconomics" />
          </div>
        </div>
      </footer>

      <TweaksPanel open={tweaksOpen} onClose={() => setTweaksOpen(false)} values={tweaks} onChange={setTweak} />
    </React.Fragment>
  );
}

const root = ReactDOM.createRoot(document.getElementById("app"));
root.render(<Shell />);
