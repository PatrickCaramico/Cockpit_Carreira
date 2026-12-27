/* Cockpit de Carreira: datas como texto AAAA-MM-DD, sempre no fuso do aparelho. */
(function () {
  'use strict';
  const CC = (globalThis.CC = globalThis.CC || {});
  const { plural, lista } = CC.texto;
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const p2 = (n) => String(n).padStart(2, '0');
  const partes = (s) => s.split('-').map(Number);
  const iso = (d) => `${String(d.getFullYear()).padStart(4, '0')}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const utc = (s) => { const [a, m, d] = partes(s); return Date.UTC(a, m - 1, d); };
  const deUtc = (n) => new Date(n).toISOString().slice(0, 10);

  const hoje = () => iso(new Date());
  const valida = (s) => typeof s === 'string' && /^(19|20)\d\d-\d\d-\d\d$/.test(s) && !Number.isNaN(utc(s)) && deUtc(utc(s)) === s;
  const mesValido = (m) => typeof m === 'string' && valida(`${m}-01`);
  const somar = (s, n) => deUtc(utc(s) + n * 864e5);
  /** Dias de `a` até `b`. */
  const dif = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);
  const mes = (s) => s.slice(0, 7);
  const fimDoMes = (m) => { const [a, n] = partes(m); return deUtc(Date.UTC(a, n, 0)); };
  /** Mesmo dia, `n` meses depois. 31 de janeiro mais um mês é o último dia de fevereiro. */
  function somarMeses(s, n) {
    const [a, m, d] = partes(s);
    const alvo = deUtc(Date.UTC(a, m - 1 + n, 1)).slice(0, 7);
    const fim = fimDoMes(alvo);
    return d > Number(fim.slice(8)) ? fim : `${alvo}-${p2(d)}`;
  }

  const curta = (s) => { const [a, m, d] = partes(s); return `${d} ${MESES[m - 1].slice(0, 3)} ${a}`; };
  const mesAno = (s) => { const [a, m] = partes(s); return `${MESES[m - 1].slice(0, 3)} ${a}`; };
  const nomeMes = (m) => { const [a, n] = partes(m); return `${MESES[n - 1]} de ${a}`; };
  function relativa(s, base) {
    const n = dif(base, s);
    if (n === 0) return 'hoje';
    if (Math.abs(n) === 1) return n > 0 ? 'amanhã' : 'ontem';
    return Math.abs(n) <= 45 ? (n > 0 ? `em ${n} dias` : `há ${-n} dias`) : curta(s);
  }

  /** Tempo de calendário entre duas datas: { anos, meses, dias }. Devolve null quando `de` falta ou ainda não chegou. */
  function tempo(de, ate) {
    if (!valida(de) || !valida(ate) || de > ate) return null;
    const [a1, m1] = partes(de); const [a2, m2] = partes(ate);
    let total = (a2 - a1) * 12 + m2 - m1;
    if (somarMeses(de, total) > ate) total -= 1;
    return { anos: Math.floor(total / 12), meses: total % 12, dias: dif(somarMeses(de, total), ate) };
  }
  /** "2 anos e 3 meses"; os dias só aparecem no primeiro mês. */
  function tempoPorExtenso(t) {
    if (!t) return '';
    if (!t.anos && !t.meses) return t.dias ? plural(t.dias, 'dia', 'dias') : 'primeiro dia';
    return lista([t.anos && plural(t.anos, 'ano', 'anos'), t.meses && plural(t.meses, 'mês', 'meses')].filter(Boolean));
  }
  CC.datas = { MESES, hoje, valida, mesValido, somar, somarMeses, dif, mes, fimDoMes, curta, mesAno, nomeMes, relativa, tempo, tempoPorExtenso };
})();
