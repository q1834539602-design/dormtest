<template>
  <el-dialog v-model="visible" title="ログイン" width="420px" @closed="reset">
    <el-form :model="form" label-width="0">
      <el-form-item>
        <el-input v-model="form.username" placeholder="ユーザー名" prefix-icon="User" />
      </el-form-item>
      <el-form-item>
        <el-input v-model="form.password" type="password" placeholder="パスワード" prefix-icon="Lock" show-password />
      </el-form-item>
      <div style="text-align: right; margin-top: 8px;">
        <el-button @click="visible = false">キャンセル</el-button>
        <el-button type="primary" @click="onLogin">ログイン</el-button>
      </div>
    </el-form>
  </el-dialog>
</template>

<script setup>
import { reactive, toRefs, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { login } from '../api/common';
import { useRouter } from 'vue-router';

const props = defineProps({ modelValue: Boolean });
const emit = defineEmits(['update:modelValue','login-success']);

const visible = ref(false);
watch(() => props.modelValue, (v) => { visible.value = v; });

const form = reactive({ username: '', password: '' });
const router = useRouter();

function reset() { form.username = ''; form.password = ''; emit('update:modelValue', false); }

async function onLogin() {
  if (!form.username) { ElMessage.warning('ユーザー名を入力してください'); return; }
  if (!form.password) { ElMessage.warning('パスワードを入力してください'); return; }
  try {
    const data = await login(form.username, form.password);
    localStorage.setItem('dorm_auth_token', data.token);
    localStorage.setItem('dorm_auth_user', data.user.username);
    ElMessage.success(`ようこそ、${data.user.username} さん`);
    emit('login-success', data.user);
    emit('update:modelValue', false);
    router.push('/');
  } catch (e) {
    ElMessage.error(e.message || 'ログイン失敗');
  }
}
</script>

<style scoped>
.el-dialog__body { padding-top: 12px; }
</style>
