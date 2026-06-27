<template>
  <div>
    <el-page-header content="退寮処理" />
    <el-alert title="退寮処理は「入居履歴管理」ページで行います" type="info" show-icon :closable="false" style="margin-top:20px">
      <template #default>
        <p>入居履歴一覧から該当レコードの「退寮」ボタンをクリックして退寮処理を行ってください。</p>
        <el-button type="primary" style="margin-top:8px" @click="$router.push('/histories')">入居履歴管理へ</el-button>
      </template>
    </el-alert>

    <!-- 現在入居中の一覧（クイック退寮用） -->
    <el-card style="margin-top: 20px;">
      <template #header><span>現在入居中の社員</span></template>
      <el-table :data="activeHistories" v-loading="loading">
        <el-table-column type="index" label="No." width="60" />
        <el-table-column label="入居者" width="120"><template #default="{ row }">{{ store.employeeName(row.employeeId) }}</template></el-table-column>
        <el-table-column label="寮" width="130"><template #default="{ row }">{{ store.dormName(row.dormId) }}</template></el-table-column>
        <el-table-column label="部屋" width="100"><template #default="{ row }">{{ store.roomName(row.roomId) }}</template></el-table-column>
        <el-table-column prop="moveInDate" label="入寮日" width="120" />
        <el-table-column label="退寮予定" width="120">
          <template #default="{ row }">{{ row.moveOutDate || '無期限' }}</template>
        </el-table-column>
        <el-table-column label="警告" width="80">
          <template #default="{ row }">
            <el-tag v-if="isWarning(row)" type="danger" size="small">要対応</el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="warning" @click="quickCheckout(row)">退寮処理</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useAppStore } from '../store';

const store = useAppStore();
const loading = ref(false);

// 現在入居中（退寮日がNULL or 未来）
const activeHistories = computed(() => {
  const now = new Date();
  return store.residenceHistories.filter(h => {
    const moveOut = h.moveOutDate ? new Date(h.moveOutDate) : new Date('9999-12-31');
    return moveOut >= now;
  });
});

// 退寮警告（デフォルト14日以内）
function isWarning(row) {
  if (!row.moveOutDate) return false;
  const diff = (new Date(row.moveOutDate) - new Date()) / (1000 * 60 * 60 * 24);
  return diff <= 14;
}

async function quickCheckout(row) {
  try {
    const { value } = await ElMessageBox.prompt(
      `「${store.employeeName(row.employeeId)}」の退寮日を入力してください`,
      '退寮処理',
      {
        inputPattern: /^\d{4}-\d{2}-\d{2}$/,
        inputErrorMessage: '形式: YYYY-MM-DD',
        confirmButtonText: '退寮確定',
        cancelButtonText: 'キャンセル'
      }
    );
    if (value) {
      await store.updateHistory(row.id, {
        moveOutDate: value,
        moveOutReason: '',
        version: row.version || 0
      });
      ElMessage.success(`退寮処理完了（${value}）`);
      await loadData();
    }
  } catch (e) {
    // キャンセル
  }
}

async function loadData() {
  loading.value = true;
  try { await store.fetchAll(); } catch(e) {}
  loading.value = false;
}

onMounted(() => loadData());
</script>
