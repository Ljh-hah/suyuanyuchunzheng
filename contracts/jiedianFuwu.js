const express = require('express');
const cors = require('cors');
const Blockchain = require('./Blockchain');
const P2p = require('./P2p');
const bendiCunchu = require('./bendiCunchu');
const { jiaoyanJiaoyi } = require('./qianmingJiaoyan');

/**
 * 创建并启动一个区块链节点服务
 * @param {object} options
 * @param {number} [options.port] 端口
 * @param {string[]} [options.peers] 邻居节点地址
 * @param {number} [options.difficulty] 挖矿难度
 */
function qidongJiedian({ port = 5001, peers = [], difficulty = 2 } = {}) {
  const nodeUrl = `http://localhost:${port}`;
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '10mb' }));

  const yiCun = bendiCunchu.duquLian(port);
  const blockchain = new Blockchain({ difficulty, data: yiCun });

  const baocun = () => blockchain.baocun(port);
  const p2p = new P2p({ nodeUrl, peers, blockchain, onChainChanged: baocun });

  // 节点状态
  app.get('/api/zhuangtai', (req, res) => {
    res.json({
      jiedian: nodeUrl,
      gaodu: blockchain.chain.length - 1,
      kuaiShu: blockchain.chain.length,
      jiaoyiShu: blockchain.chain.reduce((he, kuai) => he + kuai.transactions.length, 0),
      daiDabao: blockchain.pendingTransactions.length,
      nanDu: blockchain.difficulty,
      jiedianShu: p2p.jiedianLie().length,
      lianYouxiao: blockchain.jiaoyanLian(),
      zuixinHaxi: blockchain.zuixinKuai().hash,
      yijiance: Boolean(yiCun)
    });
  });

  // 完整链
  app.get('/api/lian', (req, res) => {
    res.json({ lian: blockchain.toJSON(), youxiao: blockchain.jiaoyanLian() });
  });

  // 链上交易查询，支持 ?pici=xxx&type=xxx
  app.get('/api/jiaoyi', (req, res) => {
    const tiaojian = {};
    if (req.query.pici) tiaojian.pici = req.query.pici;
    if (req.query.type) tiaojian.type = req.query.type;
    res.json({ jiaoyi: blockchain.chaxunJiaoyi(tiaojian) });
  });

  // 提交交易（验签通过后进入交易池）
  app.post('/api/jiaoyi', (req, res) => {
    const jiaoyi = req.body;
    if (!jiaoyi || !jiaoyi.type) {
      return res.status(400).json({ chenggong: false, cuowu: '交易缺少 type 字段' });
    }
    if (!jiaoyanJiaoyi(jiaoyi)) {
      return res.status(400).json({ chenggong: false, cuowu: '交易签名校验失败' });
    }
    blockchain.tianjiaJiaoyi(jiaoyi);
    return res.json({ chenggong: true, daiDabao: blockchain.pendingTransactions.length });
  });

  // 挖矿：打包交易池中的交易
  app.post('/api/kuang', async (req, res) => {
    try {
      const kuai = blockchain.chukuai();
      if (!kuai) {
        return res.status(400).json({ chenggong: false, cuowu: '交易池为空，暂无可打包交易' });
      }
      baocun();
      await p2p.guangboKuai(kuai);
      return res.json({ chenggong: true, kuai: kuai.toJSON(), gaodu: kuai.index });
    } catch (err) {
      return res.status(500).json({ chenggong: false, cuowu: err.message });
    }
  });

  // 查看 / 添加邻居节点
  app.get('/api/jiedian', (req, res) => {
    res.json({ jiedian: nodeUrl, linju: p2p.jiedianLie() });
  });

  app.post('/api/jiedian', (req, res) => {
    const { url } = req.body || {};
    if (!url) return res.status(400).json({ chenggong: false, cuowu: '缺少 url' });
    const tianjia = p2p.jiaJiedian(url);
    if (tianjia) {
      bendiCunchu.baocunPeizhi(port, { port, peers: p2p.jiedianLie() });
    }
    return res.json({ chenggong: tianjia, linju: p2p.jiedianLie() });
  });

  // 与邻居同步最长链
  app.post('/api/tongbu', async (req, res) => {
    try {
      const jilu = await p2p.tongbuLian();
      baocun();
      return res.json({ chenggong: true, jilu, gaodu: blockchain.chain.length - 1 });
    } catch (err) {
      return res.status(500).json({ chenggong: false, cuowu: err.message });
    }
  });

  // 校验整条链
  app.post('/api/jiaoyan', (req, res) => {
    res.json({ chenggong: true, youxiao: blockchain.jiaoyanLian(), kuaiShu: blockchain.chain.length });
  });

  // P2P 消息入口
  app.post('/api/p2p/xiaoxi', async (req, res) => {
    try {
      const jieguo = await p2p.chuliXiaoxi(req.body);
      return res.json(jieguo);
    } catch (err) {
      return res.status(500).json({ chuli: false, yuanyin: err.message });
    }
  });

  app.use((req, res) => {
    res.status(404).json({ chenggong: false, cuowu: '接口不存在' });
  });

  const server = app.listen(port, () => {
    console.log(`[节点] ${nodeUrl} 已启动，难度 ${difficulty}，当前高度 ${blockchain.chain.length - 1}`);
    if (p2p.jiedianLie().length > 0) {
      setTimeout(() => {
        p2p.tongbuLian().then((jilu) => {
          jilu.forEach((xiang) => console.log(`[同步] ${xiang.jiedian} -> ${xiang.jieguo}`));
        });
      }, 1200);
    }
  });

  return { server, app, blockchain, p2p, nodeUrl };
}

module.exports = { qidongJiedian };
