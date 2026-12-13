// design-picker.html に、作るアプリの見本を渡すファイルの例（架空のアプリ「旅のしおり」）。
// design-sample.js という名前で design-picker.html と同じフォルダに置くと、右のサンプル画面がこの見本になる。
// 書き方は references/design-foundations.md の「アプリの見本を用意する」を参照。
window.designPickerSample = {
  app: "旅のしおり",
  html: `
<section data-screen="一覧">
  <div class="pv-bar"><span class="pv-dot"></span><b>旅のしおり</b></div>
  <div class="pv-body">
    <div class="pv-split">
      <div>
        <h1 class="pv-h1">旅の一覧</h1>
        <p class="pv-muted">予定している旅が 3 件あります</p>
      </div>
      <button class="pv-b1">旅を作る</button>
    </div>
    <nav class="pv-tabs"><a href="#" aria-current="page">予定</a><a href="#">下書き</a><a href="#">終わった旅</a></nav>
    <label class="pv-lab">旅を検索<input class="pv-in" placeholder="行き先やメモで検索"></label>
    <table class="pv-table">
      <tr><th>行き先</th><th>日程</th><th>人数</th></tr>
      <tr><td>海辺の町</td><td class="pv-num">3月14日〜16日</td><td class="pv-num">4 人</td></tr>
      <tr><td>山あいの温泉</td><td class="pv-num">4月27日〜28日</td><td class="pv-num">2 人</td></tr>
      <tr><td>港の市場めぐり</td><td class="pv-num">5月3日</td><td class="pv-num">6 人</td></tr>
    </table>
    <a class="pv-link" href="#">終わった旅を見る</a>
  </div>
</section>
<section data-screen="詳細">
  <div class="pv-bar"><span class="pv-dot"></span><b>旅のしおり</b></div>
  <div class="pv-body">
    <div class="pv-stack">
      <span class="pv-badge">出発まで 12 日</span>
      <h1 class="pv-h1">海辺の町</h1>
      <p class="pv-p">朝の電車で出発し、2 日目は灯台まで歩きます。雨の日は水族館に切り替えます。</p>
    </div>
    <div class="pv-card">
      <h2 class="pv-h3">旅の情報</h2>
      <dl class="pv-dl">
        <dt>日程</dt><dd class="pv-num">3月14日〜16日（2 泊）</dd>
        <dt>集合</dt><dd>駅の中央改札 8:30</dd>
        <dt>予算</dt><dd class="pv-num">1 人 ¥32,000</dd>
      </dl>
      <div class="pv-row"><span class="pv-tag">海</span><span class="pv-tag">温泉</span><span class="pv-tag">雨の日の予定あり</span></div>
    </div>
    <div class="pv-stack">
      <h2 class="pv-h3">持ち物</h2>
      <label class="pv-check"><input type="checkbox" checked>雨具</label>
      <label class="pv-check"><input type="checkbox">歩きやすい靴</label>
    </div>
    <label class="pv-lab">メモ<textarea class="pv-in">灯台は 16 時に閉まる。</textarea></label>
    <div class="pv-row"><button class="pv-b1">保存する</button><button class="pv-b2">しおりを共有</button><button class="pv-b3">旅を削除</button></div>
  </div>
</section>
`,
};
