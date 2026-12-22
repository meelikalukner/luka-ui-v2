<dialog id="music" class="deck">
  <h2>music</h2>
  <div class="now"><strong></strong><canvas width="96" height="24" aria-hidden="true"></canvas></div>
  <div class="timeline"><time>0:00</time><input id="seek" type="range" aria-label="Track position" min="0" max="100" step=".1" value="0"><time id="duration">–:––</time></div>
  <div class="transport">
    <span id="position"></span>
    <div>
      <button id="prevTrack" aria-label="Previous track"><svg viewBox="0 0 24 24"><path d="M4 4h2v16H4zm16 0L7 12l13 8z"/></svg></button>
      <button id="playTrack" aria-label="Play"><svg viewBox="0 0 24 24"><path d="M6 3v18l15-9z"/></svg></button>
      <button id="nextTrack" aria-label="Next track"><svg viewBox="0 0 24 24"><path d="M18 4h2v16h-2zM4 4l13 8-13 8z"/></svg></button>
    </div>
    <label>vol<input id="volume" type="range" min="0" max="1" step=".01" value="1"></label>
  </div>
  <div class="tracks" role="group" aria-label="Track list"></div>
  <footer><button id="playlist" aria-expanded="false">spotify playlist</button><a href="https://open.spotify.com/artist/7jRJLsWRGqfccMCTygsAnk" target="_blank" rel="noopener">spotify ↗</a></footer>
</dialog>
<dialog id="videos" class="deck">
  <h2>videos</h2>
  <video controls playsinline preload="none"></video>
  <div class="channels">
    <button id="down" aria-label="Previous video">←</button>
    <output aria-live="polite"></output>
    <button id="up" aria-label="Next video">→</button>
  </div>
  <footer><span id="channel"></span><a target="_blank" rel="noopener" href="https://www.youtube.com/@lukastarkiller">more on youtube ↗</a></footer>
</dialog>
<dialog id="guestbook" class="deck"><h2>guestbook</h2>
  <p id="storage" role="status">Prototype • entries stay in this browser.</p>
  <form><input name="name" required maxlength="50" placeholder="your name" aria-label="Name"><textarea name="message" required maxlength="500" placeholder="leave a message…" aria-label="Message"></textarea><button>sign guestbook ✎</button></form>
  <div id="notes" aria-live="polite"></div>
  <div id="pages" hidden><button type="button" id="newer">← newer</button><button type="button" id="older">older →</button></div>
</dialog>
<dialog id="links" class="deck"><h2>links</h2>
  <a target="_blank" rel="noopener" href="https://linktr.ee/lukastarkiller">Linktree</a>
  <a target="_blank" rel="noopener" href="https://instagram.com/lukastarkiller">Instagram</a>
  <a target="_blank" rel="noopener" href="https://www.tiktok.com/@lukastarkiller">TikTok</a>
  <a target="_blank" rel="noopener" href="https://soundcloud.com/luka-starkiller">SoundCloud</a>
  <a target="_blank" rel="noopener" href="https://www.youtube.com/@lukastarkiller">YouTube</a>
  <a target="_blank" rel="noopener" href="https://open.spotify.com/artist/7jRJLsWRGqfccMCTygsAnk">Spotify</a>
  <a target="_blank" rel="noopener" href="https://music.apple.com/us/artist/luka/1502490534">Apple Music</a>
  <a href="mailto:starkillermanagement@gmail.com">Management</a>

  <p>Original site &amp; API by <img src="/credit.webp" alt="Megahurtz Computing"></p>
</dialog>
<dialog id="merch" class="deck"><p><span aria-hidden="true">★</span> coming soon <span aria-hidden="true">★</span></p></dialog>
<dialog id="presets" class="deck">
  <h2>presets</h2>
  <p>my free vocal presets work with the latest version of FL Studio. open vocals to download them.</p>
  <details>
    <summary>vocals</summary>
    <ul id="vocal-files"></ul>
  </details>
  <p>if you like my presets, you can support my music with a donation below <span>♡</span></p>
  <div id="stripe-donation">
    <stripe-buy-button buy-button-id="buy_btn_1Rx8t12EogP5gMsZF1SqAngN" publishable-key="pk_live_51Rx8ME2EogP5gMsZGZ173bLva7PfsYv416Wx32QBLwgDG5XapdydF2TjxFCbAfWexu7Q5WBMUhURjkMS9QKfdlKQ00SKhTt3Zp"></stripe-buy-button>
    <p id="stripe-status" role="status">loading Stripe…</p>
  </div>
</dialog>
