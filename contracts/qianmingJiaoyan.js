const crypto = require('crypto');

/**
 * 交易签名串：固定字段顺序，保证后端签名与节点验签一致
 */
function qianmingZifuchuan(jiaoyi) {
  return JSON.stringify({
    type: jiaoyi.type,
    payload: jiaoyi.payload,
    timestamp: jiaoyi.timestamp,
    publicKey: jiaoyi.publicKey
  });
}

/**
 * 使用交易中的公钥验证签名
 * @param {object} jiaoyi 交易对象（包含 type/payload/timestamp/publicKey/signature）
 * @returns {boolean}
 */
function jiaoyanJiaoyi(jiaoyi) {
  if (!jiaoyi || typeof jiaoyi !== 'object') return false;
  if (!jiaoyi.type || !jiaoyi.publicKey || !jiaoyi.signature) return false;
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

/** 校验一段数据的签名 */
function jiaoyanQianming(publicKeyPem, shuju, qianmingBase64) {
  try {
    const neirong = typeof shuju === 'string' ? shuju : JSON.stringify(shuju);
    return crypto.verify(
      'RSA-SHA256',
      Buffer.from(neirong),
      crypto.createPublicKey(publicKeyPem),
      Buffer.from(qianmingBase64, 'base64')
    );
  } catch (err) {
    return false;
  }
}

/** 计算数据指纹 */
function shujuZhiwen(shuju) {
  const neirong = typeof shuju === 'string' ? shuju : JSON.stringify(shuju);
  return crypto.createHash('sha256').update(neirong).digest('hex');
}

module.exports = {
  qianmingZifuchuan,
  jiaoyanJiaoyi,
  jiaoyanQianming,
  shujuZhiwen
};
