const Block = require('./Block');
const messages = require('./messages');

function guifanUrl(url) {
  return String(url || '').trim().replace(/\/+$/, '');
}

/**
 * P2P 网络：节点间通过 HTTP 广播区块、同步最长链
 */
class P2p {
  constructor({ nodeUrl, peers = [], blockchain, onChainChanged }) {
    this.nodeUrl = guifanUrl(nodeUrl);
    this.blockchain = blockchain;
    this.peers = new Set();
    this.onChainChanged = onChainChanged || (() => {});
    peers.forEach((url) => this.jiaJiedian(url));
  }

  /** 当前邻居列表 */
  jiedianLie() {
    return [...this.peers];
  }

  /** 添加邻居节点 */
  jiaJiedian(url) {
    const guifan = guifanUrl(url);
    if (!guifan || guifan === this.nodeUrl) return false;
    this.peers.add(guifan);
    return true;
  }

  /** 移除邻居节点 */
  shanJiedian(url) {
    return this.peers.delete(guifanUrl(url));
  }

  /** 向所有邻居广播消息 */
  async guangbo(xiaoxi, chaoshi = 3000) {
    const jieguo = await Promise.allSettled(
      this.jiedianLie().map(async (peer) => {
        const xiangying = await fetch(`${peer}/api/p2p/xiaoxi`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(xiaoxi),
          signal: AbortSignal.timeout(chaoshi)
        });
        if (!xiangying.ok) throw new Error(`节点 ${peer} 返回 ${xiangying.status}`);
        return peer;
      })
    );
    return jieguo;
  }

  /** 广播新区块 */
  async guangboKuai(kuai) {
    return this.guangbo(messages.kuaiXiaoxi(this.nodeUrl, kuai.toJSON ? kuai.toJSON() : kuai));
  }

  /** 获取某个节点的链 */
  async huoquDuiFangLian(peer) {
    const xiangying = await fetch(`${guifanUrl(peer)}/api/lian`, {
      signal: AbortSignal.timeout(4000)
    });
    if (!xiangying.ok) throw new Error(`节点 ${peer} 返回 ${xiangying.status}`);
    const jieguo = await xiangying.json();
    return jieguo.lian;
  }

  /** 与所有邻居比较链长度，用最长合法链替换本地链 */
  async tongbuLian() {
    const jilu = [];
    for (const peer of this.jiedianLie()) {
      try {
        const duifangLian = await this.huoquDuiFangLian(peer);
        if (this.blockchain.tihuanLian(duifangLian)) {
          this.onChainChanged();
          jilu.push({ jiedian: peer, jieguo: '已同步', gaodu: duifangLian.length - 1 });
        } else {
          jilu.push({ jiedian: peer, jieguo: '无需同步', gaodu: duifangLian.length - 1 });
        }
      } catch (err) {
        jilu.push({ jiedian: peer, jieguo: `同步失败：${err.message}` });
      }
    }
    return jilu;
  }

  /** 处理收到的 P2P 消息 */
  async chuliXiaoxi(xiaoxi) {
    if (!xiaoxi || !xiaoxi.leixing) return { chuli: false, yuanyin: '消息格式错误' };
    const { LEIXING } = messages;
    if (xiaoxi.leixing === LEIXING.KUAI) {
      const kuai = Block.fromJSON(xiaoxi.data.kuai);
      const zuixin = this.blockchain.zuixinKuai();
      if (kuai.index === zuixin.index + 1 && kuai.previousHash === zuixin.hash && kuai.jiaoyan()) {
        this.blockchain.chain.push(kuai);
        this.onChainChanged();
        return { chuli: true, dongzuo: '已追加新区块', gaodu: kuai.index };
      }
      if (kuai.index > zuixin.index) {
        await this.tongbuLian();
        return { chuli: true, dongzuo: '区块高度落后，已触发同步' };
      }
      return { chuli: false, yuanyin: '区块已存在或无法衔接' };
    }
    if (xiaoxi.leixing === LEIXING.LIAN_QINGQIU) {
      return {
        chuli: true,
        dongzuo: '返回完整链',
        xiangying: messages.lianXiangying(this.nodeUrl, this.blockchain.toJSON())
      };
    }
    if (xiaoxi.leixing === LEIXING.LIAN_XIANGYING) {
      if (this.blockchain.tihuanLian(xiaoxi.data.lian)) {
        this.onChainChanged();
        return { chuli: true, dongzuo: '已替换为更长链' };
      }
      return { chuli: false, yuanyin: '对方链不更长或校验失败' };
    }
    if (xiaoxi.leixing === LEIXING.JIEDIAN_TONGZHI) {
      this.jiaJiedian(xiaoxi.data.url);
      return { chuli: true, dongzuo: '已记录新节点' };
    }
    return { chuli: false, yuanyin: '未知消息类型' };
  }

  /** 检查节点是否在线 */
  async jianchaJiedian(peer) {
    try {
      const xiangying = await fetch(`${guifanUrl(peer)}/api/zhuangtai`, {
        signal: AbortSignal.timeout(2500)
      });
      if (!xiangying.ok) return { jiedian: peer, zaixian: false };
      const zhuangtai = await xiangying.json();
      return { jiedian: peer, zaixian: true, zhuangtai };
    } catch (err) {
      return { jiedian: peer, zaixian: false };
    }
  }
}

module.exports = P2p;
