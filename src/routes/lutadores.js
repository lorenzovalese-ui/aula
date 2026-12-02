import {Router} from 'express';
import dadosIniciais from '../../data/lutadores.json' with {type: 'json'};

const router = Router();

//armazenamento temporario
export const lutadores = [...dadosIniciais]   
let proximoId = Math.max(...lutadores.map((lutador) => lutador.id)) +1

function buscarIndice(id) {
  return lutadores.findIndex((Lutador) => Lutador.id === Number(id))
} 
 
const obrigatorios = ['nome','reino','nivel_poder']

function camposAusentes(dados){
  return obrigatorios.filter((campo) => dados?.[campo] === undefined)
}


// Rota lutadores
router.get('/', (req, res) => {
  try {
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
router.get('/campeao', (req, res) => {
  const campeao = lutadores.reduce((atual, lutador) => {
    return lutador.nivel_poder > atual.nivel_poder ? lutador : atual;
  });
  res.json(campeao);
});

// lutadores/id
router.get('/:id', (req, res) => {
  const indice = buscarIndice(req.params.id);

  if (indice === -1) {
    return res.status(404).json({ erro: 'Lutador não encontrado' });
  }

  res.json(lutadores[indice]);
});

//criar lutadores
router.post('/', (req,res) =>{
 const {nome, reino, nivel_poder} = req.body
 const novo = {id: proximoId++, nome, reino, nivel_poder}

 lutadores.push(novo)
 res.status(201).json(novo)

})

//atualizar lutador
router.put('/:id', (req, res) => {
  const indice = buscarIndice(req.params.id);

  if (indice === -1) {
    return res.status(404).json({ erro: 'Lutador não encontrado' });
  }

const {nome, reino, nivel_poder,} = req.body
lutadores[indice] = {id: lutadores[indice].id, nome, reino, nivel_poder}
res.json(lutadores[indice]);
});

//excluir lutador
router.delete('/:id', (req, res) => {
  const indice = buscarIndice(req.params.id);

  if (indice === -1) {
    return res.status(404).json({ erro: 'Lutador não encontrado' });
  }
lutadores.sclice(indice, 1)
res.status(204).end()  
});

export default router;