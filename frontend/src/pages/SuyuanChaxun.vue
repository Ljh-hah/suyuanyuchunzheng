<template>
  <div class="suyuanchaxun sy-yemian">
    <div class="sy-yemiantoubu">
      <div>
        <h2 class="sy-yemianbiaoti">扫描溯源与验真</h2>
        <p class="yemian-shuoming">输入或选择批次号，查看全链路流转记录并校验链上数据</p>
      </div>
    </div>

    <el-card class="sy-kapian chaxun-kapian" shadow="never">
      <div class="chaxun-hang">
        <el-select
          v-model="dangqianPici"
          filterable
          allow-create
          default-first-option
          clearable
          placeholder="输入或选择批次号，如 SY20261207TN3P"
          class="chaxun-shurukuang"
          @keyup.enter="zhixingChaxun"
        >
          <el-option
            v-for="shangpin in shangpinLiebiao"
            :key="shangpin.pici"
            :label="`${shangpin.pici} · ${shangpin.mingcheng}`"
            :value="shangpin.pici"
          />
        </el-select>
        <el-button type="primary" :loading="chaxunZhong" @click="zhixingChaxun">查询溯源</el-button>
        <el-button :disabled="!jieguo" :loading="jiaoyanZhong" @click="zhixingJiaoyan">
          全链路校验
        </el-button>
      </div>
      <p class="chaxun-tishi">支持直接粘贴或输入扫码得到的批次号进行查询</p>
    </el-card>

    <template v-if="jieguo">
      <div class="jieguo-buju">
        <!-- 商品信息 -->
        <el-card class="sy-kapian" shadow="never">
          <template #header>
            <div class="sy-mokuaitoubu">
              <span class="sy-mokuaibiaoti">商品信息</span>
              <el-tag effect="plain" size="small">{{ jieguo.shangpin.pinlei || '未分类' }}</el-tag>
            </div>
          </template>
          <div class="shangpin-tou">
            <h3>{{ jieguo.shangpin.mingcheng }}</h3>
            <span class="shangpin-pici sy-dengkuan">{{ jieguo.shangpin.pici }}</span>
          </div>
          <el-descriptions :column="2" border size="small" class="shangpin-miaoshu">
            <el-descriptions-item label="品牌">{{ jieguo.shangpin.pinpai || '-' }}</el-descriptions-item>
            <el-descriptions-item label="规格">{{ jieguo.shangpin.guige || '-' }}</el-descriptions-item>
            <el-descriptions-item label="产地">{{ jieguo.shangpin.chandi || '-' }}</el-descriptions-item>
            <el-descriptions-item label="生产商">{{ jieguo.shangpin.shengchanzhe || '-' }}</el-descriptions-item>
            <el-descriptions-item label="生产日期">{{ jieguo.shangpin.shengchanRiqi || '-' }}</el-descriptions-item>
            <el-descriptions-item label="创建时间">
              {{ syGeshihuaShijian(jieguo.shangpin.chuangjianShijian) }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 验真结果 -->
        <el-card class="sy-kapian yanzhen-kapian" shadow="never">
          <template #header>
            <div class="sy-mokuaitoubu">
              <span class="sy-mokuaibiaoti">链上验真</span>
            </div>
          </template>

          <div :class="['yanzhen-zhuangtai', `zhuangtai-${zongZhuangtai.leixing}`]">
            <span class="zhuangtai-yuandian"></span>
            <strong>{{ zongZhuangtai.wenben }}</strong>
          </div>
          <p class="yanzhen-shuoming">{{ zongZhuangtai.shuoming }}</p>

          <div class="yanzhen-shuju">
            <div>
              <span>流转环节</span>
              <strong class="sy-shuzidenkuan">{{ jieguo.jianyan.jiluShu }}</strong>
            </div>
            <div>
              <span>已上链</span>
              <strong class="sy-shuzidenkuan">{{ jieguo.jianyan.shangLianShu }}</strong>
            </div>
            <div>
              <span>关联单证</span>
              <strong class="sy-shuzidenkuan">{{ jieguo.danzheng.length }}</strong>
            </div>
          </div>

          <el-alert
            v-if="lianJiaoyan"
            class="yanzhen-jieguo"
            :type="lianJiaoyan.quanbuShangLian && lianJiaoyan.qianmingQuanbuYouxiao && lianJiaoyan.lianYouxiao ? 'success' : 'warning'"
            :closable="false"
            show-icon
          >
            <template #title>
              {{ lianJiaoyan.quanbuShangLian && lianJiaoyan.qianmingQuanbuYouxiao && lianJiaoyan.lianYouxiao
                ? '全链路校验通过'
                : '校验发现异常' }}
            </template>
            <div class="jiaoyan-xiangqing">
              <span>区块 {{ lianJiaoyan.kuaiShu }} 个</span>
              <span>交易 {{ lianJiaoyan.jiaoyiShu }} 笔</span>
              <span>签名 {{ lianJiaoyan.qianmingQuanbuYouxiao ? '全部有效' : '存在无效' }}</span>
              <span>整链 {{ lianJiaoyan.lianYouxiao ? '完整' : '异常' }}</span>
              <span>未上链环节 {{ lianJiaoyan.meiShangLianJilu.length }} 个</span>
            </div>
          </el-alert>
        </el-card>
      </div>

      <!-- 流转时间线 -->
      <el-card class="sy-kapian" shadow="never">
        <template #header>
          <div class="sy-mokuaitoubu">
            <span class="sy-mokuaibiaoti">流转时间线</span>
            <span class="toubu-fu">{{ jieguo.shijianXian.length }} 条记录</span>
          </div>
        </template>

        <el-timeline v-if="jieguo.shijianXian.length" class="suyuan-shijianxian">
          <el-timeline-item
            v-for="jilu in jieguo.shijianXian"
            :key="jilu.id"
            :timestamp="syGeshihuaShijian(jilu.shijian)"
            placement="top"
            :color="huanjieYanse(jilu.jieduan)"
          >
            <div class="jilu-ka">
              <div class="jilu-tou">
                <el-tag size="small" effect="plain">{{ jilu.jieduanMingcheng || jilu.jieduan }}</el-tag>
                <strong>{{ jilu.caozuoren }}</strong>
                <span class="jilu-didian">{{ jilu.didian || '未填写地点' }}</span>
              </div>
              <p class="jilu-miaoshu">{{ jilu.miaoshu || '无补充说明' }}</p>
              <div class="jilu-jiaobiao">
                <span v-if="jilu.shangLian">区块 #{{ jilu.kuaiGaodu }}</span>
                <span v-if="jilu.shangLian" class="sy-dengkuan">{{ syDuanHaxi(jilu.kuaiHash) }}</span>
                <el-tag v-if="!jilu.shangLian" type="warning" size="small">未上链</el-tag>
                <el-tag v-else-if="jilu.qianmingYouxiao" type="success" size="small">签名有效</el-tag>
                <el-tag v-else type="danger" size="small">签名无效</el-tag>
              </div>
            </div>
          </el-timeline-item>
        </el-timeline>
        <el-empty v-else description="该批次暂无流转记录" :image-size="80" />
      </el-card>

      <!-- 单证验真 -->
      <el-card class="sy-kapian" shadow="never">
        <template #header>
          <div class="sy-mokuaitoubu">
            <span class="sy-mokuaibiaoti">单证验真</span>
            <span class="toubu-fu">{{ jieguo.danzheng.length }} 份单证</span>
          </div>
        </template>

        <div v-if="jieguo.danzheng.length" class="danzheng-lie">
          <div v-for="danzheng in jieguo.danzheng" :key="danzheng.id" class="danzheng-xiang">
            <div class="danzheng-zhuti">
              <div class="danzheng-tou">
                <el-tag size="small" effect="plain">{{ danzheng.leixing }}</el-tag>
                <strong>{{ danzheng.biaoti }}</strong>
                <el-tag
                  v-if="danzhengJiaoyan[danzheng.id]"
                  size="small"
                  :type="danzhengJiaoyan[danzheng.id].tongguo ? 'success' : 'danger'"
                >
                  {{ danzhengJiaoyan[danzheng.id].tongguo ? '校验通过' : '校验未通过' }}
                </el-tag>
              </div>
              <p class="danzheng-neirong">{{ danzheng.neirong }}</p>
              <div class="jilu-jiaobiao">
                <span>{{ danzheng.banfaJigou || '未填写签发机构' }}</span>
                <span>{{ syGeshihuaShijian(danzheng.qianshouShijian) }}</span>
                <span v-if="danzheng.kuaiGaodu !== undefined">区块 #{{ danzheng.kuaiGaodu }}</span>
                <span class="sy-dengkuan">{{ syDuanHaxi(danzheng.jiaoyiHaxi) }}</span>
              </div>
              <el-alert
                v-if="danzhengJiaoyan[danzheng.id]"
                class="danzheng-jiaoyan"
                :type="danzhengJiaoyan[danzheng.id].tongguo ? 'success' : 'warning'"
                :closable="false"
                show-icon
              >
                <div class="jiaoyan-xiangqing">
                  <span>摘要一致 {{ danzhengJiaoyan[danzheng.id].zhaiyaoYizhi ? '是' : '否' }}</span>
                  <span>已上链 {{ danzhengJiaoyan[danzheng.id].shangLian ? '是' : '否' }}</span>
                  <span>链上摘要一致 {{ danzhengJiaoyan[danzheng.id].lianShangYizhi ? '是' : '否' }}</span>
                  <span>签名 {{ danzhengJiaoyan[danzheng.id].qianmingYouxiao ? '有效' : '无效' }}</span>
                </div>
              </el-alert>
            </div>
            <el-button
              size="small"
              :loading="danzhengJiaoyanZhong[danzheng.id]"
              @click="jiaoyanDanzhengXiang(danzheng.id)"
            >
              验真
            </el-button>
          </div>
        </div>
        <el-empty v-else description="该批次暂无关联单证" :image-size="80" />
      </el-card>
    </template>

    <el-card v-else class="sy-kapian" shadow="never">
      <el-empty description="输入或选择批次号，开始溯源查询" :image-size="100" />
    </el-card>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import { huoquShangpin } from "../api/shangpinApi.js";
import { chaxunSuyuan, jiaoyanSuyuan } from "../api/suyuanApi.js";
import { jiaoyanDanzheng } from "../api/danzhengApi.js";
import { syGeshihuaShijian, syDuanHaxi } from "../gongju/syGeshihua.js";

const shangpinLiebiao = ref([]);
const dangqianPici = ref("");
const jieguo = ref(null);
const chaxunZhong = ref(false);
const jiaoyanZhong = ref(false);
const lianJiaoyan = ref(null);
const danzhengJiaoyan = ref({});
const danzhengJiaoyanZhong = ref({});

const HUANJIE_YANSE = {
  ZHONGZHI: "#28cd41",
  JIAGONG: "#f5a623",
  WULIU: "#007aff",
  LINGSHOU: "#7c4dff",
  JIANYAN: "#12b8a6",
};

function huanjieYanse(jieduan) {
  return HUANJIE_YANSE[jieduan] || "#c0ccda";
}

const zongZhuangtai = computed(() => {
  if (!jieguo.value) {
    return { leixing: "info", wenben: "未查询", shuoming: "" };
  }
  const jianyan = jieguo.value.jianyan;
  if (!jianyan.lianKeYong) {
    return {
      leixing: "info",
      wenben: "链节点不可用",
      shuoming: "当前仅展示本地数据，未能连接区块链节点进行验真",
    };
  }
  if (!jianyan.lianYouxiao) {
    return {
      leixing: "danger",
      wenben: "链完整性异常",
      shuoming: "区块链整链校验未通过，数据可能被篡改",
    };
  }
  if (jianyan.shangLianShu < jianyan.jiluShu) {
    return {
      leixing: "warning",
      wenben: "存在未上链环节",
      shuoming: `${jianyan.jiluShu - jianyan.shangLianShu} 条流转记录未在链上找到对应交易`,
    };
  }
  return {
    leixing: "success",
    wenben: "链上数据一致",
    shuoming: "全部流转记录均已在链上存证，且整链校验通过",
  };
});

async function jiazaiShangpin() {
  try {
    const jieguoShangpin = await huoquShangpin();
    shangpinLiebiao.value = jieguoShangpin.shangpin || [];
    if (!dangqianPici.value && shangpinLiebiao.value.length) {
      dangqianPici.value = shangpinLiebiao.value[0].pici;
      zhixingChaxun();
    }
  } catch (err) {
    ElMessage.error(err.message);
  }
}

async function zhixingChaxun() {
  const pici = String(dangqianPici.value || "").trim();
  if (!pici) return ElMessage.warning("请输入或选择批次号");

  chaxunZhong.value = true;
  lianJiaoyan.value = null;
  danzhengJiaoyan.value = {};
  try {
    jieguo.value = await chaxunSuyuan(pici);
  } catch (err) {
    jieguo.value = null;
    ElMessage.error(err.message);
  } finally {
    chaxunZhong.value = false;
  }
}

async function zhixingJiaoyan() {
  if (!jieguo.value) return;
  jiaoyanZhong.value = true;
  try {
    const jieguoJiaoyan = await jiaoyanSuyuan(jieguo.value.shangpin.pici);
    lianJiaoyan.value = jieguoJiaoyan.jiaoyan;
    const tongguo =
      jieguoJiaoyan.jiaoyan.quanbuShangLian &&
      jieguoJiaoyan.jiaoyan.qianmingQuanbuYouxiao &&
      jieguoJiaoyan.jiaoyan.lianYouxiao;
    if (tongguo) {
      ElMessage.success("全链路校验通过");
    } else {
      ElMessage.warning("校验发现异常，请查看验真详情");
    }
  } catch (err) {
    ElMessage.error(err.message);
  } finally {
    jiaoyanZhong.value = false;
  }
}

async function jiaoyanDanzhengXiang(id) {
  danzhengJiaoyanZhong.value[id] = true;
  try {
    const jieguoDanzheng = await jiaoyanDanzheng(id);
    danzhengJiaoyan.value[id] = jieguoDanzheng.jiaoyan;
    if (jieguoDanzheng.jiaoyan.tongguo) {
      ElMessage.success("单证验真通过");
    } else {
      ElMessage.warning("单证验真未通过");
    }
  } catch (err) {
    ElMessage.error(err.message);
  } finally {
    danzhengJiaoyanZhong.value[id] = false;
  }
}

onMounted(() => {
  jiazaiShangpin();
});
</script>

<style scoped>
.yemian-shuoming {
  margin-top: 4px;
  font-size: 13px;
  color: var(--sy-cizi);
}

.chaxun-kapian :deep(.el-card__body) {
  padding: 16px 18px 12px;
}

.chaxun-hang {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.chaxun-shurukuang {
  flex: 1;
  min-width: 260px;
  max-width: 460px;
}

.chaxun-tishi {
  margin: 8px 0 0;
  font-size: 12px;
  color: var(--sy-qianzi);
}

.jieguo-buju {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 18px;
  align-items: stretch;
}

.shangpin-tou {
  display: flex;
  align-items: baseline;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}

.shangpin-tou h3 {
  font-size: 18px;
  line-height: 1.4;
}

.shangpin-pici {
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--sy-zhu-qian);
  color: var(--sy-zhu);
  font-size: 12px;
}

.shangpin-miaoshu :deep(.el-descriptions__label) {
  width: 88px;
  color: var(--sy-cizi);
}

.yanzhen-kapian :deep(.el-card__body) {
  display: flex;
  flex-direction: column;
  height: calc(100% - 53px);
}

.yanzhen-zhuangtai {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  font-size: 17px;
  line-height: 1.4;
}

.zhuangtai-yuandian {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--sy-qianzi);
}

.zhuangtai-success .zhuangtai-yuandian {
  background: var(--sy-lu);
  animation: sy-donghua-lu 2s var(--sy-tanxing-quxian) infinite;
}

.zhuangtai-warning .zhuangtai-yuandian {
  background: var(--sy-huang);
}

.zhuangtai-danger .zhuangtai-yuandian {
  background: var(--sy-hong);
}

.zhuangtai-success {
  color: #15803d;
}

.zhuangtai-warning {
  color: #b45309;
}

.zhuangtai-danger {
  color: #b91c1c;
}

.yanzhen-shuoming {
  margin: 6px 0 14px;
  font-size: 12.5px;
  color: var(--sy-cizi);
  min-height: 38px;
}

.yanzhen-shuju {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  padding: 12px 14px;
  background: #f7f9fc;
  border: 1px solid var(--sy-biankuang);
  border-radius: 10px;
}

.yanzhen-shuju div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.yanzhen-shuju span {
  font-size: 12px;
  color: var(--sy-cizi);
}

.yanzhen-shuju strong {
  font-size: 19px;
  color: var(--sy-zhuzi);
}

.yanzhen-jieguo {
  margin-top: auto;
  padding-top: 0;
}

.yanzhen-jieguo :deep(.el-alert__content) {
  width: 100%;
}

.jiaoyan-xiangqing {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  font-size: 12px;
  line-height: 1.7;
}

.toubu-fu {
  font-size: 12px;
  color: var(--sy-cizi);
}

.suyuan-shijianxian {
  padding-left: 4px;
}

.suyuan-shijianxian :deep(.el-timeline-item__timestamp) {
  color: var(--sy-cizi);
  font-size: 12px;
}

.jilu-ka {
  border: 1px solid var(--sy-biankuang);
  border-radius: 10px;
  padding: 12px 14px;
  background: #fbfdff;
}

.jilu-tou {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 6px;
}

.jilu-tou strong {
  font-size: 13.5px;
}

.jilu-didian {
  margin-left: auto;
  font-size: 12px;
  color: var(--sy-cizi);
}

.jilu-miaoshu {
  margin: 0 0 8px;
  font-size: 13px;
  line-height: 1.6;
}

.jilu-jiaobiao {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 14px;
  font-size: 12px;
  color: var(--sy-qianzi);
}

.danzheng-lie {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.danzheng-xiang {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 12px 14px;
  border: 1px solid var(--sy-biankuang);
  border-radius: 10px;
  background: #fbfdff;
}

.danzheng-zhuti {
  flex: 1;
  min-width: 0;
}

.danzheng-tou {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.danzheng-tou strong {
  font-size: 13.5px;
}

.danzheng-neirong {
  margin: 6px 0 8px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--sy-zhuzi);
}

.danzheng-jiaoyan {
  margin-top: 10px;
}

@media (max-width: 1180px) {
  .jieguo-buju {
    grid-template-columns: 1fr;
  }
}
</style>
