/**
 * server.js - API do OrganizeAI (versão Node.js)
 * Substitui o backend.php + MySQL por Express + arquivos JSON.
 * Mantém as mesmas ações (?acao=login, cadastrar, tarefas, adicionar_tarefa, mover_tarefa)
 * pra não precisar mudar a lógica do front-end.
 */

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, process.env.DATA_DIR || './data');
const USUARIOS_FILE = path.join(DATA_DIR, 'usuarios.json');
const TAREFAS_FILE = path.join(DATA_DIR, 'tarefas.json');

const app = express();
const upload = multer(); // processa os campos enviados via FormData (multipart/form-data)

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname)); // serve index.html, script.js, style.css direto da raiz

// ========================================
// "BANCO DE DADOS" EM ARQUIVOS JSON
// ========================================

function garantirArquivos() {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

    if (!fs.existsSync(USUARIOS_FILE)) {
        const senhaPadrao = bcrypt.hashSync('123456', 10);
        const usuarios = [
            { id: 1, nome: 'João Silva', email: 'joao@email.com', senha: senhaPadrao },
            { id: 2, nome: 'Maria Oliveira', email: 'maria@email.com', senha: senhaPadrao },
            { id: 3, nome: 'Admin', email: 'admin@email.com', senha: senhaPadrao }
        ];
        fs.writeFileSync(USUARIOS_FILE, JSON.stringify(usuarios, null, 2));
    }

    if (!fs.existsSync(TAREFAS_FILE)) {
        const tarefas = [
            { id: 1, usuario_id: 1, titulo: 'Revisar apresentação', prioridade: 'alta', status: 'todo' },
            { id: 2, usuario_id: 1, titulo: 'Responder e-mails', prioridade: 'media', status: 'todo' },
            { id: 3, usuario_id: 1, titulo: 'Elaborar relatório', prioridade: 'alta', status: 'doing' },
            { id: 4, usuario_id: 1, titulo: 'Corrigir artefatos', prioridade: 'media', status: 'doing' },
            { id: 5, usuario_id: 1, titulo: 'Enviar proposta', prioridade: 'alta', status: 'done' },
            { id: 6, usuario_id: 2, titulo: 'Organizar arquivos', prioridade: 'baixa', status: 'todo' },
            { id: 7, usuario_id: 2, titulo: 'Atualizar site', prioridade: 'media', status: 'done' }
        ];
        fs.writeFileSync(TAREFAS_FILE, JSON.stringify(tarefas, null, 2));
    }
}

function lerUsuarios() {
    return JSON.parse(fs.readFileSync(USUARIOS_FILE, 'utf-8'));
}
function salvarUsuarios(usuarios) {
    fs.writeFileSync(USUARIOS_FILE, JSON.stringify(usuarios, null, 2));
}
function lerTarefas() {
    return JSON.parse(fs.readFileSync(TAREFAS_FILE, 'utf-8'));
}
function salvarTarefas(tarefas) {
    fs.writeFileSync(TAREFAS_FILE, JSON.stringify(tarefas, null, 2));
}

// ========================================
// ROTEADOR - imita ?acao= do backend.php
// ========================================

app.all('/api', upload.none(), (req, res) => {
    const acao = req.query.acao || '';
    const dados = { ...req.query, ...req.body };

    try {
        switch (acao) {
            case 'login':
                return login(dados, res);
            case 'cadastrar':
                return cadastrar(dados, res);
            case 'tarefas':
                return listarTarefas(dados, res);
            case 'adicionar_tarefa':
                return adicionarTarefa(dados, res);
            case 'mover_tarefa':
                return moverTarefa(dados, res);
            case 'remover_tarefa':
                return removerTarefa(dados, res);
            default:
                return res.json({ erro: 'Ação inválida' });
        }
    } catch (e) {
        console.error(e);
        res.status(500).json({ erro: 'Erro interno: ' + e.message });
    }
});

// ========================================
// FUNÇÕES (mesma lógica do backend.php)
// ========================================

function login({ email, senha }, res) {
    if (!email || !senha) {
        return res.json({ erro: 'E-mail e senha são obrigatórios' });
    }

    const usuarios = lerUsuarios();
    const usuario = usuarios.find(u => u.email === email);

    if (usuario && bcrypt.compareSync(senha, usuario.senha)) {
        const { senha: _omit, ...usuarioSemSenha } = usuario;
        return res.json({ sucesso: true, usuario: usuarioSemSenha });
    }
    return res.json({ erro: 'E-mail ou senha inválidos' });
}

function cadastrar({ nome, email, senha }, res) {
    if (!nome || !email || !senha) {
        return res.json({ erro: 'Todos os campos são obrigatórios' });
    }

    const usuarios = lerUsuarios();
    if (usuarios.some(u => u.email === email)) {
        return res.json({ erro: 'E-mail já cadastrado' });
    }

    const novoId = usuarios.length ? Math.max(...usuarios.map(u => u.id)) + 1 : 1;
    usuarios.push({ id: novoId, nome, email, senha: bcrypt.hashSync(senha, 10) });
    salvarUsuarios(usuarios);

    return res.json({ sucesso: true, mensagem: 'Cadastro realizado com sucesso' });
}

function listarTarefas({ usuario_id }, res) {
    if (!usuario_id) {
        return res.json({ erro: 'Usuário não identificado' });
    }
    const tarefas = lerTarefas().filter(t => String(t.usuario_id) === String(usuario_id));
    return res.json({ sucesso: true, tarefas });
}

function adicionarTarefa({ usuario_id, titulo, prioridade, status }, res) {
    if (!usuario_id) {
        return res.json({ erro: 'Usuário não identificado' });
    }
    const tarefas = lerTarefas();
    const novoId = tarefas.length ? Math.max(...tarefas.map(t => t.id)) + 1 : 1;
    const novaTarefa = {
        id: novoId,
        usuario_id: Number(usuario_id),
        titulo: titulo || 'Nova tarefa',
        prioridade: prioridade || 'media',
        status: status || 'todo'
    };
    tarefas.push(novaTarefa);
    salvarTarefas(tarefas);

    return res.json({ sucesso: true, tarefa: novaTarefa });
}

function moverTarefa({ tarefa_id, status }, res) {
    if (!tarefa_id || !status) {
        return res.json({ erro: 'Dados inválidos' });
    }
    const tarefas = lerTarefas();
    const tarefa = tarefas.find(t => String(t.id) === String(tarefa_id));
    if (!tarefa) {
        return res.json({ erro: 'Tarefa não encontrada' });
    }
    tarefa.status = status;
    salvarTarefas(tarefas);

    return res.json({ sucesso: true, mensagem: 'Tarefa movida com sucesso' });
}

function removerTarefa({ tarefa_id }, res) {
    if (!tarefa_id) {
        return res.json({ erro: 'Dados inválidos' });
    }
    const tarefas = lerTarefas();
    const existe = tarefas.some(t => String(t.id) === String(tarefa_id));
    if (!existe) {
        return res.json({ erro: 'Tarefa não encontrada' });
    }
    const tarefasRestantes = tarefas.filter(t => String(t.id) !== String(tarefa_id));
    salvarTarefas(tarefasRestantes);

    return res.json({ sucesso: true, mensagem: 'Tarefa retirada com sucesso' });
}

// ========================================
// INICIAR SERVIDOR
// ========================================

garantirArquivos();
app.listen(PORT, () => {
    console.log(`OrganizeAI rodando em http://localhost:${PORT}`);
});
