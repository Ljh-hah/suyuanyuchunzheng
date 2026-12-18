const express = require('express');
const crypto = require('crypto');
const bendiShuju = require('../gongju/bendiShuju');
const { gouzaoJiaoyi, jiaoyanJiaoyi, gongyaoZhiwen, huoquHuoChuangjianMiyao } = require('../gongju/qianmingGongju');
const qukuailianKehu = require('../gongju/qukuailianKehu');
const { jianchaQuanxian, huoquJuese } = require('../peizhi/juesePeizhi');

const router = express.Router();

function quJuese(req) {
  return (req.body && req.body.juese) || req.query.juese || req.get('x-juese') || '';
}

/** 单证内容摘要：字段顺序固定，便于复核 */
function jisuanZhaiyao(danzheng) {
  return crypto
    .createHash('sha256')
    .update(
      JSON.stringify({
        pici: danzheng.pici,
        leixing: danzheng.leixing,
        biaoti: danzheng.biaoti,
        neirong: danzheng.neirong,
        banfaJigou: danzheng.banfaJigou,
        juese: danzheng.juese
      })
    )
    .digest('hex');
}

// 签发单证并上链
router.post('/', async (req, res, next) => {
  try {
    const juese = quJuese(req);
    if (!huoquJuese(juese)) {
      return res.status(400).json({ chenggong: false, cuowu: '角色不存在，请选择有效角色' });
    }
    if (!jianchaQuanxian(juese, 'danzheng:create')) {
      return res.status(403).json({ chenggong: false, cuowu: '当前角色没有签发单证的权限' });
    }
    const { pici, leixing, biaoti, neirong, banfaJigou } = req.body;
    if (!pici || !leixing || !biaoti || !neirong) {
      return res.status(400).json({ chenggong: false, cuowu: '批次号、单证类型、标题、内容不能为空' });
    }
    if (!bendiShuju.huoquShangpin(String(pici))) {
      return res.status(404).json({ chenggong: false, cuowu: `批次 ${pici} 不存在，请先创建商品批次` });
    }

    const danzheng = {
      id: bendiShuju.shengchengId('DZ'),
      pici: String(pici),
      leixing,
      biaoti,
      neirong,
      banfaJigou: banfaJigou || '',
      juese,
      gongyaoZhiwen: gongyaoZhiwen(huoquHuoChuangjianMiyao(juese).gongyao),
      qianshouShijian: Date.now()
    };
    danzheng.shujuZhiwen = jisuanZhaiyao(danzheng);

    const jiaoyi = gouzaoJiaoyi({
      type: 'DANZHENG',
      juese,
      payload: {
        danzhengId: danzheng.id,
        pici: danzheng.pici,
        leixing: danzheng.leixing,
        biaoti: danzheng.biaoti,
        banfaJigou: danzheng.banfaJigou,
        shujuZhiwen: danzheng.shujuZhiwen,
        qianshouShijian: danzheng.qianshouShijian
      }
    });
    const kuangJieguo = await qukuailianKehu.shangchuanJiaoyi(jiaoyi);

    danzheng.jiaoyiHaxi = kuangJieguo.kuai.hash;
    danzheng.kuaiGaodu = kuangJieguo.kuai.index;
    bendiShuju.tianjiaDanzheng(danzheng);

    return res.json({ chenggong: true, danzheng });
  } catch (err) {
    return next(err);
  }
});

// 单证列表，支持 ?pici=
router.get('/', (req, res) => {
  const danzheng = bendiShuju.liechuDanzheng(req.query.pici);
  res.json({ chenggong: true, danzheng, shu: danzheng.length });
});

// 单证详情
router.get('/:id', (req, res) => {
  const danzheng = bendiShuju.huoquDanzheng(req.params.id);
  if (!danzheng) return res.status(404).json({ chenggong: false, cuowu: '单证不存在' });
  return res.json({ chenggong: true, danzheng });
});

// 单证上链校验：本地摘要 vs 链上摘要
router.post('/:id/jiaoyan', async (req, res, next) => {
  try {
    const danzheng = bendiShuju.huoquDanzheng(req.params.id);
    if (!danzheng) return res.status(404).json({ chenggong: false, cuowu: '单证不存在' });

    const jieguo = await qukuailianKehu.chaxunJiaoyi({ type: 'DANZHENG', pici: danzheng.pici });
    const lianJiaoyi = (jieguo.jiaoyi || []).find(
      (jiaoyi) => jiaoyi.payload && jiaoyi.payload.danzhengId === danzheng.id
    );

    const chongxinZhaiyao = jisuanZhaiyao(danzheng);
    const zhaiyaoYizhi = chongxinZhaiyao === danzheng.shujuZhiwen;
    const shangLian = Boolean(lianJiaoyi);
    const lianShangZhaiyao = shangLian ? lianJiaoyi.payload.shujuZhiwen : null;
    const lianShangYizhi = shangLian && lianShangZhaiyao === chongxinZhaiyao;
    const qianmingYouxiao = shangLian ? jiaoyanJiaoyi(lianJiaoyi) : false;

    return res.json({
      chenggong: true,
      jiaoyan: {
        danzhengId: danzheng.id,
        zhaiyaoYizhi,
        shangLian,
        lianShangYizhi,
        qianmingYouxiao,
        tongguo: zhaiyaoYizhi && lianShangYizhi && qianmingYouxiao,
        bendiZhaiyao: danzheng.shujuZhiwen,
        chongxinZhaiyao,
        lianShangZhaiyao,
        kuaiGaodu: shangLian ? lianJiaoyi.kuaiIndex : null,
        kuaiHash: shangLian ? lianJiaoyi.kuaiHash : null
      }
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
