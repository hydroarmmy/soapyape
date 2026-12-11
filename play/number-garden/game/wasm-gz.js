/* Number Garden (SoapyApe): Cloudflare Pages รับไฟล์ไม่เกิน 25 MB จึงเก็บ index.wasm (38 MB) แบบ gzip เป็น index.wasm.gz
   สคริปต์นี้ดักการโหลด index.wasm แล้วโหลด .gz มาแตกในเบราว์เซอร์แทน (DecompressionStream) */
(function () {
  var GZ_SIZE = 9256048;
  var realFetch = window.fetch.bind(window);
  function setBar(v) {
    var bar = document.getElementById('status-progress');
    if (bar) { bar.style.display = 'block'; bar.max = 1; bar.value = v; }
  }
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (!/index\.wasm(\?|$)/.test(url)) return realFetch(input, init);
    return realFetch(url.replace(/index\.wasm/, 'index.wasm.gz'), init).then(function (res) {
      if (!res.ok) throw new Error('โหลดเกมไม่สำเร็จ (' + res.status + ')');
      var reader = res.body.getReader(), chunks = [], got = 0;
      function pump() {
        return reader.read().then(function (r) {
          if (r.done) return;
          chunks.push(r.value); got += r.value.length; setBar(Math.min(got / GZ_SIZE, 1) * 0.9);
          return pump();
        });
      }
      return pump().then(function () {
        var blob = new Blob(chunks);
        return blob.slice(0, 2).arrayBuffer().then(function (head) {
          var h = new Uint8Array(head);
          var isGz = h[0] === 0x1f && h[1] === 0x8b; // ถ้าเซิร์ฟเวอร์แตกให้แล้ว ใช้ได้เลย
          var body = isGz ? blob.stream().pipeThrough(new DecompressionStream('gzip')) : blob.stream();
          return new Response(body, { status: 200, headers: { 'Content-Type': 'application/wasm' } });
        });
      });
    });
  };
})();
