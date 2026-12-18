const express = require('express');
const bendiShuju = require('../gongju/bendiShuju');
const { gouzaoJiaoyi, jiaoyanJiaoyi } = require('../gongju/qianmingGongju');
const qukuailianKehu = require('../gongju/qukuailianKehu');
const { HUANJIE, jianchaQuanxian, jianchaHuanjie, huoquJuese } = require('../peizhi/juesePeizhi');

const router = express.Router();

function quJuese(req) {
  return (req.body && req.body.juese) || req.query.juese || req.get('x-juese') || '';
}

// 录入溯源环节
router.post('/jilu', async (req, res, next) => {
  try {
    const juese = quJuese(req);
    if (!huoquJuese(juese)) {
      return res.status(400).json({ chenggong: false, cuowu: '角色不存在，请选择有效角色' });
    }
    if (!jianchaQuanxian(juese, 'jilu:create')) {
      return res.status(403).json({ chenggong: false, cuowu: '当前角色没有录入溯源记录的权限' });
    }
    const { pici, jieduan, caozuoren, didian, miaoshu, shijian } = req.body;
    if (!pici) {
      return res.status(400).json({ chenggong: false, cuowu: '批次号不能为空' });
    }
    const shangpin = bendiShuju.huoquShangpin(String(pici));
    if (!shangpin) {
      return res.status(404).json({ chenggong: false, cuowu: `批次 ${pici} 不存在，请先创建商品批次` });
    }
    if (!HUANJIE[jieduan]) {
      return res.status(400).json({ chenggong: false, cuowu: '环节类型不合法' });
    }
    if (!jianchaHuanjie(juese, jieduan)) {
      return res.status(403).json({
        chenggong: false,
        cuowu: `角色「${huoquJuese(juese).mingcheng}」不能录入「${HUANJIE[jieduan]}」环节`
      });
    }
    if (!caozuoren) {
      return res.status(400).json({ chenggong: false, cuowu: '操作人不能为空' });
    }

    const jilu = {
      id: bendiShuju.shengchengId('JL'),
      pici: String(pici),
      jieduan,
      jieduanMingcheng: HUANJIE[jieduan],
      juese,
      caozuoren,
      didian: didian || '',
      miaoshu: miaoshu || '',
      shijian: Number(shijian) || Date.now()
    };

    const jiaoyi = gouzaoJiaoyi({ type: 'SUYUAN_JILU', juese, payload: jilu });
    const kuangJieguo = await qukuailianKehu.shangchuanJiaoyi(jiaoyi);

    jilu.jiaoyiHaxi = kuangJieguo.kuai.hash;
    jilu.kuaiGaodu = kuangJieguo.kuai.index;
    bendiShuju.tianjiaJilu(jilu);

    return res.json({ chenggong: true, jilu, kuai: kuangJieguo.kuai });
  } catch (err) {
    return next(err);
  }
});

// 溯源查询：商品 + 本地记录 + 链上交易
router.get('/:pici', async (req, res, next) => {
  try {
    const pici = String(req.params.pici);
    const shangpin = bendiShuju.huoquShangpin(pici);
    if (!shangpin) {
      return res.status(404).json({ chenggong: false, cuowu: `未找到批次 ${pici}` });
    }
    const jilu = bendiShuju.liechuJilu(pici).sort((a, b) => a.shijian - b.shijian);
    const danzheng = bendiShuju.liechuDanzheng(pici);

    let lianJiaoyi = [];
    let lianYouxiao = null;
    let lianKeYong = true;
    try {
      const jieguo = await qukuailianKehu.chaxunJiaoyi({ pici });
      lianJiaoyi = jieguo.jiaoyi || [];
      const xiaoyan = await qukuailianKehu.jiaoyanLian();
      lianYouxiao = xiaoyan.youxiao;
    } catch (err) {
      lianKeYong = false;
    }

    const lianJiluMap = new Map();
    lianJiaoyi
      .filter((jiaoyi) => jiaoyi.type === 'SUYUAN_JILU')
      .forEach((jiaoyi) => lianJiluMap.set(jiaoyi.payload.id, jiaoyi));

    const shijianXian = jilu.map((xiang) => {
      const lianShang = lianJiluMap.get(xiang.id);
      return {
        ...xiang,
        shangLian: Boolean(lianShang),
        kuaiHash: lianShang ? lianShang.kuaiHash : '',
        qianmingYouxiao: lianShang ? jiaoyanJiaoyi(lianShang) : null
      };
    });

    return res.json({
      chenggong: true,
      shangpin,
      shijianXian,
      danzheng,
      lianJiaoyi,
      jianyan: {
        lianKeYong,
        lianYouxiao,
        jiluShu: jilu.length,
        shangLianShu: lianJiluMap.size
      }
    });
  } catch (err) {
    return next(err);
  }
});

// 溯源链路校验
router.get('/:pici/jiaoyan', async (req, res, next) => {
  try {
    const pici = String(req.params.pici);
    const shangpin = bendiShuju.huoquShangpin(pici);
    if (!shangpin) {
      return res.status(404).json({ chenggong: false, cuowu: `未找到批次 ${pici}` });
    }
    const jieguo = await qukuailianKehu.chaxunJiaoyi({ pici });
    const lianJiaoyi = jieguo.jiaoyi || [];
    const xiaoyan = await qukuailianKehu.jiaoyanLian();
    const jilu = bendiShuju.liechuJilu(pici);

    const qianmingXianging = lianJiaoyi.map((jiaoyi) => ({
      type: jiaoyi.type,
      kuaiGaodu: jiaoyi.kuaiIndex,
      kuaiHash: jiaoyi.kuaiHash,
      youxiao: jiaoyanJiaoyi(jiaoyi)
    }));
    const lianShangJiluIds = new Set(
      lianJiaoyi.filter((jiaoyi) => jiaoyi.type === 'SUYUAN_JILU').map((jiaoyi) => jiaoyi.payload.id)
    );
    const meiShangLian = jilu.filter((xiang) => !lianShangJiluIds.has(xiang.id));

    return res.json({
      chenggong: true,
      jiaoyan: {
        lianYouxiao: xiaoyan.youxiao,
        kuaiShu: xiaoyan.kuaiShu,
        jiaoyiShu: lianJiaoyi.length,
        qianmingQuanbuYouxiao: qianmingXianging.every((xiang) => xiang.youxiao),
        meiShangLianJilu: meiShangLian.map((xiang) => xiang.id),
        quanbuShangLian: meiShangLian.length === 0,
        qianmingXianging
      }
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
