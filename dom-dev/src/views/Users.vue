<template>
  <div>
    <el-page-header content="社員管理" />

    <!-- 検索バー -->
    <el-card style="margin-top: 20px;">
      <template #header>
        <span>検索</span>
        <el-button type="primary" size="small" style="float:right" @click="openAdd">新規登録</el-button>
      </template>
      <el-form :inline="true">
        <el-form-item label="氏名">
          <el-input v-model="searchKeyword" placeholder="部分一致" clearable style="width:180px" />
        </el-form-item>
        <el-form-item label="区分">
          <el-select v-model="searchType" placeholder="すべて" clearable style="width:150px">
            <el-option label="日本社員" value="japanese" />
            <el-option label="中国出張社員" value="chinese" />
          </el-select>
        </el-form-item>
        <el-form-item label="所属">
          <el-select v-model="searchDept" placeholder="すべて" clearable style="width:150px">
            <el-option v-for="d in store.departments" :key="d.id" :label="d.name" :value="d.id" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="doSearch">検索</el-button>
          <el-button @click="resetSearch">リセット</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 社員一覧 -->
    <el-card style="margin-top: 20px;">
      <el-table :data="filteredEmployees" style="width: 100%;" v-loading="loading">
        <el-table-column type="index" label="No." width="60" />
        <el-table-column prop="name" label="氏名" min-width="120" />
        <el-table-column label="性別" width="70">
          <template #default="{ row }">{{ row.gender === 'male' ? '男性' : '女性' }}</template>
        </el-table-column>
        <el-table-column label="区分" width="130">
          <template #default="{ row }">
            <el-tag v-if="row.employeeType === 'japanese'" type="primary" size="small">日本社員</el-tag>
            <el-tag v-else type="warning" size="small">中国出張社員</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="所属" width="130">
          <template #default="{ row }">{{ deptName(row.departmentId) }}</template>
        </el-table-column>
        <el-table-column label="初回入寮日" width="140">
          <template #default="{ row }">
            <span v-if="row.firstDormUseDate">{{ row.firstDormUseDate }}</span>
            <span v-else style="color:#c0c4cc">-</span>
          </template>
        </el-table-column>
        <el-table-column label="長期利用" width="90">
          <template #default="{ row }">
            <el-tag v-if="isLongTerm(row)" type="danger" size="small">3年超</el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="editEmployee(row)">編集</el-button>
            <el-button size="small" type="danger" @click="removeEmployee(row.id)">削除</el-button>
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

    <!-- 登録・編集ポップアップ -->
    <el-dialog v-model="dialogVisible" :title="isEditing ? '社員編集' : '社員登録'" width="600px" @closed="resetForm">
      <el-form :model="form" label-width="110px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="氏名" required>
              <el-input v-model="form.name" placeholder="例：山田太郎" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="性別" required>
              <el-select v-model="form.gender" placeholder="選択" style="width:100%">
                <el-option label="男性" value="male" />
                <el-option label="女性" value="female" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="社員区分" required>
              <el-select v-model="form.employeeType" placeholder="選択" style="width:100%" @change="onTypeChange">
                <el-option label="日本社員" value="japanese" />
                <el-option label="中国出張社員" value="chinese" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属">
              <el-select v-model="form.departmentId" placeholder="選択" clearable style="width:100%">
                <el-option v-for="d in store.departments" :key="d.id" :label="d.name" :value="d.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="電話番号">
              <el-input v-model="form.phone" placeholder="任意" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="メール">
              <el-input v-model="form.email" placeholder="任意" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="初回入寮日">
          <el-date-picker v-model="form.firstDormUseDate" type="date" style="width:100%"
            placeholder="日本社員のみ（初めて寮を使用した日）"
            :disabled="form.employeeType !== 'japanese'" />
        </el-form-item>
        <el-form-item label="備考">
          <el-input v-model="form.notes" type="textarea" :rows="2" />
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
const searchDept = ref('');
const appliedKeyword = ref('');
const appliedType = ref('');
const appliedDept = ref('');
const editingVersion = ref(null);

const form = reactive({
  name: '', gender: 'male', employeeType: 'japanese',
  departmentId: null, phone: '', email: '',
  firstDormUseDate: null, notes: ''
});

const pagination = reactive({ page: 1, size: 20, total: 0 });

const allFilteredEmployees = computed(() => {
  let list = store.employees;
  if (appliedKeyword.value) {
    const kw = appliedKeyword.value.toLowerCase();
    list = list.filter(e => (e.name||'').toLowerCase().includes(kw));
  }
  if (appliedType.value) list = list.filter(e => e.employeeType === appliedType.value);
  if (appliedDept.value) list = list.filter(e => e.departmentId === appliedDept.value);
  return list;
});

// ページング適用
const filteredEmployees = computed(() => {
  const all = allFilteredEmployees.value;
  pagination.total = all.length;
  const start = (pagination.page - 1) * pagination.size;
  return all.slice(start, start + pagination.size);
});

function deptName(id) {
  if (!id) return '-';
  const d = store.departments.find(x => x.id === id);
  return d ? d.name : '-';
}

function isLongTerm(row) {
  if (!row.firstDormUseDate || row.employeeType !== 'japanese') return false;
  const first = new Date(row.firstDormUseDate);
  const years = (new Date() - first) / (365.25 * 24 * 60 * 60 * 1000);
  return years >= 3;
}

function onTypeChange() {
  if (form.employeeType !== 'japanese') {
    form.firstDormUseDate = null;
  }
}

function doSearch() {
  appliedKeyword.value = searchKeyword.value;
  appliedType.value = searchType.value;
  appliedDept.value = searchDept.value;
  pagination.page = 1;
}
function resetSearch() {
  searchKeyword.value = ''; searchType.value = ''; searchDept.value = '';
  appliedKeyword.value = ''; appliedType.value = ''; appliedDept.value = '';
  pagination.page = 1;
}

async function loadData() { loading.value = true; try { await store.fetchAll(); } catch(e){} loading.value = false; }

function openAdd() {
  isEditing.value = false; editingId.value = null;
  Object.assign(form, { name:'', gender:'male', employeeType:'japanese', departmentId:null, phone:'', email:'', firstDormUseDate:null, notes:'' });
  dialogVisible.value = true;
}
function editEmployee(row) {
  isEditing.value = true; editingId.value = row.id;
  editingVersion.value = row.version || 0;
  Object.assign(form, {
    name: row.name, gender: row.gender, employeeType: row.employeeType,
    departmentId: row.departmentId || null, phone: row.phone || '', email: row.email || '',
    firstDormUseDate: row.firstDormUseDate || null, notes: row.notes || ''
  });
  dialogVisible.value = true;
}
function resetForm() {
  Object.assign(form, { name:'', gender:'male', employeeType:'japanese', departmentId:null, phone:'', email:'', firstDormUseDate:null, notes:'' });
  isEditing.value = false; editingId.value = null; editingVersion.value = null;
}

async function onSubmit() {
  if (!form.name) { ElMessage.warning('氏名は必須です'); return; }
  const payload = {
    name: form.name, gender: form.gender, employeeType: form.employeeType,
    departmentId: form.departmentId || null, phone: form.phone || null,
    email: form.email || null,
    firstDormUseDate: form.firstDormUseDate ? (form.firstDormUseDate instanceof Date ? form.firstDormUseDate.toISOString().slice(0,10) : form.firstDormUseDate) : null,
    notes: form.notes || null
  };
  try {
    if (isEditing.value) {
      await store.updateEmployee(editingId.value, { ...payload, version: editingVersion.value || 0 });
      ElMessage.success('社員情報を更新しました');
    } else {
      await store.addEmployee(payload);
      ElMessage.success('社員を登録しました');
    }
    dialogVisible.value = false;
    await loadData();
  } catch (e) {
    ElMessage.error(e.message || '登録失敗');
  }
}

async function removeEmployee(id) {
  try {
    await ElMessageBox.confirm('この社員を削除しますか？', '確認', { type:'warning' });
    await store.removeEmployee(id);
    ElMessage.success('削除しました');
    await loadData();
  } catch(e) {}
}

</script>
