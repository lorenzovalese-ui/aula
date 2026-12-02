import express from 'express';
import pacote from '../package.json' with { type: 'json' };
import lutadoresRouter, {lutadores} from './routes/lutadores.js'

const app = express();
const PORTA = 3000;
app.use(express.json());

// Home Page
app.get('/', (req, res) => {
  res.send(`Nossa Home Page: ${pacote.name} ${pacote.version}`);
});

app.use('/lutadores', lutadoresRouter)

// Rota lutadores
app.get('/lutadores', async (req, res) => {
  try {
    const lutadores = await listarLutadores();
    const { poderMin } = req.query;

    if (poderMin === undefined) {
      return res.json(lutadores);
    }

    const minimo = Number(poderMin);
    res.json(
      lutadores.filter((lutador) => {
        return lutador.nivel_poder >= minimo;
      }),
    );
  } catch (erro) {
    console.error(`Falha ${erro.message}`);
    res.status(500).json({ erro: 'Erro de Oém Undo' });
  }
});

// Rota de campeão
app.get('/lutadores/campeao', async (req, res) => {
  const lutadores = await listarLutadores();
  const campeao = lutadores.reduce((atual, lutador) => {
    return lutador.nivel_poder > atual.nivel_poder ? lutador : atual;
  });
  res.json(campeao);
});

// lutadores/id
app.get('/lutadores/:id', async (req, res) => {
  const lutadores = await listarLutadores();
  const id = Number(req.params.id);
  const lutador = lutadores.find((item) => {
    return item.id === id;
  });

  if (!lutador) {
    return res.status(404).json({ erro: 'Lutador não encontrado' });
  }

  res.json(lutador);
});

// Rota de post
app.post('/previsoes', async (req, res) => {
  const [id1, id2] = req.body.lutadores;
  const lutadores = await listarLutadores();
  const lutador1 = lutadores.find((item) => {
    return item.id === id1;
  });
  const lutador2 = lutadores.find((item) => {
    return item.id === id2;
  });

  const favorito =
    lutador1.nivel_poder >= lutador2.nivel_poder ? lutador1 : lutador2;
  res.json({
    favorito: favorito.nome,
    diferenca: lutador1.nivel_poder - lutador2.nivel_poder,
  });
});

app.listen(
  PORTA,
  console.log(
    `API ${pacote.name}, versão ${pacote.version} rodando em - http://localhost:${PORTA}`,
  ),
);
