<button id="portrait" title="Next theme" aria-label="Next theme">
  <span class="print" data-id="2"><img alt="Luka wearing sunglasses" src="data:image/webp;base64,PHOTO_2"></span>
  <span class="print" data-id="11"><img alt="Luka tilting their head in sunglasses" src="data:image/webp;base64,PHOTO_11"></span>
  <span class="print" data-id="12"><img alt="Luka’s hand resting on a buttoned denim jacket" src="data:image/webp;base64,PHOTO_12"></span>
  <span class="print" data-id="3"><img alt="Luka looking to the side" src="data:image/webp;base64,PHOTO_3"></span>
</button>
<h1 aria-label="Luka"></h1>
<div id="collage" role="group" aria-label="Stickers"></div>
<button id="merch-tag" data-panel="merch" aria-label="Merch">
  <img alt="" draggable="false"><span>merch</span>
</button>
<header aria-label="Music player">
  <audio preload="metadata"></audio>
  <div class="player">
    <button id="previous" aria-label="Previous track">⏮</button>
    <button id="toggle" aria-label="Play">▶</button>
    <button id="filename" title="Play or pause"></button>
    <button id="stop" aria-label="Stop">■</button>
    <button id="next" aria-label="Next track">⏭</button>
  </div>
  <output id="message" aria-live="polite"></output>
</header>
<nav aria-label="Main">
  <button data-panel="music"><span>music</span></button>
  <button data-panel="videos"><span>videos</span></button>
  <button data-panel="guestbook"><span>guestbook</span></button>
  <button data-panel="links"><span>links</span></button>
  <button data-panel="presets"><span>presets</span></button>
  <a id="old" target="_blank" rel="noopener" href="https://haveyouseenluka.com"><span>old site</span></a>
  <div class="picker" role="group" aria-label="Change theme">
    <button id="back" title="Previous theme" aria-label="Previous theme"><svg viewBox="0 0 40 24" aria-hidden="true"><path d="M37 12 H3 M14 2 L3 12 14 22"/></svg></button>
    <button id="forward" title="Next theme" aria-label="Next theme"><svg viewBox="0 0 40 24" aria-hidden="true"><path d="M3 12 H37 M26 2 L37 12 26 22"/></svg></button>
  </div>
</nav>
<aside id="transmission" aria-label="Incoming transmission" hidden>
  <div class="stamp"><time></time> ✦ incoming</div>
  <span aria-hidden="true" class="typed"></span>
  <button type="button" aria-label="Dismiss transmission">×</button>
</aside>
<span class="announcement" role="status" aria-atomic="true"></span>
