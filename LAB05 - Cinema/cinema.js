// cinema.js
// Chaves localStorage
const KEY_FILMES = "filmes";
const KEY_SALAS = "salas";
const KEY_SESSES = "sessoes";
const KEY_INGRESSOS = "ingressos";

// Helpers
const qs = id => document.getElementById(id);
const carregar = (key) => JSON.parse(localStorage.getItem(key) || "[]");
const salvarLS = (key, arr) => localStorage.setItem(key, JSON.stringify(arr));

// Ao carregar cada página, executa initGen (se existir)
document.addEventListener("DOMContentLoaded", () => {
   try { initPagina(); } catch (e) { /* ignore em páginas sem elementos */ }
});

function initPagina() {
   // liga os forms se existirem (uso de event delegation)
   if (qs("btnSalvarFilme")) {
      carregarListaFilmes();
      qs("formFilme").addEventListener("submit", e => {
         e.preventDefault();
         salvarFilme();
      });
   }

   if (qs("btnSalvarSala")) {
      carregarListaSalas();
      qs("formSala").addEventListener("submit", e => {
         e.preventDefault();
         salvarSala();
      });
   }

   if (qs("btnSalvarSessao")) {
      preencherSelectsFilmeSala(); // popula selects
      carregarListaSessoes();
      qs("formSessao").addEventListener("submit", e => {
         e.preventDefault();
         salvarSessao();
      });
   }

   if (qs("btnConfirmarVenda")) {
      preencherSelectSessoesVenda();
      carregarListaIngressos();
      qs("formIngresso").addEventListener("submit", e => {
         e.preventDefault();
         confirmarVenda();
      });
   }

   // Página de sessões (cards)
   if (qs("cardsSessoes")) {
      mostrarCardsSessoes();
   }
}

/* ===== Filmes ===== */
function salvarFilme() {
   const titulo = qs("titulo").value.trim();
   const descricao = qs("descricao").value.trim();
   const genero = qs("genero").value;
   const classificacao = qs("classificacao").value;
   const duracao = parseInt(qs("duracao").value) || 0;
   const estreia = qs("estreia").value;

   if (!titulo) { alert("Título obrigatório"); return; }

   const filmes = carregar(KEY_FILMES);
   const filme = { id: Date.now(), titulo, descricao, genero, classificacao, duracao, estreia };
   filmes.push(filme);
   salvarLS(KEY_FILMES, filmes);
   qs("formFilme").reset();
   carregarListaFilmes();
   alert("Filme salvo!");
}

function carregarListaFilmes() {
   const filmes = carregar(KEY_FILMES);
   const tbody = qs("listaFilmes");
   if (!tbody) return;
   tbody.innerHTML = "";
   filmes.forEach(f => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${f.titulo}</td><td>${f.genero}</td><td>${f.duracao} min</td><td>${f.estreia || "-"}</td>
      <td>
        <button class="btn btn-sm btn-danger me-1" onclick='excluirFilme(${f.id})'>Excluir</button>
      </td>`;
      tbody.appendChild(tr);
   });
}

function excluirFilme(id) {
   let filmes = carregar(KEY_FILMES);
   filmes = filmes.filter(f => f.id !== id);
   salvarLS(KEY_FILMES, filmes);
   carregarListaFilmes();
   alert("Filme removido");
}

/* ===== Salas ===== */
function salvarSala() {
   const nome = qs("nomeSala").value.trim();
   const capacidade = parseInt(qs("capacidade").value) || 0;
   const tipo = qs("tipoSala").value;

   if (!nome) { alert("Nome da sala obrigatório"); return; }

   const salas = carregar(KEY_SALAS);
   const sala = { id: Date.now(), nome, capacidade, tipo };
   salas.push(sala);
   salvarLS(KEY_SALAS, salas);
   qs("formSala").reset();
   carregarListaSalas();
   alert("Sala salva!");
}

function carregarListaSalas() {
   const salas = carregar(KEY_SALAS);
   const tbody = qs("listaSalas");
   if (!tbody) return;
   tbody.innerHTML = "";
   salas.forEach(s => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${s.nome}</td><td>${s.capacidade}</td><td>${s.tipo}</td>
      <td><button class="btn btn-sm btn-danger" onclick='excluirSala(${s.id})'>Excluir</button></td>`;
      tbody.appendChild(tr);
   });
}

function excluirSala(id) {
   let salas = carregar(KEY_SALAS);
   salas = salas.filter(s => s.id !== id);
   salvarLS(KEY_SALAS, salas);
   carregarListaSalas();
   alert("Sala removida");
}

/* ===== Sessões ===== */
function preencherSelectsFilmeSala() {
   const filmes = carregar(KEY_FILMES);
   const salas = carregar(KEY_SALAS);
   const selF = qs("selectFilme");
   const selS = qs("selectSala");
   if (selF) {
      selF.innerHTML = filmes.map(f => `<option value="${f.id}">${f.titulo}</option>`).join("");
   }
   if (selS) {
      selS.innerHTML = salas.map(s => `<option value="${s.id}">${s.nome}</option>`).join("");
   }
}

function salvarSessao() {
   const filmeId = parseInt(qs("selectFilme").value);
   const salaId = parseInt(qs("selectSala").value);
   const dataHora = qs("dataHora").value;
   const preco = parseFloat(qs("preco").value) || 0;
   const idioma = qs("idioma").value;
   const formato = qs("formato").value;

   if (!filmeId || !salaId || !dataHora) { alert("Preencha filme, sala e data/hora"); return; }

   const sessoes = carregar(KEY_SESSES);
   const sessao = { id: Date.now(), filmeId, salaId, dataHora, preco, idioma, formato };
   sessoes.push(sessao);
   salvarLS(KEY_SESSES, sessoes);
   qs("formSessao").reset();
   preencherSelectsFilmeSala();
   carregarListaSessoes();
   alert("Sessão salva!");
}

function carregarListaSessoes() {
   const sessoes = carregar(KEY_SESSES);
   const filmes = carregar(KEY_FILMES);
   const salas = carregar(KEY_SALAS);
   const tbody = qs("listaSessoes");
   if (!tbody) return;
   tbody.innerHTML = "";
   sessoes.forEach(s => {
      const filme = filmes.find(f => f.id === s.filmeId) || { titulo: "—" };
      const sala = salas.find(x => x.id === s.salaId) || { nome: "—" };
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${filme.titulo}</td>
      <td>${sala.nome}</td>
      <td>${new Date(s.dataHora).toLocaleString()}</td>
      <td>R$ ${s.preco.toFixed(2)}</td>
      <td>
        <a class="btn btn-sm btn-primary me-1" href="venda-ingressos.html?sessao=${s.id}">Comprar</a>
        <button class="btn btn-sm btn-danger" onclick='excluirSessao(${s.id})'>Excluir</button>
      </td>`;
      tbody.appendChild(tr);
   });
}

function excluirSessao(id) {
   let sessoes = carregar(KEY_SESSES);
   sessoes = sessoes.filter(s => s.id !== id);
   salvarLS(KEY_SESSES, sessoes);
   carregarListaSessoes();
   alert("Sessão removida");
}

/* ===== Exibir cards na pagina sessoes.html ===== */
function mostrarCardsSessoes() {
   const sessoes = carregar(KEY_SESSES);
   const filmes = carregar(KEY_FILMES);
   const salas = carregar(KEY_SALAS);
   const container = qs("cardsSessoes");
   container.innerHTML = "";

   if (sessoes.length === 0) {
      container.innerHTML = `<div class="alert alert-info">Nenhuma sessão disponível.</div>`;
      return;
   }

   sessoes.forEach(s => {
      const filme = filmes.find(f => f.id === s.filmeId) || { titulo: "—", descricao: "" };
      const sala = salas.find(x => x.id === s.salaId) || { nome: "-" };
      const col = document.createElement("div");
      col.className = "col-md-4";
      col.innerHTML = `
      <div class="card h-100">
        <div class="card-body">
          <h5 class="card-title">${filme.titulo}</h5>
          <p class="card-text">${filme.descricao || ""}</p>
          <p><strong>Sala:</strong> ${sala.nome} — <strong>Data:</strong> ${new Date(s.dataHora).toLocaleString()}</p>
          <p><strong>Preço:</strong> R$ ${s.preco.toFixed(2)}</p>
          <a class="btn btn-primary" href="venda-ingressos.html?sessao=${s.id}">Comprar Ingresso</a>
        </div>
      </div>`;
      container.appendChild(col);
   });
}

/* ===== Venda de ingressos ===== */
function preencherSelectSessoesVenda() {
   const sessoes = carregar(KEY_SESSES);
   const filmes = carregar(KEY_FILMES);
   const salas = carregar(KEY_SALAS);
   const sel = qs("selectSessaoVenda");
   if (!sel) return;
   sel.innerHTML = sessoes.map(s => {
      const f = filmes.find(x => x.id === s.filmeId) || { titulo: "-" };
      const sala = salas.find(x => x.id === s.salaId) || { nome: "-" };
      return `<option value="${s.id}">${f.titulo} — ${sala.nome} — ${new Date(s.dataHora).toLocaleString()} — R$ ${s.preco.toFixed(2)}</option>`;
   }).join("");

   // se veio sessao via query string, seleciona
   const urlParams = new URLSearchParams(window.location.search);
   const sessaoParam = urlParams.get("sessao");
   if (sessaoParam) {
      sel.value = sessaoParam;
   }
}

function confirmarVenda() {
   const sessaoId = parseInt(qs("selectSessaoVenda").value);
   const cliente = qs("cliente").value.trim();
   const cpf = qs("cpf").value.trim();
   const assento = qs("assento").value.trim();
   const pagamento = qs("pagamento").value;

   if (!sessaoId || !cliente || !cpf || !assento) {
      alert("Preencha todos os campos");
      return;
   }

   const ingressos = carregar(KEY_INGRESSOS);
   const ingresso = { id: Date.now(), sessaoId, cliente, cpf, assento, pagamento, dataVenda: new Date().toISOString() };
   ingressos.push(ingresso);
   salvarLS(KEY_INGRESSOS, ingressos);
   qs("formIngresso").reset();
   preencherSelectSessoesVenda();
   carregarListaIngressos();
   alert("Venda confirmada!");
}

function carregarListaIngressos() {
   const ingressos = carregar(KEY_INGRESSOS);
   const sessoes = carregar(KEY_SESSES);
   const filmes = carregar(KEY_FILMES);
   const salas = carregar(KEY_SALAS);
   const tbody = qs("listaIngressos");
   if (!tbody) return;
   tbody.innerHTML = "";
   ingressos.forEach(i => {
      const sess = sessoes.find(s => s.id === i.sessaoId) || {};
      const filme = filmes.find(f => f.id === sess.filmeId) || { titulo: "-" };
      const sala = salas.find(s => s.id === sess.salaId) || { nome: "-" };
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${filme.titulo} — ${sala.nome} — ${sess.dataHora ? new Date(sess.dataHora).toLocaleString() : "-"}</td>
      <td>${i.cliente}</td><td>${i.cpf}</td><td>${i.assento}</td><td>${i.pagamento}</td>`;
      tbody.appendChild(tr);
   });
}
