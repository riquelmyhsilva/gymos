import { uuidv4 } from "./uuid.js";

/**
 * Procedural demo database seeder to populate Firestore with sample records.
 * @param {Object} dbClient DB class instance
 */
export async function runSeeder(dbClient) {
    const plans = [
        { id: uuidv4(), nome: "Básico", descricao: "Acesso à musculação", duracao: 30, preco: 7990, modalidades: ["musculação"], ativo: true },
        { id: uuidv4(), nome: "Completo", descricao: "Musculação, spinning e pilates", duracao: 30, preco: 12990, modalidades: ["musculação", "spinning", "pilates"], ativo: true },
        { id: uuidv4(), nome: "Premium", descricao: "Acesso total livre + personal trainer", duracao: 30, preco: 19990, modalidades: ["musculação", "spinning", "pilates", "crossfit"], ativo: true }
    ];

    for (const plan of plans) {
        await dbClient.insert("plans", plan);
    }
    
    const firstNames = ["João", "Maria", "Pedro", "Ana", "Carlos", "Juliana", "Lucas", "Luana", "Mateus", "Beatriz", "Gabriel", "Camila", "Marcos", "Aline", "Felipe", "Patricia"];
    const lastNames = ["Silva", "Santos", "Oliveira", "Souza", "Rodrigues", "Ferreira", "Alves", "Pereira", "Lima", "Gomes", "Costa", "Ribeiro", "Martins", "Carvalho"];
    
    const statuses = [
        ...Array(35).fill("ativo"),
        ...Array(8).fill("vencido"),
        ...Array(5).fill("pendente"),
        ...Array(2).fill("inativo")
    ];

    const members = [];
    for (let i = 0; i < 50; i++) {
        const plan = plans[i % plans.length];
        const status = statuses[i];
        const firstName = firstNames[i % firstNames.length];
        const lastName = lastNames[(i + 3) % lastNames.length];
        const name = `${firstName} ${lastName}`;
        const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@exemplo.com`;
        const phone = `(11) 9${Math.floor(10000000 + Math.random() * 90000000)}`;
        const cpf = `${Math.floor(100 + Math.random() * 900)}.${Math.floor(100 + Math.random() * 900)}.${Math.floor(100 + Math.random() * 900)}-${Math.floor(10 + Math.random() * 90)}`;
        
        const now = new Date();
        const dataInicio = new Date();
        dataInicio.setDate(now.getDate() - (10 + i * 3));
        const dataVencimento = new Date(dataInicio);
        dataVencimento.setDate(dataInicio.getDate() + 30);
        
        const member = {
            id: uuidv4(),
            nome: name,
            cpf,
            email,
            telefone: phone,
            dataNascimento: new Date(1980 + (i % 25), i % 12, (i * 7) % 28 + 1).toISOString().split("T")[0],
            sexo: i % 2 === 0 ? "M" : "F",
            endereco: { rua: "Rua das Flores", numero: `${100 + i}`, bairro: "Centro", cidade: "São Paulo", estado: "SP", cep: "01001-000" },
            foto: null,
            planId: plan.id,
            dataInicio: dataInicio.toISOString().split("T")[0],
            dataVencimento: dataVencimento.toISOString().split("T")[0],
            status,
            observacoes: "Aluno matriculado via importação."
        };
        members.push(member);
        await dbClient.insert("members", member);
    }

    const paymentMethods = ["dinheiro", "pix", "cartao_credito", "cartao_debito", "boleto"];
    for (const member of members) {
        const plan = plans.find(p => p.id === member.planId);
        for (let m = 0; m < 6; m++) {
            const dueDate = new Date(member.dataInicio);
            dueDate.setDate(dueDate.getDate() + (m * 30));
            const isFuture = dueDate > new Date();
            const status = isFuture ? "pendente" : (Math.random() > 0.05 ? "pago" : "cancelado");
            
            const payment = {
                id: uuidv4(),
                memberId: member.id,
                planId: member.planId,
                valor: plan.preco,
                desconto: 0,
                metodoPagamento: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
                status,
                dataVencimento: dueDate.toISOString().split("T")[0],
                dataPagamento: status === "pago" ? dueDate.toISOString().split("T")[0] : null,
                referencia: `${dueDate.getFullYear()}-${String(dueDate.getMonth() + 1).padStart(2, "0")}`,
                observacoes: "Mensalidade padrão."
            };
            await dbClient.insert("payments", payment);
        }
    }

    const workoutsDef = [
        { nome: "Treino A - Superior", descricao: "Foco em peito, tríceps e ombros", exercicios: [
            { nome: "Supino Reto", series: 4, repeticoes: "8-12", carga: "20kg", descanso: 60, observacoes: "Cadência lenta" },
            { nome: "Desenvolvimento Halteres", series: 3, repeticoes: "10", carga: "12kg", descanso: 45, observacoes: "Manter postura ereta" },
            { nome: "Tríceps Pulley", series: 3, repeticoes: "12", carga: "15kg", descanso: 45, observacoes: "Cotovelos colados ao corpo" }
        ]},
        { nome: "Treino B - Inferior", descricao: "Foco em quadríceps e panturrilhas", exercicios: [
            { nome: "Agachamento Livre", series: 4, repeticoes: "10", carga: "30kg", descanso: 90, observacoes: "Aprofundar agachamento" },
            { nome: "Leg Press 45", series: 3, repeticoes: "12", carga: "120kg", descanso: 60, observacoes: "Amplitude máxima" },
            { nome: "Cadeira Extensora", series: 3, repeticoes: "15", carga: "35kg", descanso: 45, observacoes: "Pico de contração de 1s" }
        ]}
    ];

    for (let i = 0; i < 5; i++) {
        const member = members[i % members.length];
        const wDef = workoutsDef[i % workoutsDef.length];
        const workout = {
            id: uuidv4(),
            memberId: member.id,
            nome: wDef.nome,
            descricao: wDef.descricao,
            exercicios: wDef.exercicios,
            criadoPor: "Coordenador Técnico",
            ativo: true
        };
        await dbClient.insert("workouts", workout);
    }

    const weekdays = [1, 2, 3, 4, 5];
    const now = new Date();
    const startDate = new Date();
    startDate.setMonth(now.getMonth() - 2); // Seed 2 months for performance

    for (let day = new Date(startDate); day <= now; day.setDate(day.getDate() + 1)) {
        if (weekdays.includes(day.getDay())) {
            const activeMembers = members.filter(m => m.status === "ativo");
            for (let c = 0; c < 5; c++) {
                const member = activeMembers[(day.getDate() + c) % activeMembers.length];
                if (!member) continue;
                const checkinTime = new Date(day);
                checkinTime.setHours(7 + (c % 12), (c * 13) % 60);

                await dbClient.insert("checkins", {
                    id: uuidv4(),
                    memberId: member.id,
                    timestamp: checkinTime.toISOString(),
                    tipo: "entrada",
                    modalidade: c % 3 === 0 ? "spinning" : (c % 3 === 1 ? "pilates" : "musculação")
                });
            }
        }
    }
    console.log("Seeding complete!");
}
