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
