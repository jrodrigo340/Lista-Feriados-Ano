const campoAno = document.getElementById("ano");
const btnCarregar = document.getElementById("btnCarregar");
const areaStatus = document.getElementById("status");
const listaFeriados = document.getElementById("listaFeriados");

function mostrarStatus(texto, tipo) {
  areaStatus.innerHTML = "";
  if (!texto) return;

  const alerta = document.createElement("div");
  alerta.className = `alert alert-${tipo} py-2 mb-0`;
  alerta.textContent = texto;
  areaStatus.appendChild(alerta);
}

function formatarData(dataIso) {
  const [ano, mes, dia] = dataIso.split("-");
  return `${dia}/${mes}/${ano}`;
}

function renderizarLista(feriados) {
  listaFeriados.innerHTML = "";

  feriados.forEach((feriado) => {
    const item = document.createElement("li");
    item.className =
      "list-group-item d-flex justify-content-between align-items-center";

    const nome = document.createElement("span");
    nome.textContent = feriado.name;

    const data = document.createElement("span");
    data.className = "badge text-bg-primary";
    data.textContent = formatarData(feriado.date);

    item.appendChild(nome);
    item.appendChild(data);
    listaFeriados.appendChild(item);
  });
}

async function carregarFeriados() {
  const ano = Number(campoAno.value);

  listaFeriados.innerHTML = "";

  if (!Number.isInteger(ano) || ano < 1900 || ano > 2199) {
    mostrarStatus("Ano inválido. Digite um ano entre 1900 e 2199.", "warning");
    campoAno.focus();
    return;
  }

  mostrarStatus("Carregando feriados...", "info");
  btnCarregar.disabled = true;

  try {
    const resposta = await fetch(
      `https://brasilapi.com.br/api/feriados/v1/${ano}`
    );

    if (resposta.status === 404) {
      mostrarStatus(`Não há dados de feriados para o ano ${ano}.`, "danger");
      return;
    }

    if (!resposta.ok) {
      throw new Error(`Resposta inesperada da API: ${resposta.status}`);
    }

    const feriados = await resposta.json();

    if (feriados.length === 0) {
      mostrarStatus("Nenhum feriado encontrado para esse ano.", "warning");
      return;
    }

    renderizarLista(feriados);
    mostrarStatus(`${feriados.length} feriados encontrados em ${ano}.`, "success");
  } catch (erro) {
    console.error("Erro ao carregar feriados:", erro);
    mostrarStatus(
      "Não foi possível carregar os feriados. Verifique sua conexão e tente novamente.",
      "danger"
    );
  } finally {
    btnCarregar.disabled = false;
  }
}

btnCarregar.addEventListener("click", carregarFeriados);

campoAno.addEventListener("keydown", (evento) => {
  if (evento.key === "Enter") {
    carregarFeriados();
  }
});

carregarFeriados();
