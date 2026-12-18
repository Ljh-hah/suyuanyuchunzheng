/** 区块链节点 HTTP 客户端 */

const JIEDIAN = String(process.env.QKL_JIEDIAN || 'http://localhost:5001').replace(/\/+$/, '');

async function qingqiu(lujing, fangfa = 'GET', shuju = null) {
  let xiangying;
  try {
    xiangying = await fetch(`${JIEDIAN}${lujing}`, {
      method: fangfa,
      headers: { 'Content-Type': 'application/json' },
      body: shuju ? JSON.stringify(shuju) : undefined,
      signal: AbortSignal.timeout(10000)
    });
  } catch (err) {
    throw new Error(`区块链节点无法连接（${JIEDIAN}），请先启动 contracts 节点`);
  }
  const jieguo = await xiangying.json().catch(() => ({}));
  if (!xiangying.ok) {
    throw new Error(jieguo.cuowu || `节点返回状态码 ${xiangying.status}`);
  }
  return jieguo;
}

/** 节点状态 */
function huoquZhuangtai() {
  return qingqiu('/api/zhuangtai');
}

/** 完整链 */
function huoquLian() {
  return qingqiu('/api/lian');
}

/** 链上交易查询 */
function chaxunJiaoyi({ pici, type } = {}) {
  const canshu = new URLSearchParams();
  if (pici) canshu.set('pici', pici);
  if (type) canshu.set('type', type);
  const zifu = canshu.toString();
  return qingqiu(`/api/jiaoyi${zifu ? `?${zifu}` : ''}`);
}

/** 提交交易（进入交易池） */
function tijiaoJiaoyi(jiaoyi) {
  return qingqiu('/api/jiaoyi', 'POST', jiaoyi);
}

/** 挖矿打包 */
function wajue() {
  return qingqiu('/api/kuang', 'POST', {});
}

/** 提交交易并立即打包上链，返回新区块 */
async function shangchuanJiaoyi(jiaoyi) {
  await tijiaoJiaoyi(jiaoyi);
  return wajue();
}

/** 邻居节点列表 */
function huoquJiedian() {
  return qingqiu('/api/jiedian');
}

/** 添加邻居节点 */
function tianjiaJiedian(url) {
  return qingqiu('/api/jiedian', 'POST', { url });
}

/** 与邻居同步链 */
function tongbuLian() {
  return qingqiu('/api/tongbu', 'POST', {});
}

/** 校验整条链 */
function jiaoyanLian() {
  return qingqiu('/api/jiaoyan', 'POST', {});
}

module.exports = {
  JIEDIAN,
  qingqiu,
  huoquZhuangtai,
  huoquLian,
  chaxunJiaoyi,
  tijiaoJiaoyi,
  wajue,
  shangchuanJiaoyi,
  huoquJiedian,
  tianjiaJiedian,
  tongbuLian,
  jiaoyanLian
};
