const { qidongJiedian } = require('./jiedianFuwu');

function quCanShu(mingcheng, moren) {
  const weizhi = process.argv.indexOf(`--${mingcheng}`);
  return weizhi > -1 && process.argv[weizhi + 1] ? process.argv[weizhi + 1] : moren;
}

const port = Number(quCanShu('port', 5001));
const difficulty = Number(quCanShu('difficulty', 2));
const peers = String(quCanShu('peers', ''))
  .split(',')
  .map((url) => url.trim())
  .filter(Boolean);

console.log('========================================');
console.log('  农产品溯源链 - 区块链节点');
console.log('========================================');
console.log(`  端口      : ${port}`);
console.log(`  难度      : ${difficulty}`);
console.log(`  邻居节点  : ${peers.length ? peers.join(', ') : '无'}`);
console.log('========================================');

qidongJiedian({ port, difficulty, peers });
