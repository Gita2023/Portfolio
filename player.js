/* ORMITA video player — opens YouTube demos in a modal. Works with buttons rendered dynamically. */
(function(){
  // ---- styles (self-contained) ----
  var css = [
    '.vid{position:relative;display:block;width:100%;aspect-ratio:16/9;padding:0;border:1px solid var(--card-b,rgba(255,255,255,.09));border-radius:14px;overflow:hidden;cursor:pointer;background:#0a1a33;color:#fff;font:inherit;text-align:start;transition:transform .25s,border-color .25s,box-shadow .25s}',
    '.vid:hover,.vid:focus-visible{transform:translateY(-3px);border-color:#2de2cf88;box-shadow:0 12px 34px #2de2cf22;outline:none}',
    '.vid img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.85;transition:opacity .25s,transform .4s}',
    '.vid:hover img{opacity:1;transform:scale(1.03)}',
    '.vid .chrome{position:absolute;top:0;left:0;right:0;z-index:2;display:flex;align-items:center;gap:6px;padding:8px 12px;background:rgba(5,13,28,.78);backdrop-filter:blur(6px)}',
    '.vid .chrome i{width:8px;height:8px;border-radius:50%;background:#ffffff40}',
    '.vid .chrome em{font-style:normal;font-size:.72rem;color:#9db0c7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-inline-start:6px}',
    '.vid .play{position:absolute;z-index:2;left:50%;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;background:linear-gradient(110deg,#2de2cf,#6fe9ff 45%,#7c8cff);box-shadow:0 8px 28px #2de2cf55;transition:transform .25s}',
    '.vid .play:after{content:"";position:absolute;left:50%;top:50%;margin:-11px 0 0 -7px;border-style:solid;border-width:11px 0 11px 19px;border-color:transparent transparent transparent #04101f}',
    '.vid:hover .play{transform:scale(1.1)}',
    '.vid .cap,.vid .fs{position:absolute;z-index:2;bottom:10px;padding:5px 10px;border-radius:999px;font-size:.74rem;background:rgba(5,13,28,.8);color:#e8f0fa}',
    '.vid .cap{inset-inline-start:10px}.vid .fs{inset-inline-end:10px;color:#6fe9ff}',
    '.vmodal{position:fixed;inset:0;z-index:1000;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(2,7,16,.88);backdrop-filter:blur(8px)}',
    '.vmodal.open{display:flex}',
    '.vbox{width:min(1100px,100%);display:flex;flex-direction:column;gap:10px}',
    '.vbar{display:flex;align-items:center;justify-content:space-between;gap:10px;color:#e8f0fa;font-size:.95rem}',
    '.vbar b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.vbar div{display:flex;gap:8px;flex-shrink:0}',
    '.vbar button{border:1px solid #ffffff2a;background:#ffffff12;color:#e8f0fa;border-radius:999px;padding:6px 14px;cursor:pointer;font:inherit;font-size:.85rem}',
    '.vbar button:hover{border-color:#2de2cf;color:#2de2cf}',
    '.vframe{position:relative;width:100%;aspect-ratio:16/9;border-radius:14px;overflow:hidden;background:#000;box-shadow:0 20px 60px #000a}',
    '.vframe iframe{position:absolute;inset:0;width:100%;height:100%;border:0}'
  ].join('');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ---- modal ----
  var modal = document.createElement('div');
  modal.className = 'vmodal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'vtitle');
  modal.innerHTML = '<div class="vbox"><div class="vbar"><b id="vtitle"></b><div>' +
    '<button type="button" id="vfs"></button><button type="button" id="vclose"></button></div></div>' +
    '<div class="vframe" id="vframe"></div></div>';
  document.body.appendChild(modal);
  var frame = modal.querySelector('#vframe'), titleEl = modal.querySelector('#vtitle'),
      btnFs = modal.querySelector('#vfs'), btnClose = modal.querySelector('#vclose'), lastBtn = null;
  var isAr = function(){ return document.documentElement.lang === 'ar'; };

  function open(btn){
    var src = btn.dataset.src; if(!src) return;
    lastBtn = btn;
    var url = src + (src.indexOf('?') > -1 ? '&' : '?') + 'autoplay=1&rel=0&playsinline=1';
    var f = document.createElement('iframe');
    f.src = url; f.title = btn.dataset.title || 'Video';
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen';
    f.setAttribute('allowfullscreen', '');
    f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    frame.innerHTML = ''; frame.appendChild(f);
    titleEl.textContent = btn.dataset.title || '';
    btnFs.textContent = isAr() ? '⛶ ملء الشاشة' : '⛶ Full screen';
    btnClose.textContent = isAr() ? '✕ إغلاق' : '✕ Close';
    modal.classList.add('open');
    document.documentElement.style.overflow = 'hidden';
    btnClose.focus();
    (window.dataLayer=window.dataLayer||[]).push({event:'video_play',video_title:btn.dataset.title||'',video_url:src});
  }
  function close(){
    modal.classList.remove('open');
    frame.innerHTML = '';                       // stops playback
    document.documentElement.style.overflow = '';
    if(document.fullscreenElement && document.exitFullscreen) document.exitFullscreen();
    if(lastBtn) lastBtn.focus();
  }
  function fullscreen(){
    var f = frame.firstChild, el = f || frame;
    var req = el.requestFullscreen || el.webkitRequestFullscreen;
    if(req) req.call(el);
  }

  // Event delegation: works for buttons created after page load (language switch / filters re-render).
  document.addEventListener('click', function(e){
    var fs = e.target.closest && e.target.closest('.vid .fs');
    var btn = e.target.closest && e.target.closest('.vid');
    if(btn){ e.preventDefault(); open(btn); if(fs) setTimeout(fullscreen, 50); return; }
    if(e.target === modal) close();
  });
  btnClose.addEventListener('click', close);
  btnFs.addEventListener('click', fullscreen);
  document.addEventListener('keydown', function(e){
    if(!modal.classList.contains('open')) return;
    if(e.key === 'Escape'){ close(); return; }
    if(e.key === 'Tab'){                          // keep keyboard focus inside the dialog
      var items = [btnFs, btnClose], i = items.indexOf(document.activeElement);
      e.preventDefault();
      items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
    }
  });
})();
