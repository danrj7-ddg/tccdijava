/
<let> alunos= 

</let>

// Controle de edição
let alunoEditando = null;

// Map obrigatório do projeto
const statusMap = new Map([
    ["APR", "Aprovado"],
    ["REP", "Reprovado"]
]);


const form = document.getElementById("formAluno");
const tbody = document.getElementById("tbody");
const busca = document.getElementById("busca");
const erro = document.getElementById("erro");
const temaBtn = document.getElementById("temaBtn");

// ===============================
// LOCAL STORAGE
// ===============================

function salvarLocalStorage() {
    localStorage.setItem("alunos", JSON.stringify(alunos));
}

// ===============================
// ID ÚNICO COM DO...WHILE
// ===============================

function gerarId() {

    let id;

    do {
        id = Math.floor(Math.random() * 999999);
    }
    while (
        alunos.some(aluno => aluno.id === id)
    );

    return id;
}

// ===============================
// MÉDIA PONDERADA
// ===============================

function calcularMedia(n1, n2, n3) {

    return (
        (n1 * 2) +
        (n2 * 3) +
        (n3 * 5)
    ) / 10;
}

// ===============================
// CONCEITO COM SWITCH
// ===============================

function obterConceito(media) {

    switch (true) {

        case media >= 9:
            return "A";

        case media >= 8:
            return "B";

        case media >= 7:
            return "C";

        default:
            return "D";
    }
}

// ===============================
// STATUS
// ===============================

function obterStatus(media, frequencia) {

    if (media >= 7 && frequencia >= 75) {
        return statusMap.get("APR");
    }

    return statusMap.get("REP");
}

// ===============================
// DASHBOARD
// ===============================

function atualizarDashboard() {

    const total =
        alunos.length;

    const aprovados =
        alunos.filter(
            aluno => aluno.status === "Aprovado"
        ).length;

    const reprovados =
        total - aprovados;

    const mediaGeral =
        total > 0
            ? alunos.reduce(
                (soma, aluno) =>
                    soma + aluno.media,
                0
            ) / total
            : 0;

    document.getElementById(
        "totalAlunos"
    ).textContent = total;

    document.getElementById(
        "aprovados"
    ).textContent = aprovados;

    document.getElementById(
        "reprovados"
    ).textContent = reprovados;

    document.getElementById(
        "mediaGeral"
    ).textContent =
        mediaGeral.toFixed(2);
}

// ===============================
// TABELA
// ===============================

function renderizarTabela(lista = alunos) {

    tbody.innerHTML = "";

    // FOR-OF obrigatório

    for (const aluno of lista) {

        const linha =
        document.createElement("tr");

        linha.innerHTML = `
            <td>${aluno.nome}</td>
            <td>${aluno.media.toFixed(2)}</td>
            <td>${aluno.conceito}</td>
            <td>${aluno.status}</td>
            <td>
                ${aluno.contato?.email ??
                "E-mail não informado"}
            </td>
            <td>
                <button onclick="editarAluno(${aluno.id})">
                    Editar
                </button>

                <button onclick="excluirAluno(${aluno.id})">
                    Excluir
                </button>
            </td>
        `;

        tbody.appendChild(linha);
    }

    atualizarDashboard();
}

// ===============================
// CADASTRO
// ===============================

form.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        erro.textContent = "";

        try {

            const nome =
                document
                .getElementById("nome")
                .value
                .trim();

            const nota1 =
                Number(
                    document
                    .getElementById("nota1")
                    .value
                );

            const nota2 =
                Number(
                    document
                    .getElementById("nota2")
                    .value
                );

            const nota3 =
                Number(
                    document
                    .getElementById("nota3")
                    .value
                );

            const presencas =
                Number(
                    document
                    .getElementById("presencas")
                    .value
                );

            const aulasTotais =
                Number(
                    document
                    .getElementById("aulasTotais")
                    .value
                );

            const telefone =
                document
                .getElementById("telefone")
                .value;

            const email =
                document
                .getElementById("email")
                .value;

            if (!nome) {
                throw new Error(
                    "Nome é obrigatório."
                );
            }

            const notas =
            [nota1, nota2, nota3];

            for (const nota of notas) {

                if (
                    isNaN(nota) ||
                    nota < 0 ||
                    nota > 10
                ) {

                    throw new Error(
                        "Notas devem estar entre 0 e 10."
                    );
                }
            }

            if (
                presencas <= 0 ||
                aulasTotais <= 0
            ) {

                throw new Error(
                    "Frequência inválida."
                );
            }

            const media =
                calcularMedia(
                    nota1,
                    nota2,
                    nota3
                );

            const frequencia =
                (presencas / aulasTotais) * 100;

            const aluno = {

                id:
                    alunoEditando ??
                    gerarId(),

                nome,

                media,

                conceito:
                    obterConceito(media),

                status:
                    obterStatus(
                        media,
                        frequencia
                    ),

                contato: {
                    telefone,
                    email
                }
            };

            if (alunoEditando) {

                alunos =
                alunos.map(
                    item =>
                        item.id === alunoEditando
                            ? aluno
                            : item
                );

                alunoEditando = null;

            } else {

                alunos.push(aluno);
            }

            salvarLocalStorage();

            renderizarTabela();

            form.reset();

        }
        catch (exception) {

            erro.textContent =
                exception.message;
        }
        finally {

            console.log(
                "Processamento concluído."
            );
        }
    }
);

// ===============================
// EDITAR
// ===============================

function editarAluno(id) {

    const aluno =
        alunos.find(
            item => item.id === id
        );

    if (!aluno) return;

    alunoEditando = id;

    document.getElementById("nome").value =
        aluno.nome;
}

// ===============================
// EXCLUIR
// ===============================

function excluirAluno(id) {

    if (
        !confirm(
            "Deseja excluir este aluno?"
        )
    ) {
        return;
    }

    alunos =
    alunos.filter(
        aluno => aluno.id !== id
    );

    salvarLocalStorage();

    renderizarTabela();
}

// ===============================
// PESQUISA
// ===============================

if (busca) {

    busca.addEventListener(
        "input",
        function() {

            const termo =
                this.value
                .toLowerCase();

            const resultado =
            alunos.filter(
                aluno =>
                aluno.nome
                .toLowerCase()
                .includes(termo)
            );

            renderizarTabela(
                resultado
            );
        }
    );
}

// ===============================
// TEMA ESCURO
// ===============================

if (temaBtn) {

    temaBtn.addEventListener(
        "click",
        function() {

            document.body
            .classList
            .toggle("dark");
        }
    );
}

// ===============================
// GAMIFICAÇÃO
// ===============================

function desafioMatematico() {

    const a =
        Math.floor(
            Math.random() * 20
        );

    const b =
        Math.floor(
            Math.random() * 20
        );

    const resposta =
        prompt(
            `Quanto é ${a} + ${b}?`
        );

    const resultado =
        document.getElementById(
            "jogo"
        );

    if (
        Number(resposta) === a + b
    ) {

        resultado.textContent =
            "✅ Parabéns! Acertou.";

    } else {

        resultado.textContent =
            `❌ Errou. Resposta correta: ${a+b}`;
    }
}

// ===============================
// INICIALIZAÇÃO
// ===============================

renderizarTabela();