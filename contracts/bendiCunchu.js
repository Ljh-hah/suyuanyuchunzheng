const fs = require('fs');
const path = require('path');

const shujuMulu = path.join(__dirname, 'data');

function querenMulu() {
  if (!fs.existsSync(shujuMulu)) fs.mkdirSync(shujuMulu, { recursive: true });
}

function lianWenjian(port) {
  return path.join(shujuMulu, `chain-${port || 'default'}.json`);
}

/** 保存链数据 */
function baocunLian(port, chain) {
  querenMulu();
  fs.writeFileSync(lianWenjian(port), JSON.stringify(chain, null, 2), 'utf8');
}

/** 读取链数据，不存在则返回 null */
function duquLian(port) {
  const wenjian = lianWenjian(port);
  if (!fs.existsSync(wenjian)) return null;
  try {
    return JSON.parse(fs.readFileSync(wenjian, 'utf8'));
  } catch (err) {
    return null;
  }
}

/** 保存节点配置（端口、邻居节点等） */
function baocunPeizhi(port, peizhi) {
  querenMulu();
  fs.writeFileSync(path.join(shujuMulu, `peizhi-${port}.json`), JSON.stringify(peizhi, null, 2), 'utf8');
}

/** 读取节点配置 */
function duquPeizhi(port) {
  const wenjian = path.join(shujuMulu, `peizhi-${port}.json`);
  if (!fs.existsSync(wenjian)) return null;
  try {
    return JSON.parse(fs.readFileSync(wenjian, 'utf8'));
  } catch (err) {
    return null;
  }
}

module.exports = {
  shujuMulu,
  baocunLian,
  duquLian,
  baocunPeizhi,
  duquPeizhi
};
