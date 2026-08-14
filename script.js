/**
 * script.js - OrganizeAI
 * Controle de modais, login, cadastro e Kanban
 */

(function() {
    'use strict';

    const API_URL = '/api';

    // ========================================
    // EFEITO NO LOGO
    // ========================================
    document.getElementById('logoLink').addEventListener('click', function(e) {
        e.preventDefault();
        // scroll suave para o topo
        window.scrollTo({ top: 0, behavior: 'smooth' });
        // efeito visual de clique (já está no CSS)
    });

    // ========================================
    // MODAIS
    // ========================================

    const loginModal = document.getElementById('loginModal');
    const registerModal = document.getElementById('registerModal');
    const loginBtn = document.getElementById('loginBtn');

    loginBtn.addEventListener('click', function(e) {
        e.preventDefault();
        loginModal.classList.add('active');
    });

    document.getElementById('closeLoginModal').addEventListener('click', function() {
        loginModal.classList.remove('active');
    });
    document.getElementById('closeRegisterModal').addEventListener('click', function() {
        registerModal.classList.remove('active');
    });

    window.addEventListener('click', function(e) {
        if (e.target === loginModal) loginModal.classList.remove('active');
        if (e.target === registerModal) registerModal.classList.remove('active');
    });

    document.getElementById('showRegisterModal').addEventListener('click', function(e) {
        e.preventDefault();
        loginModal.classList.remove('active');
        registerModal.classList.add('active');
    });
    document.getElementById('showLoginModal').addEventListener('click', function(e) {
        e.preventDefault();
        registerModal.classList.remove('active');
        loginModal.classList.add('active');
    });

    // ========================================
    // LOGIN E CADASTRO (MODAL)
    // ========================================

    document.getElementById('loginFormModal').addEventListener('submit', async function(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmailModal').value.trim();
        const senha = document.getElementById('loginSenhaModal').value.trim();
        const errorDiv = document.getElementById('loginErrorModal');
        errorDiv.style.display = 'none';

        if (!email || !senha) {
            errorDiv.textContent = 'Preencha todos os campos.';
            errorDiv.style.display = 'block';
            return;
        }

        const ok = await fazerLogin(email, senha);
        if (ok) {
            loginModal.classList.remove('active');
        } else {
            errorDiv.textContent = 'E-mail ou senha inválidos.';
            errorDiv.style.display = 'block';
        }
    });

    document.getElementById('registerFormModal').addEventListener('submit', async function(e) {
        e.preventDefault();
        const nome = document.getElementById('registerNomeModal').value.trim();
        const email = document.getElementById('registerEmailModal').value.trim();
        const senha = document.getElementById('registerSenhaModal').value.trim();
        const consentimento = document.getElementById('consentimentoModal').checked;
        const errorDiv = document.getElementById('registerErrorModal');
        errorDiv.style.display = 'none';

        if (!nome || !email || !senha || !consentimento) {
            errorDiv.textContent = 'Preencha todos os campos e aceite o consentimento LGPD.';
            errorDiv.style.display = 'block';
            return;
        }

        const ok = await fazerCadastro(nome, email, senha);
        if (ok) {
            registerModal.classList.remove('active');
            loginModal.classList.add('active');
            document.getElementById('loginEmailModal').value = email;
            document.getElementById('loginSenhaModal').value = '';
        } else {
            errorDiv.textContent = 'Erro ao cadastrar. Tente novamente.';
            errorDiv.style.display = 'block';
        }
    });

    // ========================================
    // LOGIN E CADASTRO (INLINE)
    // ========================================

    document.getElementById('showLoginInline').addEventListener('click', function(e) {
        e.preventDefault();
        document.getElementById('registerForm').style.display = 'none';
        document.getElementById('loginAreaInline').style.display = 'block';
    });
    document.getElementById('showRegisterInline').addEventListener('click', function(e) {
        e.preventDefault();
        document.getElementById('registerForm').style.display = 'block';
        document.getElementById('loginAreaInline').style.display = 'none';
    });

    document.getElementById('registerForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        const nome = document.getElementById('nome').value.trim();
        const email = document.getElementById('email').value.trim();
        const senha = document.getElementById('senha').value.trim();
        const consentimento = document.getElementById('consentimento').checked;
        const errorDiv = document.getElementById('registerErrorInline');
        errorDiv.style.display = 'none';

        if (!nome || !email || !senha || !consentimento) {
            errorDiv.textContent = 'Preencha todos os campos e aceite o consentimento LGPD.';
            errorDiv.style.display = 'block';
            return;
        }

        const ok = await fazerCadastro(nome, email, senha);
        if (!ok) {
            errorDiv.textContent = 'Erro ao cadastrar. Verifique seus dados.';
            errorDiv.style.display = 'block';
        }
    });

    document.getElementById('loginFormInline').addEventListener('submit', async function(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmailInline').value.trim();
        const senha = document.getElementById('loginSenhaInline').value.trim();
        const errorDiv = document.getElementById('loginErrorInline');
        errorDiv.style.display = 'none';

        if (!email || !senha) {
            errorDiv.textContent = 'Preencha todos os campos.';
            errorDiv.style.display = 'block';
            return;
        }

        const ok = await fazerLogin(email, senha);
        if (!ok) {
            errorDiv.textContent = 'E-mail ou senha inválidos.';
            errorDiv.style.display = 'block';
        }
    });

    // ========================================
    // FUNÇÕES DE AUTENTICAÇÃO
    // ========================================

    let usuarioId = null;
    let usuarioNome = '';

    async function fazerLogin(email, senha) {
        const formData = new FormData();
        formData.append('email', email);
        formData.append('senha', senha);

        try {
            const res = await fetch(`${API_URL}?acao=login`, {
                method: 'POST',
                body: formData
            });
            const data = await res.json();

            if (data.sucesso) {
                usuarioId = data.usuario.id;
                usuarioNome = data.usuario.nome;
                localStorage.setItem('organizeai_session', JSON.stringify(data.usuario));
                atualizarUIUsuario(data.usuario);
                carregarTarefas(usuarioId);
                alert(`Bem-vindo(a), ${data.usuario.nome}!`);
                return true;
            } else {
                console.error('Erro login:', data.erro);
                return false;
            }
        } catch (e) {
            console.error('Erro de conexão:', e);
            alert('Erro de conexão com o servidor.');
            return false;
        }
    }

    async function fazerCadastro(nome, email, senha) {
        const formData = new FormData();
        formData.append('nome', nome);
        formData.append('email', email);
        formData.append('senha', senha);

        try {
            const res = await fetch(`${API_URL}?acao=cadastrar`, {
                method: 'POST',
                body: formData
            });
            const data = await res.json();

            if (data.sucesso) {
                alert(data.mensagem || 'Cadastro realizado com sucesso!');
                return true;
            } else {
                console.error('Erro cadastro:', data.erro);
                alert(data.erro || 'Erro ao cadastrar');
                return false;
            }
        } catch (e) {
            console.error('Erro de conexão:', e);
            alert('Erro de conexão com o servidor.');
            return false;
        }
    }

    function fazerLogout() {
        usuarioId = null;
        usuarioNome = '';
        localStorage.removeItem('organizeai_session');
        document.querySelector('.nav-links .btn-primary').style.display = 'inline-flex';
        document.getElementById('logoutBtn').style.display = 'none';
        const userSpan = document.getElementById('userNameDisplay');
        if (userSpan) userSpan.remove();
        ['todo', 'doing', 'done'].forEach(status => {
            document.getElementById(status + 'List').innerHTML = '';
            document.getElementById(status + 'Count').textContent = '0';
        });
        document.getElementById('taskDone').textContent = '0';
        document.getElementById('taskDoing').textContent = '0';
        document.getElementById('taskTotal').textContent = '0';
        document.getElementById('taskLate').textContent = '0';
        alert('Logout realizado com sucesso.');
    }

    function atualizarUIUsuario(usuario) {
        document.querySelector('.nav-links .btn-primary').style.display = 'none';
        const logoutBtn = document.getElementById('logoutBtn');
        logoutBtn.style.display = 'inline-flex';
        let userSpan = document.getElementById('userNameDisplay');
        if (!userSpan) {
            userSpan = document.createElement('span');
            userSpan.id = 'userNameDisplay';
            userSpan.style.color = '#2C4A8C';
            userSpan.style.fontWeight = '600';
            userSpan.style.marginRight = '10px';
            logoutBtn.parentNode.insertBefore(userSpan, logoutBtn);
        }
        userSpan.textContent = `Olá, ${usuario.nome.split(' ')[0]}`;
    }

    document.getElementById('logoutBtn').addEventListener('click', fazerLogout);

    // ========================================
    // TAREFAS (KANBAN)
    // ========================================

    const taskLists = {
        todo: document.getElementById('todoList'),
        doing: document.getElementById('doingList'),
        done: document.getElementById('doneList')
    };
    const counts = {
        todo: document.getElementById('todoCount'),
        doing: document.getElementById('doingCount'),
        done: document.getElementById('doneCount')
    };

    async function carregarTarefas(usuarioId) {
        try {
            const res = await fetch(`${API_URL}?acao=tarefas&usuario_id=${usuarioId}`);
            const data = await res.json();
            if (data.sucesso) {
                ['todo', 'doing', 'done'].forEach(status => {
                    taskLists[status].innerHTML = '';
                    counts[status].textContent = '0';
                });
                data.tarefas.forEach(tarefa => adicionarTarefaDOM(tarefa));
                atualizarMetricas();
            } else {
                console.error('Erro ao carregar tarefas:', data.erro);
            }
        } catch (e) {
            console.error('Erro de conexão:', e);
        }
    }

    function adicionarTarefaDOM(tarefa) {
        const status = tarefa.status || 'todo';
        const list = taskLists[status];
        const li = document.createElement('li');
        li.className = 'task-card';
        li.dataset.id = tarefa.id;
        li.dataset.status = status;
        li.innerHTML = `
            <span class="task-title">${tarefa.titulo}</span>
            <span class="task-priority ${tarefa.prioridade}">${tarefa.prioridade}</span>
        `;
        li.addEventListener('click', moverTarefa);
        list.appendChild(li);
        counts[status].textContent = list.children.length;
    }

    async function moverTarefa() {
        if (!usuarioId) { alert('Faça login para mover tarefas.'); return; }
        const task = this;
        const id = task.dataset.id;
        const currentStatus = task.dataset.status;
        let nextStatus = currentStatus === 'todo' ? 'doing' : currentStatus === 'doing' ? 'done' : 'todo';

        try {
            const formData = new FormData();
            formData.append('tarefa_id', id);
            formData.append('status', nextStatus);
            const res = await fetch(`${API_URL}?acao=mover_tarefa`, { method: 'POST', body: formData });
            const data = await res.json();
            if (data.sucesso) {
                const currentList = taskLists[currentStatus];
                currentList.removeChild(task);
                counts[currentStatus].textContent = currentList.children.length;
                task.dataset.status = nextStatus;
                const nextList = taskLists[nextStatus];
                nextList.appendChild(task);
                counts[nextStatus].textContent = nextList.children.length;
                atualizarMetricas();
            } else {
                alert(data.erro || 'Erro ao mover tarefa.');
            }
        } catch (e) {
            alert('Erro de conexão.');
        }
    }

    async function adicionarNovaTarefa(status) {
        if (!usuarioId) { alert('Faça login para adicionar tarefas.'); return; }
        const titulo = prompt('Digite o título da nova tarefa:');
        if (!titulo) return;
        const prioridade = prompt('Prioridade (alta, media, baixa):', 'media');

        const formData = new FormData();
        formData.append('usuario_id', usuarioId);
        formData.append('titulo', titulo);
        formData.append('prioridade', prioridade || 'media');
        formData.append('status', status);

        try {
            const res = await fetch(`${API_URL}?acao=adicionar_tarefa`, { method: 'POST', body: formData });
            const data = await res.json();
            if (data.sucesso) {
                adicionarTarefaDOM(data.tarefa);
                atualizarMetricas();
            } else {
                alert(data.erro || 'Erro ao adicionar tarefa.');
            }
        } catch (e) {
            alert('Erro de conexão.');
        }
    }

    function atualizarMetricas() {
        const todo = taskLists.todo.children.length;
        const doing = taskLists.doing.children.length;
        const done = taskLists.done.children.length;
        document.getElementById('taskDone').textContent = done;
        document.getElementById('taskDoing').textContent = doing;
        document.getElementById('taskTotal').textContent = todo + doing + done;
        document.getElementById('taskLate').textContent = Math.floor(Math.random() * 3);
    }

    document.querySelectorAll('.add-task').forEach(function(btn) {
        btn.addEventListener('click', function() {
            adicionarNovaTarefa(this.dataset.status);
        });
    });

    // ========================================
    // MENU MOBILE
    // ========================================

    document.getElementById('menuBtn').addEventListener('click', function() {
        document.getElementById('navLinks').classList.toggle('open');
        this.querySelector('i').className = document.getElementById('navLinks').classList.contains('open') ?
            'fas fa-times' : 'fas fa-bars';
    });
    document.querySelectorAll('.nav-links a').forEach(function(link) {
        link.addEventListener('click', function() {
            document.getElementById('navLinks').classList.remove('open');
            document.getElementById('menuBtn').querySelector('i').className = 'fas fa-bars';
        });
    });

    // ========================================
    // SMOOTH SCROLL
    // ========================================

    document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
            }
        });
    });

    // ========================================
    // INICIALIZAÇÃO
    // ========================================

    const session = JSON.parse(localStorage.getItem('organizeai_session'));
    if (session && session.id) {
        usuarioId = session.id;
        usuarioNome = session.nome;
        atualizarUIUsuario(session);
        carregarTarefas(usuarioId);
    }

    console.log('🚀 OrganizeAI - Modais de Login/Cadastro ativos');
})();