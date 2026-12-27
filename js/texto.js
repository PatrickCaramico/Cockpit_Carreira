/* Cockpit de Carreira: frases e comparação de texto em português. */
(function () {
  'use strict';
  const CC = (globalThis.CC = globalThis.CC || {});
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  const lista = (itens) => (itens.length < 2 ? itens.join('') : `${itens.slice(0, -1).join(', ')} e ${itens[itens.length - 1]}`);
  /** Sem acento, sem maiúscula e sem espaço sobrando: serve para buscar e para reconhecer nomes iguais. */
  const normal = (t) => String(t == null ? '' : t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const maiuscula = (t) => t.replace(/^./, (c) => c.toUpperCase());
  /** Ordem alfabética do português. */
  const ordem = (a, b) => a.localeCompare(b, 'pt-BR');
  CC.texto = { plural, lista, normal, maiuscula, ordem };
})();
