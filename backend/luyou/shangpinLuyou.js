const express = require('express');
const bendiShuju = require('../gongju/bendiShuju');
const { gouzaoJiaoyi, gongyaoZhiwen, huoquHuoChuangjianMiyao } = require('../gongju/qianmingGongju');
const qukuailianKehu = require('../gongju/qukuailianKehu');
const { jianchaQuanxian, huoquJuese } = require('../peizhi/juesePeizhi');

const router = express.Router();

function quJuese(req) {
  return (req.body && req.body.juese) || req.query.juese || req.get('x-juese') || '';
}

// 创建商品批次并上链
router.post('/', async (req, res, next) => {
  try {
    const juese = quJuese(req);
    if (!huoquJuese(juese)) {
      return res.status(400).json({ chenggong: false, cuowu: '角色不存在，请选择有效角色' });
    }
    if (!jianchaQuanxian(juese, 'shangpin:create')) {
      return res.status(403).json({ chenggong: false, cuowu: '当前角色没有创建商品批次的权限' });
    }
    const { mingcheng, pinlei, pinpai, guige, chandi, shengchanzhe, shengchanRiqi, pici } = req.body;
    if (!mingcheng) {
      return res.status(400).json({ chenggong: false, cuowu: '商品名称不能为空' });
    }
    if (!chandi) {
      return res.status(400).json({ chenggong: false, cuowu: '产地不能为空' });
    }
    const piciHao = pici ? String(pici).trim() : bendiShuju.shengchengPici();
    if (bendiShuju.huoquShangpin(piciHao)) {
      return res.status(400).json({ chenggong: false, cuowu: `批次号 ${piciHao} 已存在` });
    }

    const id = bendiShuju.shengchengId('SP');
    const shangpin = {
      id,
      pici: piciHao,
      mingcheng,
      pinlei: pinlei || '其他',
      pinpai: pinpai || '',
      guige: guige || '',
      chandi,
      shengchanzhe: shengchanzhe || '',
      shengchanRiqi: shengchanRiqi || '',
      juese,
      gongyaoZhiwen: gongyaoZhiwen(huoquHuoChuangjianMiyao(juese).gongyao),
      chuangjianShijian: Date.now()
    };

    const jiaoyi = gouzaoJiaoyi({ type: 'SHANGPIN', juese, payload: shangpin });
    const kuangJieguo = await qukuailianKehu.shangchuanJiaoyi(jiaoyi);

    shangpin.jiaoyiHaxi = kuangJieguo.kuai.hash;
    shangpin.kuaiGaodu = kuangJieguo.kuai.index;
    bendiShuju.tianjiaShangpin(shangpin);

    return res.json({ chenggong: true, shangpin, kuai: kuangJieguo.kuai });
  } catch (err) {
    return next(err);
  }
});

// 商品批次列表
router.get('/', (req, res) => {
  const shangpin = bendiShuju.liechuShangpin(req.query.q);
  res.json({ chenggong: true, shangpin, shu: shangpin.length });
});

// 商品批次详情
router.get('/:id', (req, res) => {
  const shangpin = bendiShuju.huoquShangpin(req.params.id);
  if (!shangpin) return res.status(404).json({ chenggong: false, cuowu: '商品不存在' });
  return res.json({ chenggong: true, shangpin });
});

module.exports = router;
