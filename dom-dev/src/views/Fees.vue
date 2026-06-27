<template>
  <div>
    <el-page-header content="寮費管理" />
    <el-card style="margin-top: 20px;">
      <el-form :inline="true">
        <el-form-item label="対象年月">
          <el-date-picker v-model="targetMonth" type="month" value-format="yyyy-MM" placeholder="選択" style="width:170px" />
        </el-form-item>
        <el-form-item label="寮">
          <el-select v-model="searchDormId" placeholder="すべて" clearable style="width:150px">
            <el-option v-for="d in store.dorms" :key="d.id" :label="d.name" :value="d.id" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="doSearch">検索</el-button>
          <el-button @click="resetSearch">リセット</el-button>
        </el-form-item>
        <el-form-item>
          <el-button type="success" @click="calcFees">寮費計算</el-button>
        </el-form-item>
        <el-form-item>
          <el-button @click="exportCsv">CSV出力</el-button>
        </el-form-item>
      </el-form>
      <div style="color:#909399;margin-top:8px">
        単価: <strong>¥{{ store.settings.unitPrice?.toLocaleString() }}/日</strong>
        <span style="margin-left:20px;">表示中合計: <strong>¥{{ displayedTotal.toLocaleString() }}</strong></span>
      </div>
    </el-card>

    <el-card style="margin-top: 20px;">
      <el-table :data="filteredFees" v-loading="loading">
        <el-table-column type="index" label="No." width="60" />
        <el-table-column label="入居者" width="120"><template #default="{ row }">{{ store.employeeName(row.employeeId) }}</template></el-table-column>
        <el-table-column label="寮" width="130"><template #default="{ row }">{{ store.dormName(row.dormId) }}</template></el-table-column>
        <el-table-column label="部屋" width="100"><template #default="{ row }">{{ store.roomName(row.roomId) }}</template></el-table-column>
        <el-table-column label="対象年月" width="100"><template #default="{ row }">{{ row.targetYear }}/{{ String(row.targetMonth).padStart(2,'0') }}</template></el-table-column>
        <el-table-column label="利用日数" width="90"><template #default="{ row }">{{ row.daysUsed }} 日</template></el-table-column>
        <el-table-column label="単価" width="90"><template #default="{ row }">¥{{ row.unitPrice?.toLocaleString() }}</template></el-table-column>
        <el-table-column label="金額" width="120"><template #default="{ row }">¥{{ row.amount?.toLocaleString() }}</template></el-table-column>
        <el-table-column label="状態" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.status==='confirmed'" type="success" size="small">確定</el-tag>
            <el-tag v-else type="warning" size="small">仮計算</el-tag>
          </template>
        </el-table-column>
      </el-table>

      <!-- ページング -->
      <div style="display:flex;justify-content:flex-end;margin-top:16px">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next"
          background size="small" />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { useAppStore } from '../store';

const store = useAppStore();
const loading = ref(false);
const targetMonth = ref('');
const searchDormId = ref('');
const appliedDormId = ref('');
const appliedYear = ref(null);
const appliedMonth = ref(null);

const pagination = reactive({ page: 1, size: 20, total: 0 });

const allFilteredFees = computed(() => {
  let list = store.fees;
  if (appliedDormId.value) list = list.filter(f => f.dormId === appliedDormId.value);
  if (appliedYear.value) list = list.filter(f => f.targetYear === appliedYear.value);
  if (appliedMonth.value) list = list.filter(f => f.targetMonth === appliedMonth.value);
  return list;
});

const filteredFees = computed(() => {
  const all = allFilteredFees.value;
  pagination.total = all.length;
  const start = (pagination.page - 1) * pagination.size;
  return all.slice(start, start + pagination.size);
});

const displayedTotal = computed(() => {
  return filteredFees.value.reduce((sum, f) => sum + (f.amount || 0), 0);
});

function doSearch() {
  appliedDormId.value = searchDormId.value;
  if (targetMonth.value) {
    const parts = targetMonth.value.split('-');
    appliedYear.value = parseInt(parts[0]);
    appliedMonth.value = parseInt(parts[1]);
  } else {
    appliedYear.value = null;
    appliedMonth.value = null;
  }
  pagination.page = 1;
}

function resetSearch() {
  targetMonth.value = '';
  searchDormId.value = '';
  appliedDormId.value = '';
  appliedYear.value = null;
  appliedMonth.value = null;
  pagination.page = 1;
}

async function calcFees() {
  if (!targetMonth.value) { ElMessage.warning('対象年月を選択してください'); return; }
  const parts = targetMonth.value.split('-');
  const year = parseInt(parts[0]);
  const month = parseInt(parts[1]);
  try {
    const result = await store.calcFee({ year, month });
    ElMessage.success('寮費を計算しました');
    await loadData();
  } catch (e) {
    ElMessage.error(e.message || '計算失敗');
  }
}

async function loadData() {
  loading.value = true;
  try { await store.fetchAll(); } catch(e) {}
  // 初期表示用に年月設定
  if (!appliedYear.value) {
    const now = new Date();
    appliedYear.value = now.getFullYear();
    appliedMonth.value = now.getMonth() + 1;
  }
  loading.value = false;
}

function exportCsv() {
  const rows = allFilteredFees.value.map((row, i) => ({
    No: i + 1,
    入居者: store.employeeName(row.employeeId),
    寮: store.dormName(row.dormId),
    部屋: store.roomName(row.roomId),
    対象年月: `${row.targetYear}/${String(row.targetMonth).padStart(2,'0')}`,
    利用日数: row.daysUsed,
    単価: row.unitPrice,
    金額: row.amount,
    状態: row.status === 'confirmed' ? '確定' : '仮計算'
  }));
  if (!rows.length) { ElMessage.warning('出力するデータがありません'); return; }
  const header = Object.keys(rows[0]);
  const csv = [header.join(','), ...rows.map(r => header.map(k => `"${String(r[k]||'')}"`).join(','))].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `寮費_${appliedYear.value}_${String(appliedMonth.value).padStart(2,'0')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

onMounted(() => loadData());
</script>
