const express = require("express");
const path = require('path')

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static("public"));
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

// Autenticação
app.get('/', (req, res) => {
  res.render('auth', { 
    titulo: 'Login', 
    modo: 'login' 
  });
});

app.get('/login', (req, res) => {
  res.render('auth', { 
    titulo: 'Login', 
    modo: 'login' 
  });
});

app.get('/cadastro', (req, res) => {
  res.render('auth', { 
    titulo: 'Cadastro', 
    modo: 'cadastro' 
  });
});

app.listen(PORT, () => {
    console.log(`Servidor iniciado em http://localhost:${PORT}`);
});
