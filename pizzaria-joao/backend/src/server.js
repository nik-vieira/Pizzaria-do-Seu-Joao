const path = require('path');
const express = require('express');

const sabores = require('./routes/sabores');
const pedidos = require('./routes/pedidos');

const pool = require('./data/db');

pool.query('SELECT 1')
  .then(function () { console.log('Banco conectado.'); })
  .catch(function (erro) {
    console.error('Falha ao conectar no banco:', erro.message);
    process.exit(1);
  });

const app = express();

app.use(express.json());                       // lê o corpo JSON da requisição
app.use('/api/sabores', sabores);
app.use('/api/pedidos', pedidos);

// Serve o frontend: assim o site e a API ficam na mesma origem (sem CORS por enquanto)
app.use(express.static(path.join(__dirname, '../../frontend')));

// JSON malformado no corpo vira 400 em vez de uma página de erro em HTML
app.use(function (erro, req, res, next) {
  if (erro.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido.' });
  }
  console.error(erro.message);
  res.status(500).json({ erro: 'Erro interno do servidor.' });
});

const PORTA = process.env.PORT || 3000;
app.listen(PORTA, function () {
  console.log('Servidor rodando em http://localhost:' + PORTA);
});