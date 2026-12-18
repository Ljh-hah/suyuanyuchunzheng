const crypto = require('crypto');
const bendiShuju = require('./bendiShuju');

/** 生成 RSA 密钥对（PEM） */
function shengchengMiyao() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
  });
  return { gongyao: publicKey, siyao: privateKey };
}

/**
 * 交易签名串：字段顺序必须与节点验签逻辑完全一致
 * （contracts/qianmingJiaoyan.js）
 */
function qianmingZifuchuan(jiaoyi) {
  return JSON.stringify({
    type: jiaoyi.type,
    payload: jiaoyi.payload,
    timestamp: jiaoyi.timestamp,
    publicKey: jiaoyi.publicKey
  });
}

/** 对交易签名 */
function qianming(jiaoyi, siyao) {
  return crypto.sign('RSA-SHA256', Buffer.from(qianmingZifuchuan(jiaoyi)), siyao).toString('base64');
}

/** 验证交易签名（与节点使用同一套签名串） */
function jiaoyanJiaoyi(jiaoyi) {
  if (!jiaoyi || !jiaoyi.publicKey || !jiaoyi.signature) return false;
  try {
    return crypto.verify(
      'RSA-SHA256',
      Buffer.from(qianmingZifuchuan(jiaoyi)),
      crypto.createPublicKey(jiaoyi.publicKey),
      Buffer.from(jiaoyi.signature, 'base64')
    );
  } catch (err) {
    return false;
  }
}

/** 公钥指纹，便于界面展示 */
function gongyaoZhiwen(gongyao) {
  return crypto.createHash('sha256').update(gongyao).digest('hex').slice(0, 16).toUpperCase();
}

/** 获取角色密钥，不存在则自动生成并保存 */
function huoquHuoChuangjianMiyao(juese) {
  const yiCun = bendiShuju.huoquMiyao(juese);
  if (yiCun) return yiCun;
  const xin = shengchengMiyao();
  bendiShuju.baocunMiyao(juese, xin);
  return xin;
}

/** 生成一条已签名交易 */
function gouzaoJiaoyi({ type, payload, juese }) {
  const miyao = huoquHuoChuangjianMiyao(juese);
  const jiaoyi = {
    type,
    payload,
    timestamp: Date.now(),
    publicKey: miyao.gongyao
  };
  jiaoyi.signature = qianming(jiaoyi, miyao.siyao);
  return jiaoyi;
}

module.exports = {
  shengchengMiyao,
  qianmingZifuchuan,
  qianming,
  jiaoyanJiaoyi,
  gongyaoZhiwen,
  huoquHuoChuangjianMiyao,
  gouzaoJiaoyi
};
