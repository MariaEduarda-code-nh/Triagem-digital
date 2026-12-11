(function () {
  'use strict';

  // Menu mobile
  var nav = document.getElementById('menu');
  var btn = document.querySelector('.menu-btn');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
  }
  btn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { setMenu(false); });
  });

  // Triagem (protótipo ilustrativo)
  // ATENÇÃO: as regras abaixo são apenas demonstrativas. Em produção, devem ser
  // substituídas por um protocolo clínico validado (ex.: classificação de risco
  // adotada pela rede) definido pela equipe de saúde.
  var LEVELS = {
    red:    { letter: 'V', cls: 'lvl-red',    badge: 'Emergência',
              title: 'Procure atendimento de emergência agora',
              text: 'Os sinais informados podem indicar gravidade. Vá imediatamente a um serviço de emergência ou ligue para o SAMU (192). Não espere na fila virtual.' },
    orange: { letter: 'L', cls: 'lvl-orange', badge: 'Muito urgente',
              title: 'Dirija-se à UPA ou hospital com prioridade',
              text: 'Seus sintomas são intensos. Você será priorizado no acolhimento. Se piorar, avise a equipe imediatamente.' },
    yellow: { letter: 'A', cls: 'lvl-yellow', badge: 'Urgente',
              title: 'Atendimento na UPA com prioridade intermediária',
              text: 'Seus dados chegarão organizados à equipe de enfermagem. Fique atento e avise se algum sintoma piorar.' },
    green:  { letter: 'D', cls: 'lvl-green',  badge: 'Pouco urgente',
              title: 'Atendimento sem sinais de urgência informados',
              text: 'Você pode aguardar a avaliação da equipe. Uma unidade básica de saúde também pode ser uma boa opção. Se algo piorar, procure a equipe.' }
  };

  var form = document.getElementById('triagem-form');
  var erro = document.getElementById('erro');
  var box = document.getElementById('resultado');

  function classify(fd) {
    var graves = fd.getAll('grave');
    var criticos = graves.filter(function (g) { return g !== 'febre'; });
    var sinais = fd.getAll('sinal');
    var inten = fd.get('intensidade');
    if (criticos.length || sinais.length) return 'red';
    if (inten === 'intensa') return 'orange';
    if (graves.indexOf('febre') > -1 || inten === 'moderada' || fd.get('doenca') === 'sim' && inten !== 'leve') return 'yellow';
    return 'green';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var fd = new FormData(form);
    var faltando = [];
    if (!String(fd.get('idade') || '').trim()) faltando.push('idade');
    if (!String(fd.get('descricao') || '').trim()) faltando.push('descrição dos sintomas');
    if (!fd.get('duracao')) faltando.push('duração');
    if (!fd.get('intensidade')) faltando.push('intensidade');
    form.querySelectorAll('[aria-invalid]').forEach(function (el) { el.removeAttribute('aria-invalid'); });
    if (faltando.length) {
      erro.textContent = 'Preencha os campos obrigatórios: ' + faltando.join(', ') + '.';
      erro.hidden = false;
      ['idade', 'descricao'].forEach(function (n) {
        var el = form.elements[n];
        if (el && !el.value.trim()) el.setAttribute('aria-invalid', 'true');
      });
      erro.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    erro.hidden = true;

    var lvl = LEVELS[classify(fd)];
    var senha = lvl.letter + '-' + String(Math.floor(Math.random() * 900) + 100);
    document.getElementById('r-senha').textContent = senha;
    var badge = document.getElementById('r-nivel');
    badge.textContent = lvl.badge;
    badge.className = 'badge ' + lvl.cls;
    var nome = String(fd.get('nome') || '').trim();
    document.getElementById('r-titulo').textContent = (nome ? nome + ', ' : '') + lvl.title.charAt(0).toLowerCase() + lvl.title.slice(1);
    if (!nome) document.getElementById('r-titulo').textContent = lvl.title;
    document.getElementById('r-texto').textContent = lvl.text;
    var esp = fd.get('esp');
    document.getElementById('r-esp').textContent = esp && esp !== 'Não sei' ? 'Especialidade indicada por você: ' + esp + '.' : '';

    form.hidden = true;
    box.hidden = false;
    box.focus();
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  document.getElementById('refazer').addEventListener('click', function () {
    form.reset();
    box.hidden = true;
    form.hidden = false;
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
