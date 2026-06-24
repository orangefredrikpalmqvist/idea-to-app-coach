// Embedded sample data (6 realistic-ish opportunities)
const DATA = [
  {
    id: 1,
    account: 'Contoso Manufacturing',
    title: 'Modernize factory analytics for predictive maintenance',
    signals: ['increased downtime', 'edge sensors rollout', 'legacy SCADA'],
    urgency: 4,
    impact: 5,
    solutionPlays: ['Azure IoT', 'Data & AI'],
    suggestedActions: ['Run a quick readiness assessment', 'Prototype sensor ingestion to Azure IoT Hub', 'Scope predictive maintenance PoC'],
    technicalConsiderations: 'Large on-premises SCADA integration. Need edge gateway and data schema mapping.'
  },
  {
    id: 2,
    account: 'Fabrikam Retail',
    title: 'Improve customer personalization across channels',
    signals: ['declining repeat purchases', 'CRM upgrade planned'],
    urgency: 3,
    impact: 4,
    solutionPlays: ['Dynamics 365', 'Data & AI'],
    suggestedActions: ['Align CRM fields for customer 360', 'Prototype personalization with ML model on purchase history'],
    technicalConsiderations: 'Data quality issues in CRM; need ETL and consent tracking.'
  },
  {
    id: 3,
    account: 'Coastline Bank',
    title: 'Migrate core systems to reduce maintenance cost',
    signals: ['increasing infra costs', 'policy deprecations'],
    urgency: 5,
    impact: 5,
    solutionPlays: ['Azure Migration', 'Security & Compliance'],
    suggestedActions: ['Perform TCO analysis', 'Identify low-risk candidate systems for lift-and-shift'],
    technicalConsiderations: 'Regulatory constraints and data residency require careful planning.'
  },
  {
    id: 4,
    account: 'HealthTrust Clinics',
    title: 'Secure patient telehealth platform',
    signals: ['new telehealth program', 'PII concerns'],
    urgency: 4,
    impact: 4,
    solutionPlays: ['Security & Compliance', 'Azure App Services'],
    suggestedActions: ['Define data flows and consent model', 'Proof of concept for secure video integration'],
    technicalConsiderations: 'Requires end-to-end encryption and audit logging.'
  },
  {
    id: 5,
    account: 'GreenEnergy Co',
    title: 'Optimize grid forecasting with ML',
    signals: ['variable renewable supply', 'investment in analytics team'],
    urgency: 2,
    impact: 4,
    solutionPlays: ['Data & AI', 'Azure Synapse'],
    suggestedActions: ['Curate historical generation and weather data', 'Build a forecasting pipeline'],
    technicalConsiderations: 'Data alignment across meters and external weather feeds needed.'
  },
  {
    id: 6,
    account: 'Contoso Manufacturing',
    title: 'Consolidate licensing and lower SaaS spend',
    signals: ['multiple overlapping SaaS contracts', 'procurement review'],
    urgency: 3,
    impact: 3,
    solutionPlays: ['Cost Management', 'Azure Migration'],
    suggestedActions: ['Inventory current SaaS contracts', 'Recommend consolidation targets'],
    technicalConsiderations: 'Integration points vary; some legacy systems may be impacted.'
  }
];

// App state
let state = {
  search: '',
  minUrgency: 0,
  minImpact: 0,
  solutionPlay: 'any',
  selectedId: null
};

function computePriority(record){
  // Weighted priority: urgency 60%, impact 40%, normalized to 1-5 scale
  const score = (record.urgency * 0.6) + (record.impact * 0.4);
  return Math.round(score * 10) / 10; // one decimal
}

function uniqueSolutionPlays(data){
  const set = new Set();
  data.forEach(d => d.solutionPlays.forEach(s => set.add(s)));
  return Array.from(set).sort();
}

function renderExecutiveStrip(filtered){
  const strip = document.getElementById('executiveStrip');
  const count = filtered.length;
  const avg = count ? (filtered.reduce((s,r)=>s+computePriority(r),0)/count).toFixed(1) : '-';
  const top = filtered.slice(0,1)[0];
  strip.innerHTML = `
    <div class="exec-metric">Results: <strong>${count}</strong></div>
    <div class="exec-metric">Avg Priority: <strong>${avg}</strong></div>
    <div class="exec-metric">Top Opportunity: <strong>${top ? escapeHtml(top.title) : '-'}</strong></div>
  `;
}

function renderRecommendedActions(filtered){
  const list = document.getElementById('recommendedList');
  // collect suggested actions from top 4 opportunities
  const actions = [];
  filtered.slice(0,4).forEach(r=> r.suggestedActions.forEach(a=> actions.push(a)));
  // keep unique and top 5
  const uniq = [...new Set(actions)].slice(0,5);
  list.innerHTML = uniq.map(a=>`<li>${escapeHtml(a)}</li>`).join('') || '<li class="hint">No recommended actions</li>';
}

function renderList(data){
  const container = document.getElementById('list');
  container.innerHTML = '';
  if(!data.length){ container.innerHTML = '<p class="hint">No opportunities match the current filters.</p>'; return; }
  data.forEach(item=>{
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.id = item.id;
    const priority = computePriority(item);
    card.innerHTML = `
      <div>
        <h3>${escapeHtml(item.title)} <span class="score">${priority}</span></h3>
        <div class="meta">${escapeHtml(item.account)} • ${escapeHtml(item.signals.join(', '))}</div>
        <div class="badges">${item.solutionPlays.map(s=>`<span class="badge">${escapeHtml(s)}</span>`).join('')}</div>
      </div>
    `;
    card.addEventListener('click', ()=>{ state.selectedId = item.id; renderDetail(item); });
    container.appendChild(card);
  });
}

function renderDetail(item){
  const pane = document.getElementById('detailContent');
  pane.innerHTML = `
    <div class="section"><div class="title">${escapeHtml(item.title)}</div><div class="meta">${escapeHtml(item.account)}</div></div>
    <div class="section"><h4>Customer signals</h4><div>${escapeHtml(item.signals.join(', '))}</div></div>
    <div class="section"><h4>Priority</h4><div>Urgency: <strong>${item.urgency}</strong> • Impact: <strong>${item.impact}</strong> • Combined: <strong>${computePriority(item)}</strong></div></div>
    <div class="section"><h4>Technical considerations</h4><div>${escapeHtml(item.technicalConsiderations)}</div></div>
    <div class="section"><h4>Suggested next actions</h4><ol>${item.suggestedActions.map(a=>`<li>${escapeHtml(a)}</li>`).join('')}</ol></div>
  `;
}

function escapeHtml(s){
  return (s + '')
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/\'/g,'&#039;');
}

function applyFilters(){
  const q = state.search.trim().toLowerCase();
  let filtered = DATA.filter(d=>{
    if(state.minUrgency && d.urgency < state.minUrgency) return false;
    if(state.minImpact && d.impact < state.minImpact) return false;
    if(state.solutionPlay !== 'any' && !d.solutionPlays.includes(state.solutionPlay)) return false;
    if(q){
      const hay = (d.title + ' ' + d.account + ' ' + d.signals.join(' ')).toLowerCase();
      if(!hay.includes(q)) return false;
    }
    return true;
  });
  // sort by computed priority desc
  filtered.sort((a,b)=> computePriority(b) - computePriority(a));
  renderExecutiveStrip(filtered);
  renderRecommendedActions(filtered);
  renderList(filtered);
}

function initFilters(){
  const search = document.getElementById('search');
  const urgency = document.getElementById('urgency');
  const impact = document.getElementById('impact');
  const solutionPlay = document.getElementById('solutionPlay');
  const clear = document.getElementById('clearFilters');

  search.addEventListener('input', e=>{ state.search = e.target.value; applyFilters(); });
  urgency.addEventListener('change', e=>{ state.minUrgency = Number(e.target.value); applyFilters(); });
  impact.addEventListener('change', e=>{ state.minImpact = Number(e.target.value); applyFilters(); });
  solutionPlay.addEventListener('change', e=>{ state.solutionPlay = e.target.value; applyFilters(); });
  clear.addEventListener('click', ()=>{ state = { search:'', minUrgency:0, minImpact:0, solutionPlay:'any', selectedId:null }; document.getElementById('search').value=''; document.getElementById('urgency').value='0'; document.getElementById('impact').value='0'; document.getElementById('solutionPlay').value='any'; applyFilters(); });

  // populate solution plays
  const plays = uniqueSolutionPlays(DATA);
  const sel = document.getElementById('solutionPlay');
  plays.forEach(p=>{ const opt = document.createElement('option'); opt.value = p; opt.textContent = p; sel.appendChild(opt); });
}

// init
window.addEventListener('DOMContentLoaded', ()=>{
  initFilters();
  applyFilters();
});
