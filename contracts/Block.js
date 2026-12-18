const crypto = require('crypto');

/**
 * 区块：保存一批交易，通过工作量证明（PoW）保证不可篡改
 */
class Block {
  /**
   * @param {object} options
   * @param {number} options.index 区块高度
   * @param {number} [options.timestamp] 出块时间
   * @param {Array} [options.transactions] 交易列表
   * @param {string} [options.previousHash] 前一区块哈希
   * @param {number} [options.nonce] 随机数
   * @param {string} [options.hash] 区块哈希
   * @param {number} [options.difficulty] 挖矿难度（前导 0 个数）
   */
  constructor({ index, timestamp, transactions, previousHash, nonce = 0, hash, difficulty = 2 }) {
    this.index = index;
    this.timestamp = timestamp || Date.now();
    this.transactions = transactions || [];
    this.previousHash = previousHash || '0';
    this.nonce = nonce;
    this.difficulty = difficulty;
    this.hash = hash || this.jisuanHash();
  }

  /** 计算区块哈希 */
  jisuanHash() {
    const neirong = `${this.index}|${this.timestamp}|${this.previousHash}|${this.nonce}|${JSON.stringify(this.transactions)}`;
    return crypto.createHash('sha256').update(neirong).digest('hex');
  }

  /** 工作量证明：不断调整 nonce，直到哈希以指定数量的 0 开头 */
  wajue(difficulty = this.difficulty) {
    const mubiao = '0'.repeat(difficulty);
    while (!this.hash.startsWith(mubiao)) {
      this.nonce += 1;
      this.hash = this.jisuanHash();
    }
    return this;
  }

  /** 校验区块自身哈希是否被篡改 */
  jiaoyan() {
    return this.hash === this.jisuanHash();
  }

  toJSON() {
    return {
      index: this.index,
      timestamp: this.timestamp,
      transactions: this.transactions,
      previousHash: this.previousHash,
      nonce: this.nonce,
      difficulty: this.difficulty,
      hash: this.hash
    };
  }

  static fromJSON(obj) {
    return new Block(obj);
  }
}

module.exports = Block;
