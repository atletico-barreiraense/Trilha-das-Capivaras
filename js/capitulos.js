// Cada capítulo tem 10 fases e um lugar próprio: cores, luz, partículas no ar e música.
const CHAPTERS = [
  {
    name: 'Beira-rio',
    sky: '#ffc888', grass: '#eeb347', far: '#a9b94c', sand: '#d89a45', water: '#35a7ea', hill: '#93a848', path: '#dba03c',
    hemi: ['#fff2dc', '#c98a4a', 0.72], sun: ['#ffe3b8', 1.02],
    air: null, song: { bass: [131, 110, 147, 98], step: 0.27 },
  },
  {
    name: 'Florada dos ipês',
    sky: '#ffcfe0', grass: '#eeb09c', far: '#b4bd5c', sand: '#cf8a7c', water: '#45b2dc', hill: '#d58bab', path: '#d88f80',
    hemi: ['#fff0f4', '#d08a80', 0.74], sun: ['#ffe8dc', 0.98],
    air: { kind: 'fall', colors: ['#ff9cc8', '#ffd95a', '#ffc4de', '#f27bb0'] }, song: { bass: [147, 123, 165, 110], step: 0.3 },
  },
  {
    name: 'Pôr do sol',
    sky: '#ff8f5e', grass: '#e08d4c', far: '#b5893a', sand: '#b8643c', water: '#6f7fd6', hill: '#a85f52', path: '#c8703a',
    hemi: ['#ffe0c8', '#b0603c', 0.7], sun: ['#ffc088', 1.05],
    air: { kind: 'fall', colors: ['#ffb43c', '#e8703a', '#ffd97a'] }, song: { bass: [110, 131, 98, 123], step: 0.31 },
  },
  {
    name: 'Noite de vaga-lumes',
    sky: '#27305f', grass: '#66749f', far: '#446c62', sand: '#4c5684', water: '#2f58b5', hill: '#33506e', path: '#53608f',
    hemi: ['#c4d0ff', '#55659a', 0.86], sun: ['#d4deff', 0.8],
    air: { kind: 'glow', colors: ['#fff27a', '#d8ff7a'] }, song: { bass: [98, 117, 131, 87], step: 0.36 },
  },
  {
    name: 'Chuva de verão',
    sky: '#a9c0c4', grass: '#b7a878', far: '#7c9f5e', sand: '#8d7f5e', water: '#4f95ae', hill: '#6f9080', path: '#9c8c60',
    hemi: ['#eef6f8', '#8c8468', 0.82], sun: ['#e6eef0', 0.72],
    air: { kind: 'rain', colors: ['#e4f4ff'] }, song: { bass: [123, 98, 110, 147], step: 0.29 },
  },
  {
    name: 'Lagoa esmeralda',
    sky: '#c4f0e6', grass: '#f0dcb4', far: '#8cc45c', sand: '#e0bd84', water: '#1fbfa6', hill: '#5fae78', path: '#e2c48c',
    hemi: ['#f6fffa', '#d0b888', 0.72], sun: ['#fff4d8', 0.96],
    air: { kind: 'fluff', colors: ['#ffffff'] }, song: { bass: [131, 165, 147, 196], step: 0.26 },
  },
  {
    name: 'Arraial',
    sky: '#3a2560', grass: '#c48456', far: '#5f7350', sand: '#8a5040', water: '#4256b8', hill: '#51406e', path: '#a5663e',
    hemi: ['#ffe2c4', '#8a5a70', 0.8], sun: ['#ffd0a0', 0.9],
    air: { kind: 'rise', colors: ['#ffb43c', '#ff7a3c', '#ffe07a'] }, flags: true, song: { bass: [147, 147, 110, 98], step: 0.22 },
  },
];
const chapterOf = n => Math.floor(n / 10) % CHAPTERS.length;

// Novidades do jogo: cartão mostrado na primeira vez e na tela "Como jogar"
const NEWS = [
  { id: 'base', title: 'Cada fruta na sua canoa', text: 'Toque numa fila para mandar a capivara da frente. Com 3 da mesma fruta, a canoa parte e pinta um pedaço do desenho.' },
  { id: 'dock', title: 'O cais tem 5 lugares', text: 'Sem canoa da fruta certa, a capivara espera no cais. Se o cais lotar e ninguém puder sair, a fase acaba.' },
  { id: 'hide', from: 5, has: L => /\?/.test(L.cols.join()), title: 'Fruta surpresa', text: 'A caixa com "?" só mostra a fruta quando chega à frente da fila.' },
  { id: 'crate', from: 9, has: L => /!/.test(L.cols.join()), title: 'Caixa trancada', text: 'O número diz quantas canoas ainda precisam partir para a caixa abrir. Até lá, a fila fica parada.' },
  { id: 'gate', from: 13, has: L => !!L.gate, title: 'Cancela', text: 'Ela abre e fecha a cada jogada. Fechada, a fila espera: jogue em outra e ela abre.' },
  { id: 'tie', from: 21, has: L => /~/.test(L.cols.join()), title: 'Capivaras amarradas', text: 'A dupla só sai quando as duas estão na frente. Um toque manda as duas de uma vez, então confira se há lugar.' },
  { id: 'croc', from: 31, has: L => !!L.croc, title: 'Jacaré folgado', text: 'Ele deita no cais e sobram 4 lugares. O número nas costas diz quantas canoas faltam para ele voltar ao rio.' },
  { id: 'fog', from: 41, has: L => !!L.fog, title: 'Neblina no rio', text: 'Só dá para ver a próxima canoa. As outras aparecem como "?" até chegar a vez delas.' },
];
