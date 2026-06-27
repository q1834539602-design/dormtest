<template>
  <div>
    <el-page-header content="システム設定" />

    <el-row :gutter="20">
      <!-- 寮費設定 -->
      <el-col :span="12">
        <el-card style="margin-top: 20px;">
          <template #header><span>寮費設定</span></template>
          <el-form label-width="160px">
            <el-form-item label="1日あたり単価 (¥)">
              <el-input-number v-model="store.settings.unitPrice" :min="0" :step="100" style="width:200px" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveSetting('unitPrice', store.settings.unitPrice)">保存</el-button>
            </el-form-item>
          </el-form>
          <el-divider />
          <div style="color:#909399;font-size:13px;line-height:1.8">
            <p>計算式：利用日数 × 単価 = 寮費</p>
            <p>利用日数 = 退寮日 - 入寮日 + 1</p>
          </div>
        </el-card>
      </el-col>

      <!-- 警告設定 -->
      <el-col :span="12">
        <el-card style="margin-top: 20px;">
          <template #header><span>警告設定</span></template>
          <el-form label-width="160px">
            <el-form-item label="退寮警告日数">
              <el-input-number v-model="store.settings.warningDays" :min="1" :max="90" style="width:200px" />
              <span style="margin-left:8px;color:#909399">日前</span>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveSetting('warningDays', store.settings.warningDays)">保存</el-button>
            </el-form-item>
          </el-form>
          <el-divider />
          <div style="color:#909399;font-size:13px;line-height:1.8">
            <p>退寮日 - 現在日 &lt;= {{ store.settings.warningDays }}日 で警告表示</p>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- CSVインポート -->
    <el-card style="margin-top: 20px;">
      <template #header><span>CSVインポート</span></template>
      <el-upload drag action="" :auto-upload="false" :on-change="handleImport" accept=".csv">
        <el-icon class="el-icon--upload" :size="40"><UploadFilled /></el-icon>
        <div class="el-upload__text">CSVファイルをドラッグするか、<em>クリックして選択</em></div>
        <template #tip>
          <div class="el-upload__tip" style="color:#909399">
            対象データ：寮マスタ、部屋情報、入居履歴、社員情報
          </div>
        </template>
      </el-upload>
    </el-card>

    <!-- システムパラメータ -->
    <el-card style="margin-top: 20px;">
      <template #header><span>システムパラメータ</span></template>
      <el-table :data="systemParams" style="width:100%">
        <el-table-column prop="key" label="パラメータ" width="200" />
        <el-table-column prop="value" label="値" width="160" />
        <el-table-column prop="description" label="説明" />
      </el-table>
    </el-card>

    <!-- システム情報 -->
    <el-card style="margin-top: 20px;">
      <template #header><span>システム情報</span></template>
      <el-descriptions :column="2" border size="small">
        <el-descriptions-item label="寮数">{{ store.dormCount }} 戸</el-descriptions-item>
        <el-descriptions-item label="部屋数">{{ store.roomCount }} 室</el-descriptions-item>
        <el-descriptions-item label="社員数">{{ store.employeeCount }} 名</el-descriptions-item>
        <el-descriptions-item label="入居履歴">{{ store.residenceHistories.length }} 件</el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { ElMessage } from 'element-plus';
import { UploadFilled } from '@element-plus/icons-vue';
import { useAppStore } from '../store';
import * as commonApi from '../api/common';

const store = useAppStore();

// システムパラメータ一覧
const systemParams = computed(() => [
  { key: 'unitPrice', value: `¥${store.settings.unitPrice?.toLocaleString()}/日`, description: '寮費1日あたり単価' },
  { key: 'warningDays', value: `${store.settings.warningDays}日`, description: '退寮警告表示までの日数' },
]);

async function saveSetting(key, value) {
  try {
    await store.updateSetting(key, value);
    ElMessage.success(`${key === 'unitPrice' ? '単価' : '警告日数'}を保存しました`);
  } catch (e) {
    ElMessage.error(e.message || '保存失敗');
  }
}

async function handleImport(uploadFile) {
  const file = uploadFile.raw;
  if (!file) return;
  const formData = new FormData();
  formData.append('file', file);
  try {
    ElMessage.info('インポート中...');
    await commonApi.importCsv(formData);
    ElMessage.success('インポート完了');
    await store.fetchAll();
  } catch (e) {
    ElMessage.error(e.message || 'インポート失敗');
  }
}
</script>
