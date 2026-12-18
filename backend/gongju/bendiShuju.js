const fs = require('fs');
const path = require('path');

const shujuMulu = path.join(__dirname, '..', 'data');
const shujuWenjian = path.join(shujuMulu, 'bendiShuju.json');

let huancun = null;

const morenJiegou = {
  miyao: {},
  shangpin: [],
  jilu: [],
  danzheng: []
};

function querenMulu() {
  if (!fs.existsSync(shujuMulu)) fs.mkdirSync(shujuMulu, { recursive: true });
}

/** 读取全部本地数据（带内存缓存） */
function duqu() {
  if (huancun) return huancun;
  querenMulu();
  if (!fs.existsSync(shujuWenjian)) {
    huancun = JSON.parse(JSON.stringify(morenJiegou));
    baocun();
    return huancun;
  }
  try {
    huancun = { ...JSON.parse(JSON.stringify(morenJiegou)), ...JSON.parse(fs.readFileSync(shujuWenjian, 'utf8')) };
  } catch (err) {
    huancun = JSON.parse(JSON.stringify(morenJiegou));
  }
  return huancun;
}

/** 写回本地文件 */
function baocun() {
  querenMulu();
  fs.writeFileSync(shujuWenjian, JSON.stringify(huancun, null, 2), 'utf8');
  return huancun;
}

/** 生成唯一编号 */
function shengchengId(qianzhui) {
  return `${qianzhui}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`.toUpperCase();
}

/** 生成批次号，如 SY20261207A3F1 */
function shengchengPici() {
  const riqi = new Date();
  const nian = riqi.getFullYear();
  const yue = String(riqi.getMonth() + 1).padStart(2, '0');
  const tian = String(riqi.getDate()).padStart(2, '0');
  return `SY${nian}${yue}${tian}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

// ---------------- 商品 ----------------
function liechuShangpin(guanjianci = '') {
  const { shangpin } = duqu();
  const ci = String(guanjianci).trim();
  if (!ci) return shangpin;
  return shangpin.filter((xiang) =>
    [xiang.mingcheng, xiang.pici, xiang.pinpai, xiang.chandi, xiang.shengchanzhe].some(
      (zhi) => zhi && String(zhi).includes(ci)
    )
  );
}

function huoquShangpin(idOrPici) {
  return duqu().shangpin.find((xiang) => xiang.id === idOrPici || xiang.pici === idOrPici) || null;
}

function tianjiaShangpin(shangpin) {
  duqu().shangpin.unshift(shangpin);
  baocun();
  return shangpin;
}

// ---------------- 环节记录 ----------------
function liechuJilu(pici) {
  return duqu().jilu.filter((xiang) => xiang.pici === pici);
}

function tianjiaJilu(jilu) {
  duqu().jilu.push(jilu);
  baocun();
  return jilu;
}

// ---------------- 单证 ----------------
function liechuDanzheng(pici) {
  if (!pici) return duqu().danzheng;
  return duqu().danzheng.filter((xiang) => xiang.pici === pici);
}

function huoquDanzheng(id) {
  return duqu().danzheng.find((xiang) => xiang.id === id) || null;
}

function tianjiaDanzheng(danzheng) {
  duqu().danzheng.unshift(danzheng);
  baocun();
  return danzheng;
}

// ---------------- 密钥 ----------------
function huoquMiyao(juese) {
  return duqu().miyao[juese] || null;
}

function baocunMiyao(juese, miyao) {
  duqu().miyao[juese] = miyao;
  baocun();
  return miyao;
}

module.exports = {
  duqu,
  baocun,
  shengchengId,
  shengchengPici,
  liechuShangpin,
  huoquShangpin,
  tianjiaShangpin,
  liechuJilu,
  tianjiaJilu,
  liechuDanzheng,
  huoquDanzheng,
  tianjiaDanzheng,
  huoquMiyao,
  baocunMiyao
};
