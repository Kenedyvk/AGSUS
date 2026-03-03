const $ = (s) => document.querySelector(s);

const TABS = [
  { id: "visao", title: "Visão geral", subtitle: "links e prova" },
  { id: "superior", title: "Nível Superior", subtitle: "Cargos 1–17" },
  { id: "cargo15", title: "Cargo 15 (Dados)", subtitle: "Excel/BI/Prog/IA" },
  { id: "ia", title: "IA 24h", subtitle: "tira-dúvidas" }
];

let DATA = null;
let current = localStorage.getItem("tab") || "visao";

/* ===== Helpers ===== */
function esc(s){ return String(s).replace(/[&<>"']/g, m=>({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[m])); }
function setTag(tag, hint){ $("#tag").textContent = tag; $("#hint").textContent = hint || ""; }

async function loadData(){
  const res = await fetch("./data/edital.json");
  DATA = await res.json();
}

/* ===== Tabs ===== */
function renderTabs(){
  const tabsEl = $("#tabs");
  tabsEl.innerHTML = "";
  TABS.forEach(t => {
    const b = document.createElement("button");
    b.className = "tabbtn" + (t.id === current ? " active" : "");
    b.innerHTML = `${t.title}<small>${t.subtitle}</small>`;
    b.onclick = () => { current = t.id; localStorage.setItem("tab", current); render(); };
    tabsEl.appendChild(b);
  });
}

/* ===== Views ===== */
function viewVisao(){
  const c = DATA.concurso;
  const p = DATA.prova;

  setTag("VISÃO GERAL", "Fonte: edital Cebraspe / AgSUS (veja retificações)");
  $("#content").innerHTML = `
    <h2>${esc(c.titulo)}</h2>
    <p><b>Banca:</b> <span class="muted">${esc(c.banca)}</span></p>

    <h3>Links oficiais</h3>
    <ul>
      <li><a href="${esc(c.links.pagina)}" target="_blank" rel="noreferrer">Página do concurso (Cebraspe)</a></li>
      <li><a href="${esc(c.links.edital_pdf)}" target="_blank" rel="noreferrer">PDF do edital (Cebraspe)</a></li>
      <li><a href="${esc(c.links.agsus_retificacoes)}" target="_blank" rel="noreferrer">AgSUS (retificações e avisos)</a></li>
    </ul>

    <h3>Prova objetiva</h3>
    <p class="muted">${esc(p.modelo)}</p>
    <table>
      <thead><tr><th>Área</th><th>Itens</th></tr></thead>
      <tbody>
        ${p.estrutura.map(x => `<tr><td>${esc(x.area)}</td><td>${esc(x.itens)}</td></tr>`).join("")}
      </tbody>
    </table>

    <h3>Dica rápida de estudo (método Cebraspe)</h3>
    <ul>
      <li>Questões todo dia + caderno de erros</li>
      <li>Revisões D+1 / D+7 / D+30</li>
      <li>Simulado semanal de 40 itens</li>
    </ul>
  `;
}

function viewSuperior(){
  const ns = DATA.nivel_superior;
  setTag("NÍVEL SUPERIOR", `${ns.salario_base} • ${ns.carga_horaria}`);

  $("#content").innerHTML = `
    <h2>Cargos — Nível Superior</h2>
    <p class="muted">
      Aqui está uma base pronta (principalmente UAC). Você pode completar os cargos 1–12 (UGP) no arquivo <b>data/edital.json</b>.
    </p>

    <div class="row" style="margin:10px 0">
      <input class="input" id="q" type="text" placeholder="Buscar: ex 'dados', 'contratual', 'licitações'..."/>
      <button class="btn" id="clear">Limpar</button>
    </div>

    <div id="list"></div>

    <h3>Modelo de atualização</h3>
    <p class="muted">
      Se sair retificação, você só atualiza o <b>data/edital.json</b> e o site já reflete.
    </p>
  `;

  const q = $("#q");
  const list = $("#list");
  const clear = $("#clear");

  function renderList(){
    const term = (q.value || "").toLowerCase().trim();
    const items = ns.cargos.filter(x =>
      !term ||
      String(x.codigo).includes(term) ||
      x.nome.toLowerCase().includes(term) ||
      (x.requisitos || "").toLowerCase().includes(term) ||
      (x.atribuicoes || "").toLowerCase().includes(term)
    );

    list.innerHTML = `
      <table>
        <thead><tr>
          <th>Cargo</th><th>Unidade</th><th>Requisitos (resumo)</th><th>Atribuições (resumo)</th>
        </tr></thead>
        <tbody>
          ${items.map(x => `
            <tr>
              <td><b>${esc(x.codigo)} — ${esc(x.nome)}</b></td>
              <td class="muted">${esc(x.unidade || "-")}</td>
              <td class="muted">${esc(x.requisitos || "-")}</td>
              <td class="muted">${esc(x.atribuicoes || "-")}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
  }

  q.addEventListener("input", renderList);
  clear.onclick = () => { q.value = ""; renderList(); };
  renderList();
}

function viewCargo15(){
  const ns = DATA.nivel_superior;
  const c15 = ns.cargos.find(x => x.codigo === 15);
  setTag("CARGO 15 — DADOS", "Excel/BI/Programação/IA");

  $("#content").innerHTML = `
    <h2>${esc(c15?.nome || "Cargo 15")}</h2>
    <p><b>Unidade:</b> <span class="muted">${esc(c15?.unidade || "-")}</span></p>
    <p><b>Salário/jornada:</b> <span class="muted">${esc(ns.salario_base)} • ${esc(ns.carga_horaria)}</span></p>

    <h3>Requisitos (resumo)</h3>
    <p class="muted">${esc(c15?.requisitos || "-")}</p>

    <h3>Atribuições (resumo)</h3>
    <p class="muted">${esc(c15?.atribuicoes || "-")}</p>

    <h3>Trilha de estudo sugerida (prática)</h3>
    <ul>
      <li><b>Excel avançado</b>: Tabela dinâmica, SOMASES, PROCV/XLOOKUP, Power Query</li>
      <li><b>BI</b>: Power BI (modelagem + medidas básicas)</li>
      <li><b>SQL</b>: SELECT, JOIN, GROUP BY, HAVING</li>
      <li><b>Python</b>: pandas básico (leitura, limpeza, groupby, merge)</li>
      <li><b>Simulados</b>: 40 itens semanais + revisão do caderno de erros</li>
    </ul>
  `;
}

/* ===== Chat IA ===== */
const OFFLINE_FAQ = [
  {
    match: ["quantos itens", "itens", "prova", "estrutura"],
    answer: "A prova objetiva tem 40 itens: 10 de Normativos AgSUS, 10 de SUS e 20 de Conhecimentos Específicos."
  },
  {
    match: ["cargo 15", "dados", "excel", "bi", "programação", "ia"],
    answer: "Cargo 15 (Assistente – Dados): graduação em Estatística/Ciência de Dados/TI/Administração + experiência. Atua com análises, dashboards e automações com BI e IA."
  },
  {
    match: ["salário", "remuneração", "superior"],
    answer: "Para nível superior (Assistente de Projeto), o edital indica R$ 8.800,00 + benefícios e 40h semanais presenciais."
  },
  {
    match: ["retificação", "retificacoes", "mudança", "mudancas"],
    answer: "Se sair retificação, confira na página da AgSUS/Trabalhe Conosco e atualize o data/edital.json para refletir no site."
  }
];

function faqReply(text){
  const t = (text || "").toLowerCase();
  for (const item of OFFLINE_FAQ){
    if (item.match.some(k => t.includes(k))) return item.answer;
  }
  return "Posso ajudar com: prova, cargos, requisitos, atribuições, e montar um plano de estudos. O que você quer saber?";
}

function addBubble(text, who="bot"){
  const div = document.createElement("div");
  div.className = "bubble " + (who === "user" ? "user" : "bot");
  div.innerHTML = `<div>${esc(text)}</div>`;
  $("#chatBody").appendChild(div);
  $("#chatBody").scrollTop = $("#chatBody").scrollHeight;
}

async function onlineAI(message){
  // chama /api/chat (Vercel)
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({
      message,
      context: DATA
    })
  });
  if(!res.ok) throw new Error("Falha na IA online");
  const data = await res.json();
  return data.reply || "Sem resposta.";
}

function setupChat(){
  const chat = $("#chat");
  $("#chatOpen").onclick = () => { chat.classList.add("open"); };
  $("#chatClose").onclick = () => { chat.classList.remove("open"); };

  const input = $("#chatInput");
  const send = $("#chatSend");

  async function handle(){
    const msg = (input.value || "").trim();
    if(!msg) return;
    input.value = "";
    addBubble(msg, "user");

    // tenta IA online; se não existir (GitHub Pages), usa FAQ offline
    try{
      const reply = await onlineAI(msg);
      addBubble(reply, "bot");
    }catch(e){
      const reply = faqReply(msg);
      addBubble(reply + " (modo offline)", "bot");
    }
  }

  send.onclick = handle;
  input.addEventListener("keydown", (e)=>{ if(e.key==="Enter") handle(); });

  addBubble("Oi! Me diga sua dúvida sobre o edital/estudo. Se a IA online não estiver configurada, eu respondo no modo offline.", "bot");
}

function viewIA(){
  setTag("IA 24H", "FAQ offline + IA online (Vercel)");
  $("#content").innerHTML = `
    <h2>Suporte IA</h2>
    <p class="muted">
      Este site tem suporte 24h via chat:
    </p>
    <ul>
      <li><b>Offline (GitHub Pages):</b> respostas rápidas por FAQ.</li>
      <li><b>Online (Vercel/Netlify):</b> IA completa com base no edital + seu plano de estudos.</li>
    </ul>

    <h3>Como usar</h3>
    <p class="muted">Clique no botão <b>IA</b> no canto inferior direito.</p>
  `;
}

function render(){
  renderTabs();
  if(current === "visao") return viewVisao();
  if(current === "superior") return viewSuperior();
  if(current === "cargo15") return viewCargo15();
  if(current === "ia") return viewIA();
  return viewVisao();
}

/* ===== Boot ===== */
(async function init(){
  await loadData();
  render();
  setupChat();
})();