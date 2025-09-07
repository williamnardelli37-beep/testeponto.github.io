// Instale estes pacotes primeiro: npm install express cors body-parser fs-extra
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs/promises'); // Use fs/promises para funções assíncronas
const path = require('path');

const app = express();
const PORT = 3000;

// O Vercel lida com isso de forma diferente, mas para rodar localmente, usaremos essa abordagem.
const EMPLOYEE_DATA_FILE = 'employeeData.json';
const USERS_FILE = 'users.json';

// Middlewares
app.use(cors());
app.use(bodyParser.json());

// --- Rotas da API para o Ponto Eletrônico ---

app.post('/api/saveData', async (req, res) => {
    const data = req.body;
    await fs.writeFile(EMPLOYEE_DATA_FILE, JSON.stringify(data, null, 2));
    res.status(200).send('Dados salvos com sucesso.');
});

app.get('/api/employeeData', async (req, res) => {
    try {
        const data = await fs.readFile(EMPLOYEE_DATA_FILE, 'utf8');
        res.json(JSON.parse(data));
    } catch (error) {
        res.json({});
    }
});

// --- Rotas da API para as Contas de Usuários ---

app.get('/api/users', async (req, res) => {
    try {
        const data = await fs.readFile(USERS_FILE, 'utf8');
        res.json(JSON.parse(data));
    } catch (error) {
        res.json({});
    }
});

app.post('/api/createUser', async (req, res) => {
    const newUser = req.body;
    let users = {};
    try {
        users = JSON.parse(await fs.readFile(USERS_FILE, 'utf8'));
    } catch (error) {}
    
    users[newUser.username] = { 
        password: newUser.password, 
        profilePicture: newUser.profilePicture || ''
    };
    await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
    res.status(201).send('Conta criada com sucesso.');
});

app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    let users = {};
    try {
        users = JSON.parse(await fs.readFile(USERS_FILE, 'utf8'));
    } catch (error) {
        return res.status(401).send('Usuário ou senha incorretos.');
    }
    
    if (users[username] && users[username].password === password) {
        res.status(200).send('Login bem-sucedido.');
    } else {
        res.status(401).send('Usuário ou senha incorretos.');
    }
});

// Inicia o servidor para ser executado localmente.
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});