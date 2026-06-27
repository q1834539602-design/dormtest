<template>
  <div>
    <el-page-header content="寮管理" />

    <!-- 検索バー -->
    <el-card style="margin-top: 20px;">
      <template #header>
        <span>検索</span>
        <el-button type="primary" size="small" style="float:right" @click="openAdd">新規登録</el-button>
      </template>
      <el-form :inline="true">
        <el-form-item label="キーワード">
          <el-input v-model="searchKeyword" placeholder="名称・住所" clearable style="width:200px" />
        </el-form-item>
        <el-form-item label="種別">
          <el-select v-model="searchType" placeholder="すべて" clearable style="width:120px">
            <el-option label="男性寮" value="male" />
            <el-option label="女性寮" value="female" />
          </el-select>
        </el-form-item>
        <el-form-item label="地域">
          <el-select v-model="searchRegion" placeholder="すべて" clearable style="width:120px">
            <el-option label="東京" value="東京" />
            <el-option label="大阪" value="大阪" />
            <el-option label="名古屋" value="名古屋" />
            <el-option label="その他" value="その他" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="doSearch">検索</el-button>
          <el-button @click="resetSearch">リセット</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 一覧テーブル -->
    <el-card style="margin-top: 20px;">
      <el-table :data="filteredDorms" style="width: 100%;" v-loading="loading">
        <el-table-column type="index" label="No." width="60" />
        <el-table-column prop="name" label="名称" min-width="130" />
        <el-table-column prop="address" label="住所" min-width="160" />
        <el-table-column label="寮種別" width="90">
          <template #default="{ row }">
            <el-tag :type="row.type==='male'?'primary':'danger'" size="small">
              {{ row.type==='male'?'男性寮':'女性寮' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="地域" width="80">
          <template #default="{ row }">{{ row.region || '-' }}</template>
        </el-table-column>
        <el-table-column label="間取り" width="80">
          <template #default="{ row }">{{ row.layout || '-' }}</template>
        </el-table-column>
        <el-table-column label="責任者" width="100">
          <template #default="{ row }">
            <span v-if="row.managerId">★ {{ managerName(row.managerId) }}</span>
            <span v-else style="color:#c0c4cc">-</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="info" @click="selectDorm(row)">詳細</el-button>
            <el-button size="small" type="primary" @click="editDorm(row)">編集</el-button>
            <el-button size="small" type="danger" @click="removeDorm(row.id)">削除</el-button>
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
          background
          small />
      </div>

      <el-card v-if="selectedDorm" style="margin-top: 20px;">
        <template #header><span>寮詳細</span></template>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="寮名称">{{ selectedDorm.name }}</el-descriptions-item>
          <el-descriptions-item label="住所">{{ selectedDorm.address }}</el-descriptions-item>
          <el-descriptions-item label="寮種別">{{ selectedDorm.type === 'male' ? '男性寮' : '女性寮' }}</el-descriptions-item>
          <el-descriptions-item label="地域">{{ selectedDorm.region || '-' }}</el-descriptions-item>
          <el-descriptions-item label="間取り">{{ selectedDorm.layout || '-' }}</el-descriptions-item>
          <el-descriptions-item label="責任者">{{ selectedDorm.managerId ? '★ ' + managerName(selectedDorm.managerId) : '未設定' }}</el-descriptions-item>
          <el-descriptions-item label="備考">{{ selectedDorm.notes || '-' }}</el-descriptions-item>
          <el-descriptions-item label="部屋数">{{ dormRoomCount }}</el-descriptions-item>
        </el-descriptions>
      </el-card>
    </el-card>

    <!-- 登録・編集ポップアップ -->
    <el-dialog v-model="dialogVisible" :title="isEditing?'寮編集':'寮登録'" width="560px" @closed="resetForm">
      <el-form :model="form" label-width="100px">
        <el-form-item label="寮名称" required>
          <el-input v-model="form.name" placeholder="例：東京第一寮" />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="寮種別" required>
              <el-select v-model="form.type" placeholder="選択" style="width:100%" :disabled="isEditing">
                <el-option label="男性寮" value="male" />
                <el-option label="女性寮" value="female" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="地域" required>
              <el-select v-model="form.region" placeholder="選択" style="width:100%">
                <el-option label="東京" value="東京" />
                <el-option label="大阪" value="大阪" />
                <el-option label="名古屋" value="名古屋" />
                <el-option label="その他" value="その他" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="住所" required>
          <el-input v-model="form.address" placeholder="例：東京都新宿区..." />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="間取り">
              <el-input v-model="form.layout" placeholder="例：3DK" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="責任者">
              <el-select v-model="form.managerId" placeholder="選択（任意）" clearable style="width:100%">
                <el-option v-for="e in store.employees" :key="e.id" :label="e.name" :value="e.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="備考">
          <el-input v-model="form.notes" placeholder="備考" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible=false">キャンセル</el-button>
        <el-button type="primary" @click="onSubmit">{{ isEditing?'更新':'登録' }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useAppStore } from '../store';

const store = useAppStore();
const loading = ref(false);
const dialogVisible = ref(false);
const isEditing = ref(false);
const editingId = ref(null);

const searchKeyword = ref('');
const searchType = ref('');
const searchRegion = ref('');
const appliedKeyword = ref('');
const appliedType = ref('');
const appliedRegion = ref('');

const defaultForm = { name: '', address: '', type: 'male', region: '東京', layout: '', managerId: null, notes: '' };
const form = reactive({ ...defaultForm });
const selectedDorm = ref(null);
const pagination = reactive({ page: 1, size: 20, total: 0 });

// フィルター済み全件
const allFilteredDorms = computed(() => {
  let list = store.activeDorms.filter(d => d.type === 'male' || d.type === 'female');
  if (appliedKeyword.value) {
    const kw = appliedKeyword.value.toLowerCase();
    list = list.filter(d => (d.name||'').toLowerCase().includes(kw) || (d.address||'').toLowerCase().includes(kw));
  }
  if (appliedType.value) list = list.filter(d => d.type === appliedType.value);
  if (appliedRegion.value) list = list.filter(d => d.region === appliedRegion.value);
  return list;
});

// ページング適用
const filteredDorms = computed(() => {
  const all = allFilteredDorms.value;
  pagination.total = all.length;
  const start = (pagination.page - 1) * pagination.size;
  return all.slice(start, start + pagination.size);
});

function doSearch() {
  appliedKeyword.value = searchKeyword.value;
  appliedType.value = searchType.value;
  appliedRegion.value = searchRegion.value;
  pagination.page = 1;
}
function resetSearch() {
  searchKeyword.value = ''; searchType.value = ''; searchRegion.value = '';
  appliedKeyword.value = ''; appliedType.value = ''; appliedRegion.value = '';
  pagination.page = 1;
}

const dormRoomCount = computed(() => {
  if (!selectedDorm.value) return 0;
  return store.rooms.filter(r => r.dormId === selectedDorm.value.id).length;
});

function managerName(id) {
  const e = store.employees.find(x => x.id === id);
  return e ? e.name : '不明';
}

async function loadData() { loading.value = true; try { await store.fetchAll(); } catch(e){} loading.value = false; }

function selectDorm(row) { selectedDorm.value = row; }

function openAdd() {
  isEditing.value = false; editingId.value = null;
  Object.assign(form, { ...defaultForm });
  dialogVisible.value = true;
}
function editDorm(row) {
  isEditing.value = true; editingId.value = row.id;
  form.name = row.name; form.address = row.address;
  form.type = row.type; form.region = row.region || '東京';
  form.layout = row.layout || ''; form.managerId = row.managerId || null;
  form.notes = row.notes || '';
  dialogVisible.value = true;
}
function resetForm() {
  Object.assign(form, { ...defaultForm });
  isEditing.value = false; editingId.value = null;
}

async function onSubmit() {
  if (!form.name || !form.address || !form.region) { ElMessage.warning('寮名称・住所・地域は必須です'); return; }
  const payload = {
    name: form.name, address: form.address, type: form.type,
    region: form.region, layout: form.layout,
    managerId: form.managerId || null, notes: form.notes
  };
  if (isEditing.value) {
    await store.updateDorm(editingId.value, payload);
    ElMessage.success('寮情報を更新しました');
  } else {
    await store.addDorm(payload);
    ElMessage.success('寮を登録しました');
  }
  dialogVisible.value = false;
  await loadData();
}

async function removeDorm(id) {
  try {
    await ElMessageBox.confirm('この寮を削除しますか？（論理削除）', '確認', { confirmButtonText:'削除', cancelButtonText:'キャンセル', type:'warning' });
    await store.removeDorm(id);
    ElMessage.success('寮を削除しました');
    await loadData();
  } catch(e) {}
}

onMounted(() => loadData());
</script>

