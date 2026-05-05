const { useState, useMemo } = React;

// ============================================================
// HERO
// ============================================================
function Hero() {
  const R = window.REPORT;
  const base = R.horizons[0], short = R.horizons[1], long = R.horizons[3];
  return (
    <section id="overview" className="hero">
      <div className="container">
        <div className="hero__eyebrow">{R.brand.client} · {R.brand.date}</div>
        <h1 className="hero__title">{R.brand.title} — <em>Proiezione Rating</em> 2024–2027+</h1>
        <p className="hero__lead">
          Valutazione dello stato ESG attuale della Federazione e traiettoria di miglioramento su tre orizzonti temporali.
        </p>

        <div className="hero-kpis">
          <div className="hero-kpi">
            <div className="hero-kpi__label">Baseline 2024</div>
            <div className="hero-kpi__value">{base.score.toFixed(2).replace(".",",")}<span className="hero-kpi__unit">/100</span></div>
            <div className="hero-kpi__badge">{base.rating}</div>
          </div>
          <div className="hero-kpi">
            <div className="hero-kpi__label">Breve 2025</div>
            <div className="hero-kpi__value">{short.score.toFixed(2).replace(".",",")}<span className="hero-kpi__unit">/100</span></div>
            <div className="hero-kpi__badge">{short.rating}</div>
            <div className="hero-kpi__sub">+16,37 punti vs baseline</div>
          </div>
          <div className="hero-kpi">
            <div className="hero-kpi__label">Lungo 2027+</div>
            <div className="hero-kpi__value">{long.score.toFixed(2).replace(".",",")}<span className="hero-kpi__unit">/100</span></div>
            <div className="hero-kpi__badge">{long.rating}</div>
            <div className="hero-kpi__sub">Maturità ESG completa</div>
          </div>
        </div>

        <div className="hero__meta">
          <div><strong>Committente</strong>{R.brand.client}</div>
          <div><strong>Analisi</strong>{R.brand.author}</div>
          <div><strong>Periodo</strong>Baseline 2024 → Proiezione 2027+</div>
          <div><strong>Metodologia</strong>Questionario ESG · 3 dimensioni · 9 livelli di rating</div>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// TRAJECTORY
// ============================================================
function TrajectorySection() {
  const R = window.REPORT;
  const [seriesFocus, setSeriesFocus] = useState(null);
  return (
    <section id="trajectory">
      <div className="container">
        <div className="section-head">
          <span className="section-head__num">01 / TRAIETTORIA</span>
          <h2 className="section-head__title">La traiettoria di miglioramento</h2>
          <span className="section-head__kicker">4 orizzonti · 3 dimensioni</span>
        </div>

        <div className="traj">
          <div className="traj__head">
            <div className="traj__title">Score ESG complessivo e per dimensione</div>
            <div className="traj__legend">
              <span
                className="traj__legend-item"
                style={{ opacity: seriesFocus === null || seriesFocus === "overall" ? 1 : 0.45, cursor: "pointer" }}
                onClick={() => setSeriesFocus(seriesFocus === "overall" ? null : "overall")}
              >
                <span className="traj__legend-dot" style={{background:"#0a0a0a"}}></span>Complessivo
              </span>
              {["E","S","G"].map(k => (
                <span
                  key={k}
                  className="traj__legend-item"
                  style={{ opacity: seriesFocus === null || seriesFocus === k ? 1 : 0.45, cursor: "pointer" }}
                  onClick={() => setSeriesFocus(seriesFocus === k ? null : k)}
                >
                  <span className="traj__legend-dot" style={{background:`var(--dim-${k})`}}></span>{k}
                </span>
              ))}
            </div>
          </div>
          <div className="traj__chart"><window.TrajectoryChart horizons={R.horizons} seriesFocus={seriesFocus} /></div>
          <div className="traj__stops">
            {R.horizons.map(h => (
              <div key={h.id}>
                <div className="traj-stop__year">{h.year}</div>
                <div className="traj-stop__label">{h.label}</div>
                <div className="traj-stop__score">{h.score.toFixed(2).replace(".",",")}</div>
                <span className="traj-stop__rating">{h.rating}</span>
                <div className="traj-stop__driver">{h.driver}</div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}

// ============================================================
// BASELINE
// ============================================================
function BaselineSection() {
  const R = window.REPORT;
  const base = R.horizons[0], short = R.horizons[1];
  const dimColors = { E:"var(--dim-E)", S:"var(--dim-S)", G:"var(--dim-G)" };
  const [gapsOpen, setGapsOpen] = useState(false);
  const [hoveredDim, setHoveredDim] = useState(null);
  return (
    <section id="baseline">
      <div className="container">
        <div className="section-head">
          <span className="section-head__num">02 / BASELINE 2024</span>
          <h2 className="section-head__title">Lo stato ESG attuale</h2>
          <span className="section-head__kicker">Score {base.score.toFixed(2).replace(".",",")} · {base.rating}</span>
        </div>

        <div className="dim-grid" onMouseLeave={() => setHoveredDim(null)}>
          {["E","S","G"].map(k => {
            const meta = R.dimensionMeta[k];
            const b = base.dimensions[k], s = short.dimensions[k];
            const isHover = hoveredDim !== null;
            const isActive = hoveredDim === k;
            return (
              <div
                key={k}
                className="dim-card"
                onMouseEnter={() => setHoveredDim(k)}
                style={{
                  "--dim-color": dimColors[k],
                  opacity: isHover ? (isActive ? 1 : 0.35) : 1,
                  transform: isActive ? "translateY(-4px) scale(1.01)" : "translateY(0) scale(1)",
                  boxShadow: isActive ? "0 18px 40px rgba(0,0,0,0.08)" : "none",
                  transition: "opacity 0.25s ease, transform 0.25s ease, box-shadow 0.25s ease",
                }}
              >
                <div className="dim-card__head">
                  <span className="dim-card__tag"><span className="dim-card__tag-dot"></span>Dimensione {k}</span>
                  <span className="dim-card__delta">+{(s.score-b.score).toFixed(2).replace(".",",")}</span>
                </div>
                <div className="dim-card__title">{meta.label}</div>
                <div className="dim-card__full">{meta.full}</div>
                <div className="dim-card__bars">
                  <div>
                    <div className="dim-bar__label"><span>2024 · {b.rating}</span><strong>{b.score.toFixed(2).replace(".",",")}</strong></div>
                    <div className="dim-bar__track"><div className="dim-bar__fill dim-bar__fill--muted" style={{width:`${b.score}%`}}></div></div>
                  </div>
                  <div>
                    <div className="dim-bar__label"><span>2025 · {s.rating}</span><strong>{s.score.toFixed(2).replace(".",",")}</strong></div>
                    <div className="dim-bar__track"><div className="dim-bar__fill" style={{width:`${s.score}%`}}></div></div>
                  </div>
                </div>
                <p className="dim-card__note">{meta.note}</p>
              </div>
            );
          })}
        </div>
        {false && (
        <div className="gap-accordion" style={{ marginTop:"48px" }}>
          <button type="button" className="gap-accordion__summary" onClick={() => setGapsOpen(v => !v)} aria-expanded={gapsOpen}>
            <div style={{ display:"flex", alignItems:"baseline", justifyContent:"space-between", gap:"16px", marginBottom:"20px", width:"100%" }}>
              <span style={{ display:"inline-flex", alignItems:"center", gap:"8px", fontSize:"13px", color:"var(--ink-3)" }}>Clicca per espandere <span className={`gap-accordion__chev ${gapsOpen ? "gap-accordion__chev--open" : ""}`} aria-hidden="true">⌄</span></span>
            </div>
          </button>
          {gapsOpen && (
            <div className="gap-grid">
              {R.gaps.map((g,i) => (
                <div key={i} className={`gap-card ${g.resolution.startsWith("Colmato") ? "gap-card--resolved" : ""}`}>
                  <div>
                    <div className="gap-card__head">
                      <div className="gap-card__label">{g.label}</div>
                      <span className="gap-card__id">{g.id}</span>
                    </div>
                    <div className="gap-card__desc">{g.desc}</div>
                    <div className="gap-card__res">
                      <small>Risoluzione</small>
                      {g.resolution}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        )}
      </div>
    </section>
  );
}

// ============================================================
// SHORT TERM
// ============================================================
function ShortTermSection() {
  const R = window.REPORT;
  const [dimFilter, setDimFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [openId, setOpenId] = useState(null);

  const dimColors = { E:"var(--dim-E)", S:"var(--dim-S)", G:"var(--dim-G)" };
  const statusColors = { "Confermato":"var(--status-confirmed)", "In sospeso":"var(--status-pending)", "Condizionato":"var(--status-conditional)" };

  const counts = useMemo(() => {
    const byDim = { E:0, S:0, G:0 };
    const byStat = { "Confermato":0, "In sospeso":0, "Condizionato":0 };
    R.interventions.forEach(i => { byDim[i.dim]++; byStat[i.status]++; });
    return { byDim, byStat };
  }, []);

  const filtered = R.interventions.filter(i =>
    (dimFilter === "ALL" || i.dim === dimFilter) &&
    (statusFilter === "ALL" || i.status === statusFilter)
  );

  return (
    <section id="short">
      <div className="container">
        <div className="wf">
          <div className="wf__head">
            <div className="wf__title">Contributo di ogni dimensione al salto 67,87 → 84,24</div>
            <div className="wf__sub">Decomposizione del miglioramento dello score complessivo nelle tre dimensioni ESG. I valori rappresentano il contributo ponderato di ciascuna dimensione al passaggio dalla baseline 2024 alla proiezione 2025.</div>
          </div>
          <div className="wf__chart"><window.Waterfall horizons={R.horizons} /></div>
        </div>

        <div className="section-head">
          <span className="section-head__num">03 / BREVE TERMINE 2025</span>
          <h2 className="section-head__title">Come si raggiunge AA+</h2>
          <span className="section-head__kicker">Score {R.horizons[1].score.toFixed(2).replace(".",",")} / 100 · {R.horizons[1].rating}</span>
        </div>

        <div style={{ marginTop:"48px" }}>
          <div style={{ display:"flex", alignItems:"baseline", justifyContent:"space-between", marginBottom:"20px" }}>
            <h3 style={{ fontSize:"20px", fontWeight:600, letterSpacing:"-0.01em" }}>I 20 interventi mappati</h3>
            <span style={{ fontSize:"13px", color:"var(--ink-3)" }}>{filtered.length} visualizzati · clicca una riga per i dettagli</span>
          </div>

          <div className="int-controls">
            <span className="int-controls__label">Dimensione</span>
            <button className={`int-chip ${dimFilter==="ALL"?"int-chip--active":""}`} onClick={()=>setDimFilter("ALL")}>Tutte<span className="int-chip__count">20</span></button>
            {["E","S","G"].map(k => (
              <button key={k} className={`int-chip ${dimFilter===k?"int-chip--active":""}`} onClick={()=>setDimFilter(k)}>
                <span style={{ width:8, height:8, borderRadius:"50%", background:dimColors[k], display:"inline-block" }}></span>
                {R.dimensionMeta[k].label}<span className="int-chip__count">{counts.byDim[k]}</span>
              </button>
            ))}
            <span className="int-controls__sep"></span>
            <span className="int-controls__label">Stato</span>
            <button className={`int-chip ${statusFilter==="ALL"?"int-chip--active":""}`} onClick={()=>setStatusFilter("ALL")}>Tutti</button>
            {Object.keys(statusColors).map(s => (
              <button key={s} className={`int-chip ${statusFilter===s?"int-chip--active":""}`} onClick={()=>setStatusFilter(s)}>
                <span style={{ width:8, height:8, borderRadius:"50%", background:statusColors[s], display:"inline-block" }}></span>
                {s}<span className="int-chip__count">{counts.byStat[s]}</span>
              </button>
            ))}
          </div>

          <div className="int-list">
            {filtered.map(i => {
              const open = openId === i.n;
              return (
                <React.Fragment key={i.n}>
                  <div className={`int-row ${open?"int-row--open":""}`} onClick={() => setOpenId(open?null:i.n)}>
                    <div className="int-row__n">#{String(i.n).padStart(2,"0")}</div>
                    <div>
                      <span className="int-row__dim" style={{ "--dim-color": dimColors[i.dim] }}>{i.dim}</span>
                      <span className="int-row__id">{i.id}</span>
                    </div>
                    <div className="int-row__title">{i.title}</div>
                    <div className="int-row__q">{i.q}</div>
                    <div className="int-row__status">
                      <span className="int-row__status-dot" style={{ background: statusColors[i.status] }}></span>
                      {i.status}
                    </div>
                    <div className="int-row__chev">›</div>
                  </div>
                  {open && (
                    <div className="int-detail">
                      <div className="int-detail__inner">
                        <div className="int-detail__row">
                          <div className="int-detail__k">Domanda</div>
                          <div className="int-detail__v">{i.q}</div>
                        </div>
                        <div className="int-detail__row">
                          <div className="int-detail__k">Variazione</div>
                          <div className="int-detail__v"><strong>{i.change}</strong></div>
                        </div>
                        <div className="int-detail__row">
                          <div className="int-detail__k">Documento</div>
                          <div className="int-detail__v">
                            <span className="doc-name">{i.doc}</span>
                            {i.docNote && <span style={{ color:"var(--ink-4)", fontSize:"12px", marginLeft:"8px" }}>· {i.docNote}</span>}
                          </div>
                        </div>
                        <div className="int-detail__row">
                          <div className="int-detail__k">ID Voce</div>
                          <div className="int-detail__v" style={{ fontFamily:"var(--font-family-mono)" }}>{i.id}</div>
                        </div>
                        <div className="int-detail__row">
                          <div className="int-detail__k">Stato</div>
                          <div className="int-detail__v" style={{ color: statusColors[i.status], fontWeight:500 }}>{i.status}</div>
                        </div>
                      </div>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// MEDIUM TERM
// ============================================================
function MediumSection() {
  const R = window.REPORT;
  const base = R.horizons[0];
  const medium = R.horizons[2];
  const mediumTables = R.mediumTables;
  const [openId, setOpenId] = useState(null);
  const [dimFilter, setDimFilter] = useState("ALL");
  const counts = useMemo(() => {
    const byDim = { E:0, S:0, G:0 };
    mediumTables.dimensions.forEach(dim => {
      dim.rows.forEach(row => {
        byDim[dim.id]++;
      });
    });
    return { byDim };
  }, [mediumTables]);
  const rows = useMemo(() => (
    mediumTables.dimensions.flatMap(dim => (
      dim.rows.map(row => ({
        ...row,
        dimId: dim.id,
        dimTitle: dim.title,
      }))
    ))
  ), [mediumTables]);
  const filtered = rows.filter(row =>
    (dimFilter === "ALL" || row.dimId === dimFilter)
  );
  return (
    <section id="medium">
      <div className="container">
        <div className="section-head">
          <span className="section-head__num">04 / MEDIO TERMINE</span>
          <h2 className="section-head__title">Consolidamento e rafforzamento</h2>
          <span className="section-head__kicker">Score {medium.score.toFixed(2).replace(".",",")} / 100 · {medium.rating}</span>
        </div>
        <div className="medium-summary">
          <div className="medium-summary__head">
            <div className="medium-summary__eyebrow">Riepilogo scenario 2026</div>
            <div className="medium-summary__title">{mediumTables.overview.title}</div>
          </div>
          <div className="medium-summary__stats">
            <div className="medium-summary__stat">
              <span>Score proiettato</span>
              <strong>{mediumTables.overview.score}</strong>
            </div>
            <div className="medium-summary__stat">
              <span>Rating</span>
              <strong>{mediumTables.overview.rating}</strong>
            </div>
            <div className="medium-summary__stat">
              <span>Delta</span>
              <strong>{mediumTables.overview.delta}</strong>
            </div>
          </div>
        </div>

        <div style={{ marginTop:"48px" }}>
          <div style={{ display:"flex", alignItems:"baseline", justifyContent:"space-between", marginBottom:"20px" }}>
            <h3 style={{ fontSize:"20px", fontWeight:600, letterSpacing:"-0.01em" }}>Le sezioni E, S e G del medio termine</h3>
            <span style={{ fontSize:"13px", color:"var(--ink-3)" }}>{filtered.length} visualizzati · clicca una riga per i dettagli</span>
          </div>

          <div className="int-controls">
            <span className="int-controls__label">Dimensione</span>
            <button className={`int-chip ${dimFilter==="ALL"?"int-chip--active":""}`} onClick={()=>setDimFilter("ALL")}>Tutte<span className="int-chip__count">{rows.length}</span></button>
            {["E","S","G"].map(k => (
              <button key={k} className={`int-chip ${dimFilter===k?"int-chip--active":""}`} onClick={()=>setDimFilter(k)}>
                <span style={{ width:8, height:8, borderRadius:"50%", background:`var(--dim-${k})`, display:"inline-block" }}></span>
                {R.dimensionMeta[k].label}<span className="int-chip__count">{counts.byDim[k]}</span>
              </button>
            ))}
          </div>

          <div className="int-list int-list--medium int-list--unified-medium">
            {filtered.map(row => {
              const rowId = `${row.dimId}-${row.n}`;
              const open = openId === rowId;
              const [idPart, titlePart] = row.intervention.split(" ? ");
              return (
                <React.Fragment key={rowId}>
                  <div className={`int-row int-row--medium ${open ? "int-row--open" : ""}`} onClick={() => setOpenId(open ? null : rowId)}>
                    <div className="int-row__n">#{String(row.n).padStart(2,"0")}</div>
                    <div>
                      <span className="int-row__dim" style={{ "--dim-color": `var(--dim-${row.dimId})` }}>{row.dimId}</span>
                      <span className="int-row__id">{idPart}</span>
                    </div>
                    <div className="int-row__title">{titlePart}</div>
                    <div className="int-row__q">{row.question}</div>
                    <div className="int-row__chev">&rsaquo;</div>
                  </div>
                  {open && (
                    <div className="int-detail int-detail--medium">
                      <div className="int-detail__inner">
                        <div className="int-detail__row">
                          <div className="int-detail__k">Dimensione</div>
                          <div className="int-detail__v">{row.dimTitle}</div>
                        </div>
                        <div className="int-detail__row">
                          <div className="int-detail__k">Domanda</div>
                          <div className="int-detail__v">{row.question}</div>
                        </div>
                        <div className="int-detail__row">
                          <div className="int-detail__k">Intervento</div>
                          <div className="int-detail__v"><strong>{row.intervention}</strong></div>
                        </div>
                        <div className="int-detail__row">
                          <div className="int-detail__k">Evidenza</div>
                          <div className="int-detail__v">{row.evidence}</div>
                        </div>
                      </div>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        <div className="medium-dimensions">
          {mediumTables.dimensions.map(dim => (
            <div key={dim.id} className="medium-dim">
              <div className="medium-dim__head">
                <div>
                  <div className="medium-dim__eyebrow">{dim.id}</div>
                  <h3 className="medium-dim__title">{dim.title}</h3>
                  <div className="medium-dim__sub">{dim.scoreLine}</div>
                </div>
                <span className="medium-dim__delta">{dim.delta}</span>
              </div>

              <div className="int-list int-list--medium">
                {dim.rows.map(row => {
                  const rowId = `${dim.id}-${row.n}`;
                  const open = openId === rowId;
                  return (
                    <React.Fragment key={rowId}>
                      <div className={`int-row int-row--medium ${open ? "int-row--open" : ""}`} onClick={() => setOpenId(open ? null : rowId)}>
                        <div className="int-row__n">#{String(row.n).padStart(2,"0")}</div>
                        <div>
                          <span className="int-row__dim" style={{ "--dim-color": `var(--dim-${dim.id})` }}>{dim.id}</span>
                          <span className="int-row__id">{row.intervention.split(" — ")[0]}</span>
                        </div>
                        <div className="int-row__title">{row.intervention.split(" — ")[1]}</div>
                        <div className="int-row__q">{row.question}</div>
                        <div className="int-row__chev">&rsaquo;</div>
                      </div>
                      {open && (
                        <div className="int-detail int-detail--medium">
                          <div className="int-detail__inner">
                            <div className="int-detail__row">
                              <div className="int-detail__k">Domanda</div>
                              <div className="int-detail__v">{row.question}</div>
                            </div>
                            <div className="int-detail__row">
                              <div className="int-detail__k">Intervento</div>
                              <div className="int-detail__v"><strong>{row.intervention}</strong></div>
                            </div>
                            <div className="int-detail__row">
                              <div className="int-detail__k">Evidenza</div>
                              <div className="int-detail__v">{row.evidence}</div>
                            </div>
                          </div>
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================
// LONG TERM
// ============================================================
function LongSection() {
  const R = window.REPORT;
  const longTables = R.longTables;
  const [openId, setOpenId] = useState(null);
  const [dimFilter, setDimFilter] = useState("ALL");

  const counts = useMemo(() => {
    const byDim = { E:0, S:0, G:0 };
    longTables.dimensions.forEach(dim => {
      dim.rows.forEach(row => {
        byDim[dim.id]++;
      });
    });
    return { byDim };
  }, [longTables]);

  const rows = useMemo(() => (
    longTables.dimensions.flatMap(dim => (
      dim.rows.map(row => ({
        ...row,
        dimId: dim.id,
        dimTitle: dim.title,
      }))
    ))
  ), [longTables]);

  const filtered = rows.filter(row =>
    (dimFilter === "ALL" || row.dimId === dimFilter)
  );

  return (
    <section id="long">
      <div className="container">
        <div className="section-head">
          <span className="section-head__num">05 / LUNGO TERMINE 2027+</span>
          <h2 className="section-head__title">Maturità ESG completa</h2>
          <span className="section-head__kicker">Score {longTables.overview.score} · {longTables.overview.rating}</span>
        </div>

        <div className="medium-summary">
          <div className="medium-summary__head">
            <div className="medium-summary__eyebrow">Sintesi finale 2027+</div>
            <div className="medium-summary__title">{longTables.overview.title}</div>
          </div>
          <div className="medium-summary__stats">
            <div className="medium-summary__stat">
              <span>Score proiettato</span>
              <strong>{longTables.overview.score}</strong>
            </div>
            <div className="medium-summary__stat">
              <span>Rating</span>
              <strong>{longTables.overview.rating}</strong>
            </div>
            <div className="medium-summary__stat">
              <span>Delta baseline</span>
              <strong>{longTables.overview.deltaBaseline}</strong>
            </div>
          </div>
        </div>

        <div style={{ marginTop:"48px" }}>
          <div style={{ display:"flex", alignItems:"baseline", justifyContent:"space-between", marginBottom:"20px" }}>
            <h3 style={{ fontSize:"20px", fontWeight:600, letterSpacing:"-0.01em" }}>Le sezioni E, S e G del lungo termine</h3>
            <span style={{ fontSize:"13px", color:"var(--ink-3)" }}>{filtered.length} visualizzati · clicca una riga per i dettagli</span>
          </div>

          <div className="int-controls">
            <span className="int-controls__label">Dimensione</span>
            <button className={`int-chip ${dimFilter==="ALL"?"int-chip--active":""}`} onClick={()=>setDimFilter("ALL")}>Tutte<span className="int-chip__count">{rows.length}</span></button>
            {["E","S","G"].map(k => (
              <button key={k} className={`int-chip ${dimFilter===k?"int-chip--active":""}`} onClick={()=>setDimFilter(k)}>
                <span style={{ width:8, height:8, borderRadius:"50%", background:`var(--dim-${k})`, display:"inline-block" }}></span>
                {R.dimensionMeta[k].label}<span className="int-chip__count">{counts.byDim[k]}</span>
              </button>
            ))}
          </div>

          <div className="int-list int-list--medium int-list--unified-medium">
            {filtered.map(row => {
              const rowId = `${row.dimId}-${row.n}`;
              const open = openId === rowId;
              return (
                <React.Fragment key={rowId}>
                  <div className={`int-row int-row--medium ${open ? "int-row--open" : ""}`} onClick={() => setOpenId(open ? null : rowId)}>
                    <div className="int-row__n">#{String(row.n).padStart(2,"0")}</div>
                    <div>
                      <span className="int-row__dim" style={{ "--dim-color": `var(--dim-${row.dimId})` }}>{row.dimId}</span>
                      <span className="int-row__id">{row.intervention.split(" ? ")[0]}</span>
                    </div>
                    <div className="int-row__title">{row.intervention.split(" ? ")[1]}</div>
                    <div className="int-row__q">{row.question}</div>
                    <div className="int-row__chev">&rsaquo;</div>
                  </div>
                  {open && (
                    <div className="int-detail int-detail--medium">
                      <div className="int-detail__inner">
                        <div className="int-detail__row">
                          <div className="int-detail__k">Dimensione</div>
                          <div className="int-detail__v">{row.dimTitle}</div>
                        </div>
                        <div className="int-detail__row">
                          <div className="int-detail__k">Domanda</div>
                          <div className="int-detail__v">{row.question}</div>
                        </div>
                        <div className="int-detail__row">
                          <div className="int-detail__k">Intervento</div>
                          <div className="int-detail__v"><strong>{row.intervention}</strong></div>
                        </div>
                        <div className="int-detail__row">
                          <div className="int-detail__k">Azioni</div>
                          <div className="int-detail__v">{row.evidence}</div>
                        </div>
                      </div>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// METHODOLOGY
// ============================================================
function MethodologySection() {
  const R = window.REPORT;
  return (
    <section id="method">
      <div className="container">
        <div className="section-head">
          <span className="section-head__num">06 / METODOLOGIA</span>
          <h2 className="section-head__title">Come è costruita la valutazione</h2>
        </div>
        <div className="method-grid">
          <div className="method-block">
            <h4>Obiettivo</h4>
            <p>{R.methodology.objective}</p>
          </div>
          <div className="method-block">
            <h4>Framework</h4>
            <p>{R.methodology.framework}</p>
          </div>
          <div className="method-block">
            <h4>Logica di proiezione</h4>
            <p>{R.methodology.projection}</p>
          </div>
          <div className="method-block">
            <h4>Assunzioni e caveat</h4>
            <p>{R.methodology.assumptions}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

Object.assign(window, { Hero, TrajectorySection, BaselineSection, ShortTermSection, MediumSection, LongSection, MethodologySection });
