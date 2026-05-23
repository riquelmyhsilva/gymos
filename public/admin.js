import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js"
import { getAuth, signOut, onAuthStateChanged, createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js"
import { getFirestore, doc, setDoc, getDocs, collection, deleteDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js"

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

// Inicializar Firebase Principal (Admin)
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Inicializar Firebase Secundário (Apenas para criar usuários sem deslogar o admin)
const secondaryApp = initializeApp(firebaseConfig, "SecondaryApp");
const secondaryAuth = getAuth(secondaryApp);

// Elementos
const telaCarregando = document.getElementById("tela-carregando");
const telaAdmin = document.getElementById("tela-admin");
const btnLogout = document.getElementById("btn-logout");

const tableBody = document.getElementById("students-table-body");
const btnAddStudent = document.getElementById("btn-add-student");

const modal = document.getElementById("modal-student");
const btnCloseModal = document.getElementById("btn-close-modal");
const formStudent = document.getElementById("form-student");
const modalTitle = document.getElementById("modal-title");
const inputId = document.getElementById("student-id");
const inputName = document.getElementById("student-name");
const inputStudentEmail = document.getElementById("student-email");
const inputStudentPassword = document.getElementById("student-password");
const inputMatricula = document.getElementById("student-matricula");
const inputAulas = document.getElementById("student-aulas");
const modalError = document.getElementById("modal-error");
const passwordGroup = document.getElementById("password-group");

// Estado
let alunos = [];

// Logout
btnLogout.addEventListener("click", async () => {
    try {
        await signOut(auth);
        window.location.href = "index.html";
    } catch (e) {
        console.error("Erro ao deslogar:", e);
    }
});

// Monitorar Estado de Autenticação
onAuthStateChanged(auth, async (user) => {
    if (user) {
        if (user.email === "admin@academia.com") {
            telaCarregando.classList.add("hidden");
            telaAdmin.classList.remove("hidden");
            carregarAlunos();
        } else {
            // Se um aluno comum tentar acessar a admin.html, manda de volta para o portal
            console.warn("Usuário logado não é administrador. Redirecionando...");
            window.location.href = "index.html";
        }
    } else {
        // Sem login, manda para a tela de login principal
        window.location.href = "index.html";
    }
});

// Carregar Alunos
async function carregarAlunos() {
    try {
        tableBody.innerHTML = "<tr><td colspan='5'>Carregando alunos...</td></tr>";
        const querySnapshot = await getDocs(collection(db, "alunos_academia"));
        alunos = [];
        querySnapshot.forEach((doc) => {
            alunos.push({ id: doc.id, ...doc.data() });
        });
        renderTable();
    } catch (error) {
        console.error("Erro ao carregar alunos:", error);
        tableBody.innerHTML = `<tr><td colspan='5' style='color: #ff8b8b; text-align: center; padding: 1.5rem;'>
            Erro ao carregar dados do Firestore: ${error.message}<br>
            <small style="color: #a0aec0;">Verifique se as Regras do Firestore (firestore.rules) foram implantadas corretamente.</small>
        </td></tr>`;
    }
}

function renderTable() {
    tableBody.innerHTML = "";
    if (alunos.length === 0) {
        tableBody.innerHTML = "<tr><td colspan='5' style='text-align: center; padding: 1.5rem;'>Nenhum aluno cadastrado.</td></tr>";
        return;
    }

    alunos.forEach(aluno => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${aluno.nome || ''}</td>
            <td>${aluno.email || 'Não informado'}</td>
            <td>${aluno.matricula || ''}</td>
            <td>${(aluno.aulas || []).length} aula(s)</td>
            <td class="action-btns">
                <button class="btn-small btn-edit" data-id="${aluno.id}">Editar</button>
                <button class="btn-small btn-delete" data-id="${aluno.id}">Excluir</button>
            </td>
        `;
        tableBody.appendChild(tr);
    });

    // Adicionar eventos aos botões
    document.querySelectorAll(".btn-edit").forEach(btn => {
        btn.addEventListener("click", (e) => abrirModal(e.target.dataset.id));
    });
    document.querySelectorAll(".btn-delete").forEach(btn => {
        btn.addEventListener("click", (e) => excluirAluno(e.target.dataset.id));
    });
}

// Modal Functions
btnAddStudent.addEventListener("click", () => abrirModal());
btnCloseModal.addEventListener("click", fecharModal);

function abrirModal(id = null) {
    modalError.classList.add("hidden");
    formStudent.reset();
    
    if (id) {
        modalTitle.textContent = "Editar Aluno";
        const aluno = alunos.find(a => a.id === id);
        if (aluno) {
            inputId.value = aluno.id;
            inputName.value = aluno.nome || "";
            inputStudentEmail.value = aluno.email || "";
            inputStudentEmail.disabled = true; // Não permite alterar email existente
            passwordGroup.style.display = "none";
            inputStudentPassword.required = false;
            inputMatricula.value = aluno.matricula || "";
            inputAulas.value = (aluno.aulas || []).join("\n");
        }
    } else {
        modalTitle.textContent = "Adicionar Novo Aluno";
        inputId.value = "";
        inputStudentEmail.disabled = false;
        passwordGroup.style.display = "block";
        inputStudentPassword.required = true;
    }
    modal.classList.remove("hidden");
}

function fecharModal() {
    modal.classList.add("hidden");
}

formStudent.addEventListener("submit", async (e) => {
    e.preventDefault();
    modalError.classList.add("hidden");
    
    const id = inputId.value;
    const nome = inputName.value.trim();
    const email = inputStudentEmail.value.trim();
    const matricula = inputMatricula.value.trim();
    const aulas = inputAulas.value.split('\n').map(a => a.trim()).filter(a => a);
    const password = inputStudentPassword.value;
    
    const btnSubmit = document.getElementById("btn-save-student");
    const originalText = btnSubmit.textContent;
    btnSubmit.disabled = true;
    btnSubmit.textContent = "Salvando...";

    try {
        if (id) {
            // Edição: Atualizar apenas no Firestore
            await updateDoc(doc(db, "alunos_academia", id), {
                nome,
                matricula,
                aulas
            });
        } else {
            // Novo Aluno: Criar no Auth Secundário e depois no Firestore
            if (!password || password.length < 6) {
                throw new Error("A senha deve ter pelo menos 6 caracteres.");
            }
            
            // 1. Criar usuário no Auth (App secundário para não deslogar o admin)
            const userCredential = await createUserWithEmailAndPassword(secondaryAuth, email, password);
            const newUid = userCredential.user.uid;
            
            // 2. Deslogar o usuário do app secundário imediatamente
            await signOut(secondaryAuth);
            
            // 3. Salvar dados no Firestore usando o App principal (Admin já autenticado)
            await setDoc(doc(db, "alunos_academia", newUid), {
                nome,
                email,
                matricula,
                aulas
            });
        }
        
        fecharModal();
        await carregarAlunos();
    } catch (error) {
        console.error("Erro ao salvar aluno:", error);
        modalError.textContent = error.message;
        modalError.classList.remove("hidden");
    } finally {
        btnSubmit.disabled = false;
        btnSubmit.textContent = originalText;
    }
});

// Excluir Aluno
async function excluirAluno(id) {
    if (confirm("Tem certeza que deseja excluir o perfil deste aluno? Ele não poderá ver suas aulas. (Obs: O login não é excluído, apenas o perfil).")) {
        try {
            await deleteDoc(doc(db, "alunos_academia", id));
            await carregarAlunos();
        } catch (error) {
            console.error("Erro ao excluir:", error);
            alert("Erro ao excluir aluno: " + error.message);
        }
    }
}
