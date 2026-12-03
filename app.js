const TRIGRAMS = [
  { name: "乾", nature: "天", lines: [1,1,1] },
  { name: "兑", nature: "泽", lines: [1,1,0] },
  { name: "离", nature: "火", lines: [1,0,1] },
  { name: "震", nature: "雷", lines: [1,0,0] },
  { name: "巽", nature: "风", lines: [0,1,1] },
  { name: "坎", nature: "水", lines: [0,1,0] },
  { name: "艮", nature: "山", lines: [0,0,1] },
  { name: "坤", nature: "地", lines: [0,0,0] },
];

const HEXAGRAMS = [];

const upperPicker = document.getElementById("upperPicker");
const lowerPicker = document.getElementById("lowerPicker");
const result = document.getElementById("result");

let upperIdx = 0, lowerIdx = 0;

function renderPicker(picker, onChange) {
  TRIGRAMS.forEach((g, i) => {
    const card = document.createElement("div");
    card.className = "gua-card";
    card.innerHTML = `
      <div class="yao-row">
        ${g.lines.map(y => `<div class="yao ${y ? "" : "broken"}"></div>`).reverse().join("")}
      </div>
      <div class="name">${g.name}</div>
      <div class="nature">${g.nature}</div>`;
    card.addEventListener("click", () => {
      onChange(i);
      syncActive(picker, i);
      updateResult();
    });
    picker.appendChild(card);
  });
}

function syncActive(picker, idx) {
  [...picker.children].forEach((c, i) => c.classList.toggle("active", i === idx));
}

function findHex(u, l) {
  return HEXAGRAMS.find(h => h[2] === u && h[3] === l);
}

function buildLines(u, l) {
  return [...TRIGRAMS[l].lines, ...TRIGRAMS[u].lines]; // 初爻至上爻
}

function updateResult() {
  const hex = findHex(upperIdx, lowerIdx);
  if (!hex) {
    result.innerHTML = `<div class="text-block"><p>该组合暂无经文数据。</p></div>`;
    return;
  }
  const [num, name, u, l, guaCi, yaoCi] = hex;
  const lines = buildLines(u, l);
  const hexHtml = lines.map(y => `<div class="hex-line ${y ? "" : "broken"}"></div>`).join("");
  const yaoHtml = yaoCi.map(y => `<div class="yao-item">${y}</div>`).join("");
  result.innerHTML = `
    <div class="result-title">
      <span class="gua-name">${name}</span>
      <span class="gua-num">第 ${num} 卦 · 上${TRIGRAMS[upperIdx].name} 下${TRIGRAMS[lowerIdx].name}</span>
    </div>
    <div class="hex-lines">${hexHtml}</div>
    <div class="text-block">
      <h3>卦辞</h3>
      <p>${guaCi}</p>
    </div>
    <div class="text-block">
      <h3>爻辞</h3>
      <div class="yao-list">${yaoHtml}</div>
    </div>`;
}

renderPicker(upperPicker, i => upperIdx = i);
renderPicker(lowerPicker, i => lowerIdx = i);
updateResult();

[upperPicker, lowerPicker].forEach(p => {
  p.addEventListener("scroll", () => {
    const cards = [...p.children];
    const center = p.scrollLeft + p.clientWidth / 2;
    let nearest = 0, dist = Infinity;
    cards.forEach((c, i) => {
      const cCenter = c.offsetLeft + c.offsetWidth / 2;
      const d = Math.abs(cCenter - center);
      if (d < dist) { dist = d; nearest = i; }
    });
    syncActive(p, nearest);
    if (p === upperPicker) upperIdx = nearest; else lowerIdx = nearest;
    updateResult();
  });
});

document.getElementById("randomBtn").addEventListener("click", () => {
  upperIdx = Math.floor(Math.random() * 8);
  lowerIdx = Math.floor(Math.random() * 8);
  syncActive(upperPicker, upperIdx);
  syncActive(lowerPicker, lowerIdx);
  // 滚动到选中卡片
  const uCard = upperPicker.children[upperIdx];
  const lCard = lowerPicker.children[lowerIdx];
  if (uCard) upperPicker.scrollLeft = uCard.offsetLeft - upperPicker.clientWidth / 2 + uCard.offsetWidth / 2;
  if (lCard) lowerPicker.scrollLeft = lCard.offsetLeft - lowerPicker.clientWidth / 2 + lCard.offsetWidth / 2;
  updateResult();
});

document.getElementById("resetBtn").addEventListener("click", () => {
  upperIdx = 0; lowerIdx = 0;
  syncActive(upperPicker, 0);
  syncActive(lowerPicker, 0);
  upperPicker.scrollLeft = 0; lowerPicker.scrollLeft = 0;
  updateResult();
});
