import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js"
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged, GoogleAuthProvider, signInWithPopup } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js"
import { getFirestore, doc, getDoc, collection, query, where, getDocs } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js"

// CONFIGURAÇÃO DO FIREBASE
const firebaseConfig = {
    apiKey: "AIzaSyCx_zj_XRToji7p-j-ot-rJ_p11MUA6vws",
    authDomain: "senai-firebase-gemini-20260516.firebaseapp.com",
    projectId: "senai-firebase-gemini-20260516",
    storageBucket: "senai-firebase-gemini-20260516.firebasestorage.app",
    messagingSenderId: "932897971263",
    appId: "1:932897971263:web:5368d1b292b69012dd2c8a",
    measurementId: "G-H3R9R30WTL"
};

// 1. Inicializar Firebase
const app = initializeApp(firebaseConfig);

// 2. Instanciar Auth e Firestore
const auth = getAuth(app);
const db = getFirestore(app);

// Referências dos Elementos do DOM
const telaLogin = document.getElementById("tela-login");
const telaAulas = document.getElementById("tela-aulas");

const formLogin = document.getElementById("form-login");
const inputEmail = document.getElementById("login-email");
const inputPassword = document.getElementById("login-password");
const errorContainer = document.getElementById("login-error");
const btnText = document.getElementById("btn-text");
const loginSpinner = document.getElementById("login-spinner");
const btnEntrar = document.getElementById("btn-entrar");
const btnGoogle = document.getElementById("btn-google");

const alunoNome = document.getElementById("aluno-nome");
const alunoMatricula = document.getElementById("aluno-matricula");
const alunoAvatar = document.getElementById("aluno-avatar-initials");
const aulasCountBadge = document.getElementById("aulas-count");
const aulasLoading = document.getElementById("aulas-loading");
const aulasEmpty = document.getElementById("aulas-empty");
const listaAulas = document.getElementById("lista-aulas");
const btnLogout = document.getElementById("btn-logout");

// Mapeamento de mensagens de erro amigáveis em português
function obterMensagemErro(codigo) {
    switch (codigo) {
        case "auth/invalid-email":
            return "O endereço de e-mail inserido é inválido.";
        case "auth/user-disabled":
            return "Esta conta de aluno foi desativada.";
        case "auth/user-not-found":
            return "Nenhum aluno encontrado com este e-mail.";
        case "auth/wrong-password":
            return "Senha incorreta. Tente novamente.";
        case "auth/invalid-credential":
            return "E-mail ou senha incorretos. Verifique suas credenciais.";
        case "auth/network-request-failed":
            return "Falha de conexão. Verifique sua internet.";
        case "auth/too-many-requests":
            return "Muitas tentativas malsucedidas. Tente novamente mais tarde.";
        default:
            return "Ocorreu um erro ao fazer login. Tente novamente.";
    }
}

// Utilitário para alternar entre as telas
function alternarTelas(exibirAulas) {
    if (exibirAulas) {
        telaLogin.classList.add("hidden");
        telaAulas.classList.remove("hidden");
    } else {
        telaAulas.classList.add("hidden");
        telaLogin.classList.remove("hidden");
        // Limpar inputs e mensagens ao retornar ao login
        formLogin.reset();
        errorContainer.textContent = "";
        errorContainer.classList.add("hidden");
        if (btnGoogle) {
            btnGoogle.disabled = false;
            btnGoogle.style.opacity = "1";
        }
    }
}

// Obter iniciais para o avatar do aluno
function obterIniciais(nomeCompleto) {
    if (!nomeCompleto) return "--";
    const partes = nomeCompleto.trim().split(/\s+/);
    if (partes.length >= 2) {
        return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
    }
    return partes[0].substring(0, 2).toUpperCase();
}

// 3. Capturar submissão do formulário de login
formLogin.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = inputEmail.value.trim();
    const password = inputPassword.value;

    // Limpar erros anteriores
    errorContainer.textContent = "";
    errorContainer.classList.add("hidden");

    if (!email || !password) {
        errorContainer.textContent = "Por favor, preencha todos os campos.";
        errorContainer.classList.remove("hidden");
        return;
    }

    // Configurar estado de carregamento no botão
    btnEntrar.disabled = true;
    btnText.textContent = "Entrando...";
    loginSpinner.classList.remove("hidden");

    try {
        await signInWithEmailAndPassword(auth, email, password);
        // O redirecionamento e carregamento de dados será tratado no onAuthStateChanged
    } catch (error) {
        console.error("Erro no login:", error);
        errorContainer.textContent = obterMensagemErro(error.code);
        errorContainer.classList.remove("hidden");

        // Restaurar estado do botão
        btnEntrar.disabled = false;
        btnText.textContent = "Entrar";
        loginSpinner.classList.add("hidden");
    }
});

// Login com Google
const googleProvider = new GoogleAuthProvider();
btnGoogle.addEventListener("click", async () => {
    errorContainer.textContent = "";
    errorContainer.classList.add("hidden");
    try {
        btnGoogle.disabled = true;
        btnGoogle.style.opacity = "0.7";
        await signInWithPopup(auth, googleProvider);
    } catch (error) {
        console.error("Erro no login com Google:", error);
        errorContainer.textContent = obterMensagemErro(error.code) || error.message;
        errorContainer.classList.remove("hidden");
        btnGoogle.disabled = false;
        btnGoogle.style.opacity = "1";
    }
});

// 4. Ouvinte de estado de autenticação (onAuthStateChanged)
onAuthStateChanged(auth, async (user) => {
    if (user) {
        // Se for o administrador, redireciona para a tela de admin
        if (user.email === "admin@academia.com") {
            window.location.href = "admin.html";
            return;
        }

        // Restaurar estado do botão se ele estava desativado
        btnEntrar.disabled = false;
        btnText.textContent = "Entrar";
        loginSpinner.classList.add("hidden");

        // Alterna para a tela de aulas imediatamente
        alternarTelas(true);

        // Configura estados de visualização de carregamento de dados
        aulasLoading.classList.remove("hidden");
        aulasEmpty.classList.add("hidden");
        listaAulas.innerHTML = "";
        alunoNome.textContent = "Carregando...";
        alunoMatricula.textContent = "------";
        alunoAvatar.textContent = "--";
        aulasCountBadge.textContent = "0 aulas";

        try {
            // 5. Buscar dados do Firestore (por UID ou por Email)
            let dados = null;
            
            // Tenta buscar pelo UID (caso de email/senha criados pelo Admin)
            const docRef = doc(db, "alunos_academia", user.uid);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                dados = docSnap.data();
            } else if (user.email) {
                // Se não achar pelo UID, busca pelo email do usuário (caso de login do Google)
                const q = query(collection(db, "alunos_academia"), where("email", "==", user.email));
                const querySnapshot = await getDocs(q);
                if (!querySnapshot.empty) {
                    dados = querySnapshot.docs[0].data();
                }
            }

            if (dados) {
                const nome = dados.nome || "Aluno Sem Nome";
                const matricula = dados.matricula || "Não cadastrada";
                const aulas = dados.aulas || [];

                // Exibir dados cadastrais
                alunoNome.textContent = nome;
                alunoMatricula.textContent = matricula;
                alunoAvatar.textContent = obterIniciais(nome);

                // 6. Renderizar lista de aulas dinamicamente no DOM
                aulasLoading.classList.add("hidden");

                if (aulas.length > 0) {
                    aulasCountBadge.textContent = `${aulas.length} ${aulas.length === 1 ? 'aula' : 'aulas'}`;
                    aulasEmpty.classList.add("hidden");

                    aulas.forEach((aula, index) => {
                        const li = document.createElement("li");
                        li.className = "aula-item";
                        li.style.animationDelay = `${index * 0.05}s`;

                        // Estrutura rica de cards de aula usando SVG decorativos
                        li.innerHTML = `
                            <div class="aula-card">
                                <div class="aula-header">
                                    <div class="aula-number">#${index + 1}</div>
                                    <div class="aula-status">Ativo</div>
                                </div>
                                <h3 class="aula-title">${aula}</h3>
                                <div class="aula-footer">
                                    <span class="aula-badge">Presencial</span>
                                    <span class="aula-tag">Treino</span>
                                </div>
                            </div>
                        `;
                        listaAulas.appendChild(li);
                    });
                } else {
                    aulasCountBadge.textContent = "0 aulas";
                    aulasEmpty.classList.remove("hidden");
                }
            } else {
                // Usuário logado mas sem documento correspondente na coleção alunos
                console.warn("Documento do aluno não encontrado no Firestore para o UID:", user.uid);
                alunoNome.textContent = "Aluno não registrado";
                alunoMatricula.textContent = "Sem registro";
                alunoAvatar.textContent = "??";
                aulasLoading.classList.add("hidden");
                aulasEmpty.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="empty-icon">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    <p>Perfil do aluno não encontrado no sistema. Entre em contato com a secretaria.</p>
                `;
                aulasEmpty.classList.remove("hidden");
            }
        } catch (error) {
            console.error("Erro ao obter dados do Firestore:", error);
            aulasLoading.classList.add("hidden");
            aulasEmpty.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="empty-icon text-error">
                    <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"></polygon>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                <p>Erro ao carregar suas aulas. Verifique suas permissões no Firestore.</p>
            `;
            aulasEmpty.classList.remove("hidden");
        }
    } else {
        // 7. Se não houver usuário autenticado, volta para a tela de login
        alternarTelas(false);
    }
});

// 7. Botão de logout chama signOut(auth)
btnLogout.addEventListener("click", async () => {
    try {
        await signOut(auth);
    } catch (error) {
        console.error("Erro ao deslogar:", error);
    }
});
