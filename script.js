
/*
========================================
CONFIGURAÇÃO DO SUPABASE
========================================
*/

const SUPABASE_URL = "https://rswwqpvvvdgpizgqxngl.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJzd3dxcHZ2dmRncGl6Z3F4bmdsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM3MDE3NTUsImV4cCI6MjEwOTI3Nzc1NX0.cXgJCV297KNALBiGged_cVLA6VVLsuaSakDavMRY0Cc";

const supabaseConfigurado =
    SUPABASE_URL.startsWith("https://") &&
    !SUPABASE_URL.includes("SUA_URL") &&
    !SUPABASE_ANON_KEY.includes("SUA_CHAVE");

const supabaseClient = supabaseConfigurado
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;


/*
========================================
WHATSAPP
========================================
*/

const numeroWhatsApp = "5519984418532";

const botoesWhatsApp = document.querySelectorAll(
    ".btn-agendar-tabela, .btn-agendarHorario, .btn-wts"
);

botoesWhatsApp.forEach(botao => {

    botao.addEventListener("click", event => {

        event.preventDefault();

        const mensagem = "Olá, gostaria de agendar um horário!";

        const url = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensagem)}`;

        window.open(url, "_blank", "noopener");

    });

});


/*
========================================
MENU HAMBURGUER
========================================
*/

const menuBurguer = document.querySelector(".menu-burguer");

const navLinks = document.querySelector(".nav-links");

if (menuBurguer && navLinks) {

    menuBurguer.addEventListener("click", () => {

        navLinks.classList.toggle("active");

    });

}


/*
========================================
FECHAR MENU AO CLICAR EM UM LINK
========================================
*/

const links = document.querySelectorAll(".nav-links a");

links.forEach(link => {

    link.addEventListener("click", () => {

        navLinks?.classList.remove("active");

    });

});


/*
========================================
ELEMENTOS DO AGENDAMENTO
========================================
*/

const modal = document.getElementById("modalAgendamento");

const botaoAbrir = document.querySelector(".btn-agendar");

const botaoFechar = document.getElementById("fecharAgendamento");

const formulario = document.getElementById("formAgendamento");

const seletorServico = document.getElementById("agServico");

const campoData = document.getElementById("agData");

const mensagem = document.getElementById("mensagemAgendamento");

const botaoEnviar = document.getElementById("enviarAgendamento");


/*
========================================
MENSAGENS DO FORMULÁRIO
========================================
*/

function mostrarMensagem(texto, tipo = "") {

    if (!mensagem) return;

    mensagem.textContent = texto;

    mensagem.className = `agendamento-mensagem ${tipo}`;

}


/*
========================================
ABRIR E FECHAR MODAL
========================================
*/

function abrirModal() {

    if (!modal) return;

    modal.classList.add("aberto");

    modal.setAttribute("aria-hidden", "false");

    carregarServicos();

}


function fecharModal() {

    if (!modal) return;

    modal.classList.remove("aberto");

    modal.setAttribute("aria-hidden", "true");

}


if (botaoAbrir) {

    botaoAbrir.addEventListener("click", event => {

        event.preventDefault();

        abrirModal();

    });

}


if (botaoFechar) {

    botaoFechar.addEventListener("click", fecharModal);

}


if (modal) {

    modal.addEventListener("click", event => {

        if (event.target === modal) {

            fecharModal();

        }

    });

}


document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        fecharModal();

    }

});


/*
========================================
DATA MÍNIMA DO AGENDAMENTO
========================================
*/

if (campoData) {

    const agora = new Date();

    agora.setMinutes(
        agora.getMinutes() - agora.getTimezoneOffset()
    );

    campoData.min = agora.toISOString().slice(0, 16);

}


/*
========================================
CARREGAR SERVIÇOS DO SUPABASE
========================================
*/

async function carregarServicos() {

    if (!seletorServico) return;

    if (!supabaseClient) {

        seletorServico.innerHTML =
            '<option value="">Conexão não configurada</option>';

        mostrarMensagem(
            "Configure a URL e a chave pública do Supabase no script.js.",
            "erro"
        );

        return;

    }


    seletorServico.innerHTML =
        '<option value="">Carregando serviços...</option>';


    const { data, error } = await supabaseClient

        .from("servicos")

        .select("id, nome")

        .eq("ativo", true)

        .order("nome");


    if (error) {

        console.error("Erro ao carregar serviços:", error);

        seletorServico.innerHTML =
            '<option value="">Erro ao carregar serviços</option>';

        mostrarMensagem(
            "Não foi possível carregar os serviços.",
            "erro"
        );

        return;

    }


    if (!data || data.length === 0) {

        seletorServico.innerHTML =
            '<option value="">Nenhum serviço cadastrado</option>';

        mostrarMensagem(
            "Cadastre os serviços no Supabase.",
            "erro"
        );

        return;

    }


    seletorServico.innerHTML =
        '<option value="">Selecione um serviço</option>';


    data.forEach(servico => {

        const option = document.createElement("option");

        option.value = servico.id;

        option.textContent = servico.nome;

        seletorServico.appendChild(option);

    });


    mostrarMensagem("");

}


/*
========================================
ENVIAR AGENDAMENTO PARA O SUPABASE
========================================
*/

if (formulario) {

    formulario.addEventListener("submit", async event => {

        event.preventDefault();


        if (!supabaseClient) {

            mostrarMensagem(
                "Configure primeiro a conexão com o Supabase.",
                "erro"
            );

            return;

        }


        const dados = new FormData(formulario);

        const dataLocal = dados.get("data");


        if (!dataLocal) {

            mostrarMensagem(
                "Selecione a data e o horário.",
                "erro"
            );

            return;

        }


        const dataISO = new Date(dataLocal).toISOString();


        if (new Date(dataISO) <= new Date()) {

            mostrarMensagem(
                "Escolha uma data e horário futuros.",
                "erro"
            );

            return;

        }


        botaoEnviar.disabled = true;

        botaoEnviar.textContent = "Enviando...";

        mostrarMensagem("Enviando sua solicitação...");


        const parametros = {

            p_nome: String(dados.get("nome") || "").trim(),

            p_telefone: String(dados.get("telefone") || "").trim(),

            p_email: String(dados.get("email") || "").trim() || null,

            p_servico_id: dados.get("servico"),

            p_data_agendamento: dataISO,

            p_observacoes:
                String(dados.get("observacoes") || "").trim() || null

        };


        const { data, error } = await supabaseClient.rpc(

            "solicitar_agendamento",

            parametros

        );


        botaoEnviar.disabled = false;

        botaoEnviar.textContent = "Enviar solicitação";


        if (error) {

            console.error("Erro ao solicitar agendamento:", error);

            mostrarMensagem(
                "Não foi possível enviar. Confira os dados e tente novamente.",
                "erro"
            );

            return;

        }


        mostrarMensagem(
            "Solicitação enviada! Aguarde a confirmação do salão.",
            "sucesso"
        );


        formulario.reset();


        if (campoData) {

            const agora = new Date();

            agora.setMinutes(
                agora.getMinutes() - agora.getTimezoneOffset()
            );

            campoData.min = agora.toISOString().slice(0, 16);

        }


        console.log("Agendamento criado. Código:", data);

    });

}
