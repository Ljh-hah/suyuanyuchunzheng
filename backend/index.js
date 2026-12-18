const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const shangpinLuyou = require('./luyou/shangpinLuyou');
const suyuanLuyou = require('./luyou/suyuanLuyou');
const danzhengLuyou = require('./luyou/danzhengLuyou');
const jiedianLuyou = require('./luyou/jiedianLuyou');
const bendiShuju = require('./gongju/bendiShuju');
const qukuailianKehu = require('./gongju/qukuailianKehu');
const { liechuJuese, HUANJIE } = require('./peizhi/juesePeizhi');

const PORT = Number(process.env.PORT || 3000);
const app = express();

app.use(cors());
app.use(express.json({ limit: '5mb' }));

// 角色与环节配置
app.get('/api/juese', (req, res) => {
  res.json({ chenggong: true, juese: liechuJuese(), huanjie: HUANJIE });
});

// 概览数据
app.get('/api/gaikuang', async (req, res) => {
  const shuju = bendiShuju.duqu();
  const gaikuang = {
    chenggong: true,
    shangpinShu: shuju.shangpin.length,
    jiluShu: shuju.jilu.length,
    danzhengShu: shuju.danzheng.length,
    jiedianDizhi: qukuailianKehu.JIEDIAN,
    jiedianZaixian: false,
    qukuailian: null
  };
  try {
    gaikuang.qukuailian = await qukuailianKehu.huoquZhuangtai();
    gaikuang.jiedianZaixian = true;
  } catch (err) {
    gaikuang.jiedianCuowu = err.message;
  }
  res.json(gaikuang);
});

app.use('/api/shangpin', shangpinLuyou);
app.use('/api/suyuan', suyuanLuyou);
app.use('/api/danzheng', danzhengLuyou);
app.use('/api/jiedian', jiedianLuyou);

// 前端静态页面
// 前端生产构建产物（开发时请使用 frontend 的 Vite 服务：http://localhost:5173）
const qianDuanMulu = path.join(__dirname, '..', 'frontend', 'dist');
app.use(express.static(qianDuanMulu));

app.use('/api', (req, res) => {
  res.status(404).json({ chenggong: false, cuowu: '接口不存在' });
});

app.get('*', (req, res) => {
  const shouye = path.join(qianDuanMulu, 'index.html');
  if (fs.existsSync(shouye)) return res.sendFile(shouye);
  return res
    .status(200)
    .type('html')
    .send('<h3>前端开发服务请访问 http://localhost:5173</h3><p>在 frontend 目录执行 npm run dev</p>');
});

// 统一错误处理
app.use((err, req, res, next) => {
  console.error('[后端错误]', err.message);
  const zhuangtai = /区块链节点/.test(err.message) ? 502 : 500;
  res.status(zhuangtai).json({ chenggong: false, cuowu: err.message });
});

app.listen(PORT, () => {
  console.log('========================================');
  console.log('  农产品溯源系统 - 业务后端');
  console.log('========================================');
  console.log(`  服务地址  : http://localhost:${PORT}`);
  console.log(`  区块链节点: ${qukuailianKehu.JIEDIAN}`);
  console.log('========================================');
});
