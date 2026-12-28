// 화면은 이 파일 없이도 모두 움직인다. 여기서는 보내기 단추, 늦을 때의 안내, 숙제를 받은 사람 수만 거든다.
for (const b of document.querySelectorAll('[data-share]')) {
  b.hidden = false;
  const say = b.parentElement.querySelector('[data-said]');
  b.addEventListener('click', async () => {
    const { share: url, text } = b.dataset;
    try {
      if (navigator.share) { await navigator.share({ text, url }); return; }
      await navigator.clipboard.writeText(`${text}\n${url}`);
      say.textContent = '주소를 복사했습니다. 대화방에 붙여 넣으세요.';
    } catch (e) {
      if (e.name !== 'AbortError') { b.parentElement.querySelector('input').select(); say.textContent = '아래 주소를 길게 눌러 복사해 주세요.'; }
    }
  });
}
// 아이에게 건넬 첫마디만 보낸다. 주소는 붙이지 않는다.
for (const b of document.querySelectorAll('[data-say]')) {
  b.hidden = false; const told = b.closest('.doit').querySelector('[data-told]');
  b.addEventListener('click', async () => {
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text: b.dataset.say }); return; } catch (e) { if (e.name === 'AbortError') return; } }
      await navigator.clipboard.writeText(b.dataset.say); told.textContent = '이 말을 복사했습니다. 아이와의 대화방에 붙여 넣으세요.';
    } catch { told.textContent = '복사하지 못했습니다. 위의 말을 그대로 건네 보세요.'; }
  });
}
// 숙제는 세 개까지만 고를 수 있다
const boxes = [...document.querySelectorAll('.choose input')];
const limit = () => { const full = boxes.filter((b) => b.checked).length >= 3; for (const b of boxes) b.disabled = full && !b.checked; };
boxes.forEach((b) => b.addEventListener('change', limit)); if (boxes.length) limit();
if (document.querySelector('[data-seen]')) fetch('/seen', { method: 'POST', keepalive: true }).catch(() => {});
// 다음 화면이 늦으면 기다리는 중이라고, 끊기면 끊겼다고 알린다
const wait = document.querySelector('.wait'); let timers = [];
const tell = (t) => { wait.textContent = t; wait.hidden = !t; };
const stop = () => { timers.forEach(clearTimeout); timers = []; tell(''); };
const start = () => { stop(); timers = [setTimeout(() => tell('다음 쪽을 펴는 중입니다.'), 900), setTimeout(() => tell('오래 걸리고 있습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.'), 9000)]; };
document.addEventListener('submit', (e) => { if (!e.defaultPrevented) start(); });
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="/"]'); if (a && !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0) start(); });
addEventListener('pageshow', stop);
addEventListener('offline', () => { stop(); tell('인터넷이 끊겼습니다. 이 화면은 그대로 볼 수 있습니다.'); });
addEventListener('online', stop);
// 인형 떨어뜨리기: 단추를 누르거나 휴대폰을 흔들면 다른 자세가 떨어진다
const doll = document.querySelector('.doll');
if (doll) {
  const poses = [...doll.querySelectorAll('[data-pose]')]; const name = doll.querySelector('[data-name]'); const shake = doll.querySelector('[data-shake]'); let last = 0;
  const drop = () => {
    const rest = poses.filter((p) => p.hidden); const next = rest[Math.floor(Math.random() * rest.length)];
    for (const p of poses) { p.hidden = p !== next; p.classList.remove('drop'); }
    void next.offsetWidth; next.classList.add('drop'); name.textContent = next.dataset.pose; last = Date.now();
  };
  doll.querySelector('[data-drop]').addEventListener('click', (e) => { e.preventDefault(); drop(); });
  if ('DeviceMotionEvent' in window && matchMedia('(pointer: coarse)').matches) {
    shake.hidden = false; let on = false;
    const move = (e) => { const a = e.acceleration?.x != null ? e.acceleration : null; const g = e.accelerationIncludingGravity; const v = a ? Math.hypot(a.x, a.y, a.z) : g?.x != null ? Math.abs(Math.hypot(g.x, g.y, g.z) - 9.8) : 0; if (v > 13 && Date.now() - last > 900) drop(); };
    shake.addEventListener('click', async () => {
      if (on) { removeEventListener('devicemotion', move); on = false; shake.textContent = '흔들기 켜기'; return; }
      try { if (DeviceMotionEvent.requestPermission && await DeviceMotionEvent.requestPermission() !== 'granted') throw new Error('no'); addEventListener('devicemotion', move); on = true; shake.textContent = '흔들기 끄기'; } catch { shake.textContent = '흔들기를 쓸 수 없습니다. 단추로 하세요'; shake.disabled = true; }
    });
  }
}
// 유행 여러 장: 이전 장, 다음 장 단추와 지금 몇 장째인지
for (const turn of document.querySelectorAll('[data-turn]')) {
  const deck = turn.parentElement.querySelector('.deck'); const leaves = [...deck.children]; const [back, next] = turn.querySelectorAll('button'); const label = turn.querySelector('[data-at]'); 
  const left = (l) => l.offsetLeft - leaves[0].offsetLeft;
  const where = () => leaves.reduce((best, l, i) => (Math.abs(left(l) - deck.scrollLeft) < Math.abs(left(leaves[best]) - deck.scrollLeft) ? i : best), 0);
  const show = () => { const end = deck.scrollLeft + deck.clientWidth >= deck.scrollWidth - 8; const seen = Math.max(1, Math.round(deck.clientWidth / (leaves[1].offsetLeft - leaves[0].offsetLeft))); const last = end ? leaves.length : where() + seen; label.textContent = seen > 1 ? `${last - seen + 1}~${last}` : last; turn.hidden = seen >= leaves.length; back.disabled = deck.scrollLeft < 8; next.disabled = end; };
  const go = (n) => deck.scrollTo({ left: left(leaves[Math.max(0, Math.min(leaves.length - 1, where() + n))]), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  back.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1)); deck.addEventListener('scroll', show, { passive: true }); addEventListener('resize', show); show();
}
