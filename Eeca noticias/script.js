/* =========================
   CONFIGURAÇÃO DO FIREBASE
========================= */
const firebaseConfig = {
    apiKey: "AIzaSyAby13tCc63SqtVwk5LgEjSQNe6cCCcIK",
    authDomain: "eeca-noticia-97e28.firebaseapp.com",
    databaseURL: "https://eeca-noticia-97e28-default-rtdb.firebaseio.com",
    projectId: "eeca-noticia-97e28",
    storageBucket: "eeca-noticia-97e28.firebasestorage.app",
    messagingSenderId: "623154593813",
    appId: "1:623154593813:web:199907b1b9f38f8bc28e1c"
};

// Inicializar Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

/* =========================
   CONFIGURAÇÕES
========================= */
let usuarioLogado = false;
const NOTICIAS_REF = 'noticias';

/* =========================
   NAVEGAÇÃO
========================= */
function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function scrollToSection(id) {
    const elemento = document.getElementById(id);
    if (elemento) {
        elemento.scrollIntoView({ behavior: "smooth" });
    }
}

/* =========================
   LOGIN
========================= */
function abrirLoginAdmin() {
    if (usuarioLogado) {
        mostrarPainel();
        return;
    }
    const modal = document.getElementById("modalLoginAdmin");
    modal.classList.add("mostrar");
    document.getElementById("usuarioLogin").focus();
}

function fecharLoginAdmin() {
    document.getElementById("modalLoginAdmin").classList.remove("mostrar");
    document.getElementById("usuarioLogin").value = "";
    document.getElementById("senhaLogin").value = "";
    document.getElementById("mensagemLogin").className = "mensagem-login";
}

function fazerLogin(event) {
    event.preventDefault();
    const usuario = document.getElementById("usuarioLogin").value.trim();
    const senha = document.getElementById("senhaLogin").value.trim();
    const mensagem = document.getElementById("mensagemLogin");

    if (!usuario || !senha) {
        mensagem.textContent = "⚠️ Preencha usuário e senha.";
        mensagem.className = "mensagem-login erro";
        return false;
    }

    if (usuario.toLowerCase() === "gmj" && senha === "123") {
        usuarioLogado = true;
        fecharLoginAdmin();

        document.getElementById("badgeAdmin").style.display = "inline-block";
        document.querySelectorAll(".admin-menu").forEach(el => {
            el.style.display = "inline-block";
        });
        document.getElementById("painelAdmin").classList.add("mostrar");
        document.querySelectorAll(".btn-excluir").forEach(btn => {
            btn.style.display = "inline-block";
        });

        alert("👑 Bem-vindo, Administrador GMJ!");
        document.getElementById("painelAdmin").scrollIntoView({ behavior: "smooth" });
        return false;
    }

    mensagem.textContent = "❌ Usuário ou senha incorretos.";
    mensagem.className = "mensagem-login erro";
    document.getElementById("senhaLogin").value = "";
    document.getElementById("senhaLogin").focus();
    return false;
}

function fazerLogout() {
    if (!confirm("Deseja sair da conta admin?")) return;
    usuarioLogado = false;
    document.getElementById("badgeAdmin").style.display = "none";
    document.querySelectorAll(".admin-menu").forEach(el => {
        el.style.display = "none";
    });
    document.getElementById("painelAdmin").classList.remove("mostrar");
    document.querySelectorAll(".btn-excluir").forEach(btn => {
        btn.style.display = "none";
    });
    alert("👋 Você saiu da conta admin.");
}

/* =========================
   PAINEL ADMIN
========================= */
function mostrarPainel() {
    if (!usuarioLogado) {
        abrirLoginAdmin();
        return;
    }
    const painel = document.getElementById("painelAdmin");
    painel.classList.add("mostrar");
    painel.scrollIntoView({ behavior: "smooth" });
}

/* =========================
   UTILITÁRIOS
========================= */
function escaparHTML(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
}

function escaparAtributo(texto) {
    return String(texto)
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

function formatarData(dataISO) {
    const data = dataISO ? new Date(dataISO) : new Date();
    if (isNaN(data.getTime())) return "Data não disponível";
    const dataFormatada = data.toLocaleDateString("pt-BR");
    const horaFormatada = data.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit"
    });
    return `📅 Publicado em ${dataFormatada} às ${horaFormatada}`;
}

/* =========================
   NOTÍCIAS - FIREBASE
========================= */

function carregarNoticias() {
    console.log("🔄 Carregando notícias...");
    const noticiasRef = database.ref(NOTICIAS_REF);

    noticiasRef.on('value', (snapshot) => {
        const dados = snapshot.val();
        console.log("📦 Dados recebidos:", dados);

        const areaNoticias = document.getElementById("areaNoticias");
        const semNoticias = document.getElementById("semNoticias");

        document.querySelectorAll("#areaNoticias .noticia, #areaNoticias .noticia-tela-cheia")
            .forEach(el => el.remove());

        if (!dados) {
            semNoticias.style.display = "block";
            return;
        }

        semNoticias.style.display = "none";

        const noticiasArray = Object.keys(dados).map(key => ({
            id: key,
            ...dados[key]
        })).sort((a, b) => new Date(b.data) - new Date(a.data));

        console.log("📰 Notícias carregadas:", noticiasArray.length);

        noticiasArray.forEach(noticia => {
            criarNoticia(
                noticia.id,
                noticia.titulo,
                noticia.texto,
                noticia.imagem,
                noticia.data
            );
        });

        if (usuarioLogado) {
            document.querySelectorAll(".btn-excluir").forEach(btn => {
                btn.style.display = "inline-block";
            });
        }
    }, (erro) => {
        console.error("❌ Erro ao carregar notícias:", erro);
        alert("Erro ao carregar notícias: " + erro.message);
    });
}

function criarNoticia(id, titulo, texto, imagem, dataPublicacao) {
    const areaNoticias = document.getElementById("areaNoticias");
    const semNoticias = document.getElementById("semNoticias");
    semNoticias.style.display = "none";

    const imagemPadrao =
        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='400'%3E%3Crect fill='%23d40000' width='800' height='400'/%3E%3Ctext x='400' y='200' font-size='30' fill='white' text-anchor='middle' dy='.3em'%3EEeca Notícias%3C/text%3E%3C/svg%3E";
    const imgSrc = imagem || imagemPadrao;
    const dataTexto = formatarData(dataPublicacao);
    const resumo = texto.length > 150 ? texto.substring(0, 150) + "..." : texto;

    const noticia = document.createElement("div");
    noticia.className = "noticia";
    noticia.id = "noticia-" + id;
    noticia.innerHTML = `
        <h2><a href="#modal-${id}">${escaparHTML(titulo)}</a></h2>
        <div class="noticia-data" data-data="${escaparAtributo(dataPublicacao)}">${escaparHTML(dataTexto)}</div>
        <img src="${escaparAtributo(imgSrc)}" alt="${escaparAtributo(titulo)}" onerror="this.src='${imagemPadrao}'" />
        <p>${escaparHTML(resumo)} <a href="#modal-${id}">Ler mais</a></p>
        <button class="btn-excluir" onclick="excluirNoticia('${escaparAtributo(id)}')">🗑️ Excluir</button>
    `;

    const modal = document.createElement("div");
    modal.className = "noticia-tela-cheia";
    modal.id = "modal-" + id;
    modal.innerHTML = `
        <div class="conteudo-modal">
            <a href="#" class="btn-fechar">← Voltar para o Início</a>
            <h1>${escaparHTML(titulo)}</h1>
            <div class="noticia-data">${escaparHTML(dataTexto)}</div>
            <img src="${escaparAtributo(imgSrc)}" alt="${escaparAtributo(titulo)}" onerror="this.src='${imagemPadrao}'" />
            <p>${escaparHTML(texto)}</p>
        </div>
    `;

    areaNoticias.appendChild(noticia);
    areaNoticias.appendChild(modal);

    if (usuarioLogado) {
        noticia.querySelector(".btn-excluir").style.display = "inline-block";
    }
}

function publicarNoticia() {
    console.log("📝 Tentando publicar...");

    if (!usuarioLogado) {
        alert("Faça login primeiro!");
        abrirLoginAdmin();
        return;
    }

    const titulo = document.getElementById("tituloNoticia").value.trim();
    const imagem = document.getElementById("imagemNoticia").value.trim();
    const texto = document.getElementById("textoNoticia").value.trim();
    const mensagem = document.getElementById("mensagemAdmin");

    if (!titulo || !texto) {
        mensagem.textContent = "⚠️ Preencha o título e o texto!";
        mensagem.className = "mensagem-admin erro";
        return;
    }

    const noticia = {
        titulo: titulo,
        texto: texto,
        imagem: imagem || "",
        data: new Date().toISOString()
    };

    console.log("📤 Enviando notícia:", noticia);

    database.ref(NOTICIAS_REF).push(noticia)
        .then((ref) => {
            console.log("✅ Notícia salva! ID:", ref.key);

            document.getElementById("tituloNoticia").value = "";
            document.getElementById("imagemNoticia").value = "";
            document.getElementById("textoNoticia").value = "";

            mensagem.textContent = "✅ Notícia publicada com sucesso!";
            mensagem.className = "mensagem-admin sucesso";
            setTimeout(() => { mensagem.className = "mensagem-admin"; }, 4000);
        })
        .catch((erro) => {
            console.error("❌ Erro ao publicar:", erro);
            mensagem.textContent = "❌ Erro ao publicar: " + erro.message;
            mensagem.className = "mensagem-admin erro";
            alert("Erro: " + erro.message);
        });
}

function excluirNoticia(id) {
    if (!usuarioLogado) {
        abrirLoginAdmin();
        return;
    }

    if (confirm("Tem certeza que deseja excluir esta notícia?")) {
        console.log("🗑️ Excluindo notícia:", id);
        database.ref(NOTICIAS_REF + '/' + id).remove()
            .then(() => {
                console.log("✅ Notícia excluída!");
                alert("🗑️ Notícia excluída com sucesso!");
            })
            .catch((erro) => {
                console.error("❌ Erro ao excluir:", erro);
                alert("❌ Erro ao excluir: " + erro.message);
            });
    }
}

/* =========================
   FECHAR MODAL CLICANDO FORA
========================= */
document.getElementById("modalLoginAdmin").addEventListener("click", function (event) {
    if (event.target === this) {
        fecharLoginAdmin();
    }
});

/* =========================
   INICIALIZAÇÃO
========================= */
window.addEventListener("DOMContentLoaded", function () {
    console.log("🚀 Eeca Notícias iniciando...");

    if (typeof firebase === "undefined") {
        alert("⚠️ Erro: Firebase não carregado! Verifique sua conexão com a internet.");
        console.error("Firebase não definido!");
        return;
    }

    console.log("✅ Firebase carregado!");
    carregarNoticias();
});