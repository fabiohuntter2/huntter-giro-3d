const C = window.CONFIG, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], faltam = [];
const seguro = (u) => /^https:\/\/\S+$/.test(u || ''), zap = (t) => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t)}`;
function ligar(alvo, link, falta) {
  if (!seguro(link)) { faltam.push(falta); alvo.forEach((a) => { a.removeAttribute('href'); a.classList.add('apagado'); a.setAttribute('aria-disabled', 'true'); }); return; }
  alvo.forEach((a) => { a.href = link; a.target = '_blank'; a.rel = 'noopener'; });
}
const temZap = /^55\d{10,11}$/.test(C.whatsapp);
ligar($$('[data-zap]'), temZap ? zap('Olá! Quero saber mais sobre o Huntter Giro 3D.') : '', 'o WhatsApp');
ligar($$('[data-codigo]'), temZap ? zap('Olá! Comprei o Huntter Giro 3D. O código do meu computador é: ') : '', 'o WhatsApp');
ligar($$('[data-insta]'), C.instagram, 'o Instagram'); ligar($$('[data-baixar]'), C.baixar, 'o endereço para baixar o programa');
for (const [k, nome] of [['ano', '1 ano'], ['definitivo', 'definitivo']]) {
  const p = $(`#${k}`), preco = p.querySelector('.preco'); if (/\d/.test(C[k].preco)) preco.textContent = C[k].preco; else { preco.textContent = 'R$ --'; faltam.push(`o preço do acesso ${nome}`); }
  // só aceita endereço do próprio Mercado Pago: um link trocado por engano não vira botão de compra
  ligar([p.querySelector('.botao')], /^https:\/\/([\w-]+\.)*(mercadopago\.com(\.br)?|mpago\.(la|li))\//.test(C[k].link) ? C[k].link : '', `o link do Mercado Pago do acesso ${nome}`);
}
if (faltam.length) { const f = $('#faltam'); f.textContent = `Página ainda não pronta para publicar. Falta: ${[...new Set(faltam)].join(', ')}.`; f.hidden = false; }
if (C.depoimentos.length) {
  $('#depoimentos').hidden = false;
  $('#depoimentos .grade').append(...C.depoimentos.map((d) => { const f = document.createElement('figure'), t = document.createElement('blockquote'), n = document.createElement('figcaption'); f.className = 'cartao'; t.textContent = d.texto; n.textContent = d.nome; f.append(t, n); return f; }));
}
// cada vídeo só carrega e toca quando aparece na tela; se o aparelho não deixar tocar sozinho, aparece o botão de tocar e o primeiro toque na página libera todos
const amostras = $$('[data-amostra]'), pausar = $('#pausar'), naTela = new Set(); let parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
const espera = (v, sim) => v.parentElement.classList.toggle('espera', sim);
function acertar() {
  for (const v of amostras) { if (parado) { v.pause(); espera(v, true); } else if (naTela.has(v)) { if (v.paused) v.play().catch((e) => { if (e.name === 'NotAllowedError') espera(v, true); }); } else v.pause(); }
  pausar.textContent = parado ? 'Tocar vídeos' : 'Pausar vídeos';
}
const olho = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) naTela.add(e.target); else naTela.delete(e.target); acertar(); }, { rootMargin: '120px' });
for (const v of amostras) { v.muted = true; v.onplaying = () => espera(v, false); v.onclick = () => { if (v.paused) { parado = false; acertar(); } }; olho.observe(v); }
pausar.onclick = () => { parado = !parado; acertar(); };
for (const t of ['touchend', 'click']) document.addEventListener(t, () => { if (!parado && $('.espera')) acertar(); }, { passive: true });
$('#abrir-privacidade').onclick = () => $('#privacidade').showModal();
