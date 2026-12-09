const express = require('express');
const { listarSabores } = require('../data/sabores');

const router = express.Router();

router.get('/', async function (req, res, next) {
  try {
    res.json(await listarSabores());
  } catch (erro) {
    next(erro);   // deixa o middleware de erro do server.js responder 500
  }
});

module.exports = router;