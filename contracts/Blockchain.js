const Block = require('./Block');
const bendiCunchu = require('./bendiCunchu');

/**
 * 区块链：维护区块列表与待打包交易池
 */
class Blockchain {
  /**
   * @param {object} options
   * @param {number} [options.difficulty] 挖矿难度
   * @param {Array} [options.data] 从本地恢复的区块数组
   */
  constructor({ difficulty = 2, data = null } = {}) {
    this.difficulty = difficulty;
    this.pendingTransactions = [];
    this.chain = data && data.length
      ? data.map((kuai) => Block.fromJSON(kuai))
      : [this.chuangshiKuai()];
  }

  /** 创世区块 */
  chuangshiKuai() {
    const kuai = new Block({
      index: 0,
      timestamp: new Date('2026-01-01T00:00:00Z').getTime(),
      transactions: [{ type: 'CHUANGSHI', payload: { neirong: '农产品溯源链创世区块' }, timestamp: Date.now() }],
      previousHash: '0',
      difficulty: this.difficulty
    });
    return kuai.wajue();
  }

  /** 最新区块 */
  zuixinKuai() {
    return this.chain[this.chain.length - 1];
  }

  /** 添加交易到交易池 */
  tianjiaJiaoyi(jiaoyi) {
    this.pendingTransactions.push(jiaoyi);
    return jiaoyi;
  }

  /** 打包交易池并挖矿，返回新块；没有交易时返回 null */
  chukuai() {
    if (this.pendingTransactions.length === 0) return null;
    const qian = this.zuixinKuai();
    const kuai = new Block({
      index: qian.index + 1,
      timestamp: Date.now(),
      transactions: this.pendingTransactions,
      previousHash: qian.hash,
      difficulty: this.difficulty
    }).wajue();
    this.chain.push(kuai);
    this.pendingTransactions = [];
    return kuai;
  }

  /** 校验整条链（哈希、前后链接、index 连续性） */
  jiaoyanLian(chain = this.chain) {
    if (!Array.isArray(chain) || chain.length === 0) return false;
    for (let i = 0; i < chain.length; i += 1) {
      const kuai = chain[i] instanceof Block ? chain[i] : Block.fromJSON(chain[i]);
      if (!kuai.jiaoyan()) return false;
      if (i === 0) {
        if (kuai.previousHash !== '0') return false;
        continue;
      }
      const qian = chain[i - 1] instanceof Block ? chain[i - 1] : Block.fromJSON(chain[i - 1]);
      if (kuai.index !== qian.index + 1) return false;
      if (kuai.previousHash !== qian.hash) return false;
    }
    return true;
  }

  /** 用更长的合法链替换本地的链 */
  tihuanLian(chain) {
    const xinLian = chain.map((kuai) => (kuai instanceof Block ? kuai : Block.fromJSON(kuai)));
    if (xinLian.length <= this.chain.length) return false;
    if (!this.jiaoyanLian(xinLian)) return false;
    this.chain = xinLian;
    return true;
  }

  /** 按条件筛选链上交易（附带区块索引与区块哈希） */
  chaxunJiaoyi(tiaojian = {}) {
    const jieguo = [];
    this.chain.forEach((kuai) => {
      kuai.transactions.forEach((jiaoyi, weizhi) => {
        const pipei = Object.keys(tiaojian).every((jian) => {
          if (jian === 'type') return jiaoyi.type === tiaojian.type;
          if (jian === 'pici') return jiaoyi.payload && jiaoyi.payload.pici === tiaojian.pici;
          return false;
        });
        if (pipei) {
          jieguo.push({
            ...jiaoyi,
            kuaiIndex: kuai.index,
            kuaiHash: kuai.hash,
            jiaoyiIndex: weizhi,
            chukuaiShijian: kuai.timestamp
          });
        }
      });
    });
    return jieguo;
  }

  /** 持久化到本地文件（按端口区分） */
  baocun(port) {
    bendiCunchu.baocunLian(port, this.chain.map((kuai) => kuai.toJSON()));
  }

  toJSON() {
    return this.chain.map((kuai) => kuai.toJSON());
  }
}

module.exports = Blockchain;
