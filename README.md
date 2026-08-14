# OrganizeAI (versão Node.js)

Versão convertida do projeto original (PHP + MySQL) para **Node.js + Express**,
sem precisar de XAMPP nem MySQL. Os dados ficam salvos em arquivos JSON
dentro da pasta `data/`.

## Como rodar

1. Instale o [Node.js](https://nodejs.org) (se ainda não tiver).
2. Abra um terminal dentro dessa pasta e rode:
   ```
   npm install
   ```
3. Depois, para iniciar o servidor:
   ```
   npm start
   ```
4. Acesse no navegador: **http://localhost:3000/index.html**

## Login de teste

| E-mail | Senha |
|---|---|
| joao@email.com | 123456 |
| maria@email.com | 123456 |
| admin@email.com | 123456 |

Esses usuários são criados automaticamente na primeira vez que o servidor
roda (arquivo `data/usuarios.json`), com senha criptografada via bcrypt.

## Configuração (.env)

- `PORT` — porta em que o servidor roda (padrão: 3000)
- `DATA_DIR` — pasta onde os arquivos `usuarios.json` e `tarefas.json` ficam salvos

## Estrutura

- `server.js` — servidor Express, substitui o `backend.php`
- `data/usuarios.json` / `data/tarefas.json` — "banco de dados" em arquivo (criados automaticamente)
- `index.html` — front-end (o JavaScript já está embutido dentro dele)
- `script.js` — cópia solta do JS, não é carregada pelo `index.html` (pode ignorar ou apagar)
