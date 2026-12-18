const express = require('express');
const qukuailianKehu = require('../gongju/qukuailianKehu');

const router = express.Router();

// 节点状态（含邻居节点连通性）
router.get('/zhuangtai', async (req, res, next) => {
  try {
    const zhuangtai = await qukuailianKehu.huoquZhuangtai();
    const jiedian = await qukuailianKehu.huoquJiedian();
    return res.json({
      chenggong: true,
      jiedianDizhi: qukuailianKehu.JIEDIAN,
      zhuangtai,
      linju: jiedian.linju || []
    });
  } catch (err) {
    return res.status(502).json({
      chenggong: false,
      jiedianDizhi: qukuailianKehu.JIEDIAN,
      cuowu: err.message
    });
  }
});

// 原始链数据
router.get('/lian', async (req, res, next) => {
  try {
    return res.json({ chenggong: true, ...(await qukuailianKehu.huoquLian()) });
  } catch (err) {
    return next(err);
  }
});

// 添加邻居节点
router.post('/linju', async (req, res, next) => {
  try {
    const { url } = req.body || {};
    if (!url) return res.status(400).json({ chenggong: false, cuowu: '缺少节点地址 url' });
    const jieguo = await qukuailianKehu.tianjiaJiedian(url);
    return res.json({ chenggong: true, ...jieguo });
  } catch (err) {
    return next(err);
  }
});

// 手动挖矿
router.post('/kuang', async (req, res, next) => {
  try {
    return res.json({ chenggong: true, ...(await qukuailianKehu.wajue()) });
  } catch (err) {
    return next(err);
  }
});

// 手动同步链
router.post('/tongbu', async (req, res, next) => {
  try {
    return res.json({ chenggong: true, ...(await qukuailianKehu.tongbuLian()) });
  } catch (err) {
    return next(err);
  }
});

// 链完整性校验
router.post('/jiaoyan', async (req, res, next) => {
  try {
    return res.json({ chenggong: true, ...(await qukuailianKehu.jiaoyanLian()) });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
