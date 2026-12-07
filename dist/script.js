(()=>{const checkout='https://pay.pontodigitalhub.online/checkout/v5/cAJDRHq4kbm9za0ymH2lTL';const incoming=new URLSearchParams(location.search);document.querySelectorAll('a.cta').forEach(a=>{if(a.getAttribute('href')?.startsWith('#'))return;const target=new URL(a.href);if(target.origin!==new URL(checkout).origin||target.pathname!==new URL(checkout).pathname)return;incoming.forEach((value,key)=>{if(/^utm_/i.test(key)||['fbclid','gclid','xcod','src','sck'].includes(key))target.searchParams.set(key,value)});a.href=target.href;});})();
// Configure um prazo real, com fuso horário, para ativar o cronômetro.
// Exemplo de formato: AAAA-MM-DDTHH:mm:ss-03:00. Não reinicia por visitante.
const OFFER_DEADLINE = null;
(()=>{const section=document.getElementById('prazo-oferta');if(!OFFER_DEADLINE||!section)return;const deadline=new Date(OFFER_DEADLINE);if(!Number.isFinite(deadline.getTime()))return;let interval;const tick=()=>{const remaining=deadline.getTime()-Date.now();if(remaining<=0){section.hidden=true;if(interval)clearInterval(interval);return;}section.hidden=false;const seconds=Math.floor(remaining/1000);const units={days:Math.floor(seconds/86400),hours:Math.floor(seconds/3600)%24,minutes:Math.floor(seconds/60)%60,seconds:seconds%60};Object.entries(units).forEach(([key,value])=>{section.querySelector('[data-unit="'+key+'"]').textContent=String(value).padStart(2,'0')});};section.querySelector('.deadline-label').textContent='Condição válida até '+deadline.toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'short'})+' (horário de Brasília).';tick();interval=setInterval(tick,1000);})();

/* Public notifications: only verified, anonymized sales may populate this feed.
   Without verified sales, display factual product information, never simulated purchases. */
(()=> {
  const toast = document.getElementById('activity-toast');
  if (!toast) return;
  const title = document.getElementById('activity-title');
  const message = document.getElementById('activity-message');
  const label = document.getElementById('activity-label');
  const benefits = [
    {title:'Feito para donos de Opala',message:'Manuais e referências em um só lugar.',label:'Conheça o acervo'},
    {title:'Para mecânicos e restauradores',message:'Catálogo GM e manuais de oficina para consulta.',label:'Conheça o acervo'},
    {title:'Acesso imediato e vitalício',message:'Consulte o conteúdo no celular ou computador.',label:'Área de membros exclusiva'}
  ];
  let stopped = false, timer, hideTimer, cursor = 0;
  let notices = benefits;
  const hide = () => { toast.hidden = true; };
  toast.querySelector('.activity-dismiss').addEventListener('click', () => {
    stopped = true; clearTimeout(timer); clearTimeout(hideTimer); hide();
  });
  const show = () => {
    if (stopped) return;
    if (document.hidden || document.getElementById('oferta')?.getBoundingClientRect().top < innerHeight && document.getElementById('oferta')?.getBoundingClientRect().bottom > 0) {
      timer = setTimeout(show, 15000); return;
    }
    const notice = notices[cursor++ % notices.length];
    title.textContent = notice.title; message.textContent = notice.message; label.textContent = notice.label;
    toast.hidden = false;
    hideTimer = setTimeout(hide, 6000);
    if (cursor < notices.length) timer = setTimeout(show, 24000);
  };
  fetch('/purchase-notifications.json', {cache:'no-store'})
    .then(response => response.ok ? response.json() : [])
    .then(data => {
      if (!Array.isArray(data)) return;
      const valid = data.filter(item => item && item.confirmed === true && typeof item.purchasedAt === 'string' && Number.isFinite(Date.parse(item.purchasedAt)) && Date.parse(item.purchasedAt) <= Date.now());
      if (valid.length) {
        notices = valid.slice(0,6).map(item => {
          const role = typeof item.role === 'string' ? item.role.trim().slice(0,45) : '';
          const city = typeof item.city === 'string' ? item.city.trim().slice(0,50) : '';
          const date = new Date(item.purchasedAt).toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'});
          return {title:[role || 'Cliente',city].filter(Boolean).join(' • '),message:'Adquiriu O Código do Opala Raiz.',label:'Compra confirmada em ' + date};
        });
      }
    }).catch(()=>{});
  timer = setTimeout(show, 12000);
})();
