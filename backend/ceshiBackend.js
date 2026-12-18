/**
 * 后端接口冒烟测试
 * 用法：先启动 contracts 节点与 backend，再执行 npm test
 */
const JICHU = String(process.env.CESHI_DIZHI || 'http://localhost:3000').replace(/\/+$/, '');

let tongguo = 0;
let shibai = 0;

function jieguo(mingcheng, cheng, xinxi = '') {
  if (cheng) {
    tongguo += 1;
    console.log(`[通过] ${mingcheng}`);
  } else {
    shibai += 1;
    console.log(`[失败] ${mingcheng} ${xinxi}`);
  }
}

async function qingqiu(lujing, fangfa = 'GET', shuju = null) {
  const xiangying = await fetch(`${JICHU}${lujing}`, {
    method: fangfa,
    headers: { 'Content-Type': 'application/json' },
    body: shuju ? JSON.stringify(shuju) : undefined
  });
  const jieguoShuju = await xiangying.json().catch(() => ({}));
  return { zhuangtai: xiangying.status, shuju: jieguoShuju };
}

async function zhixing() {
  console.log('========================================');
  console.log(`  接口冒烟测试 -> ${JICHU}`);
  console.log('========================================');

  const juese = await qingqiu('/api/juese');
  jieguo('获取角色配置', juese.zhuangtai === 200 && juese.shuju.juese.length > 0);

  const pici = `TEST${Date.now().toString().slice(-8)}`;
  const chuangjian = await qingqiu('/api/shangpin', 'POST', {
    juese: 'nonghu',
    mingcheng: '测试苹果',
    pinlei: '水果',
    pinpai: '溯源优品',
    guige: '5kg/箱',
    chandi: '山东省烟台市',
    shengchanzhe: '测试果园',
    shengchanRiqi: new Date().toISOString().slice(0, 10),
    pici
  });
  jieguo(
    '创建商品批次并上链',
    chuangjian.zhuangtai === 200 && Boolean(chuangjian.shuju.shangpin && chuangjian.shuju.shangpin.jiaoyiHaxi),
    JSON.stringify(chuangjian.shuju.cuowu || '')
  );

  const jilu = await qingqiu('/api/suyuan/jilu', 'POST', {
    juese: 'jiagongchang',
    pici,
    jieduan: 'JIAGONG',
    caozuoren: '测试加工厂',
    didian: '山东省烟台市加工园区',
    miaoshu: '清洗、分级、装箱'
  });
  jieguo('录入加工环节并上链', jilu.zhuangtai === 200 && Boolean(jilu.shuju.jilu), JSON.stringify(jilu.shuju.cuowu || ''));

  const suyuan = await qingqiu(`/api/suyuan/${pici}`);
  jieguo(
    '溯源查询',
    suyuan.zhuangtai === 200 && suyuan.shuju.shangpin && suyuan.shuju.shijianXian.length >= 1,
    JSON.stringify(suyuan.shuju.cuowu || '')
  );

  const danzheng = await qingqiu('/api/danzheng', 'POST', {
    juese: 'jianyan',
    pici,
    leixing: '检验报告',
    biaoti: '农药残留检验合格',
    neirong: '抽检结果符合 GB 2763 标准',
    banfaJigou: '测试检验中心'
  });
  jieguo(
    '签发单证并上链',
    danzheng.zhuangtai === 200 && Boolean(danzheng.shuju.danzheng && danzheng.shuju.danzheng.id),
    JSON.stringify(danzheng.shuju.cuowu || '')
  );

  if (danzheng.shuju.danzheng) {
    const jiaoyan = await qingqiu(`/api/danzheng/${danzheng.shuju.danzheng.id}/jiaoyan`, 'POST', {});
    jieguo('单证上链校验', jiaoyan.zhuangtai === 200 && jiaoyan.shuju.jiaoyan.tongguo === true);
  }

  const lianJiaoyan = await qingqiu(`/api/suyuan/${pici}/jiaoyan`);
  jieguo(
    '批次链路校验',
    lianJiaoyan.zhuangtai === 200 && lianJiaoyan.shuju.jiaoyan.lianYouxiao && lianJiaoyan.shuju.jiaoyan.qianmingQuanbuYouxiao
  );

  const jiedian = await qingqiu('/api/jiedian/zhuangtai');
  jieguo('区块链节点连通', jiedian.zhuangtai === 200 && Boolean(jiedian.shuju.zhuangtai), JSON.stringify(jiedian.shuju.cuowu || ''));

  console.log('========================================');
  console.log(`  测试完成：通过 ${tongguo} 项，失败 ${shibai} 项`);
  console.log('========================================');
  if (shibai > 0) process.exitCode = 1;
}

zhixing().catch((err) => {
  console.error('[测试异常]', err.message);
  process.exitCode = 1;
});
