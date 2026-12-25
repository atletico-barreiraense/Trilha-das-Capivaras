// Gera js/fases.js. Uso: node ferramentas/gerar-fases.js [primeira fase a refazer, padrão 16]
// As fases anteriores à primeira são mantidas como estão.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const fs = require('fs'),
  path = require('path'),
  os = require('os');
const js = f => path.join(__dirname, '../js', f);
const Rules = require(js('regras.js')),
  levelMaker = require(js('gerador.js')),
  ARTS = require(js('quadros.js'));

if (isMainThread) {
  const from = +(process.argv[2] || 16),
    out = require(js('fases.js')).slice(0, from - 1),
    todo = ARTS.map((_, i) => i + 1).filter(n => n >= from);
  let open = 0;
  const done = () => {
    const rows = out.map(L => '  ' + JSON.stringify(L)).join(',\n');
    fs.writeFileSync(
      js('fases.js'),
      `// Gerado por ferramentas/gerar-fases.js; todas as fases têm solução comprovada.\nconst LEVELS = [\n${rows}\n];\nif (typeof module !== 'undefined') module.exports = LEVELS;\n`,
    );
  };
  for (let w = 0; w < os.cpus().length; w++) {
    const k = new Worker(__filename, { workerData: 0 });
    open++;
    const next = () => (todo.length ? k.postMessage(todo.shift()) : (k.terminate(), --open || done()));
    k.on('message', ({ n, L, r }) => {
      if (!L) throw new Error('Sem solução para a fase ' + n);
      out[n - 1] = L;
      console.log(`fase ${n}: ${L.seq.length} canoas, taxa ${r.toFixed(2)}`);
      next();
    });
    next();
  }
} else
  parentPort.on('message', n => {
    const lm = levelMaker(Rules, 7919 * n + 13),
      L = lm.make(ARTS[n - 1], n, 1500, 300, 0.012),
      r = L && lm.rate(L, 400);
    if (L) delete L.tiles;
    parentPort.postMessage({ n, L, r });
  });
