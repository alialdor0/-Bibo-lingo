// طابور حفظ آمن: يجمع التغييرات في كتابة واحدة بعد مهلة قصيرة، ولا يسمح بكتابتين متداخلتين،
// ويعيد المحاولة عند الفشل، ويُبلغ بالحالة: idle | saving | saved | error.
export function createPersistQueue({ write, delay = 500, retries = 2, retryDelay = 400, onStatus }) {
  let timer = null; let pending = null; let hasPending = false; let running = null;
  let status = 'idle'; let lastSavedAt = null; let lastError = null;
  const emit = (s) => { status = s; if (onStatus) onStatus({ state: s, lastSavedAt, error: lastError }); };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  async function drain() {
    while (hasPending) {
      const value = pending; hasPending = false; pending = null;
      let ok = false; lastError = null;
      for (let a = 0; a <= retries && !ok; a++) {
        try { await write(value); ok = true; } catch (e) { lastError = e; if (a < retries) await sleep(retryDelay); }
      }
      if (ok) lastSavedAt = Date.now();
      else { emit('error'); /* آخر قيمة فشلت: نعيدها للطابور ليُحاول لاحقاً */ if (!hasPending) { pending = value; hasPending = true; } return false; }
    }
    emit('saved');
    return true;
  }
  // الكتابة الجارية تُكمل أولاً ثم تُحفظ أحدث قيمة، فلا تتداخل الكتابات.
  function run() {
    if (running) return running;
    running = drain().finally(() => { running = null; });
    return running;
  }
  return {
    schedule(value) {
      pending = value; hasPending = true;
      if (timer) clearTimeout(timer);
      emit('saving');
      timer = setTimeout(() => { timer = null; run(); }, delay);
    },
    // عند مغادرة التطبيق: حفظ فوري لأحدث قيمة.
    async flushNow() {
      if (timer) { clearTimeout(timer); timer = null; }
      if (running) await running;
      return hasPending ? run() : true;
    },
    getStatus: () => ({ state: status, lastSavedAt, error: lastError }),
  };
}
