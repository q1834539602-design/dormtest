import { defineStore } from 'pinia';
import * as dormApi from '../api/dorm';
import * as roomApi from '../api/room';
import * as empApi from '../api/users';
import * as histApi from '../api/checkin';
import * as feeApi from '../api/checkout';
import * as commonApi from '../api/common';

export const useAppStore = defineStore('app', {
  state: () => ({
    // マスタデータ
    dorms: [],
    rooms: [],
    employees: [],
    departments: [],
    // 業務データ
    residenceHistories: [],
    fees: [],
    // カレンダー表示用
    calendarData: [],
    // 設定
    settings: { warningDays: 14, unitPrice: 1200 },
    // 状態
    loading: false,
    currentYear: new Date().getFullYear(),
    currentMonth: new Date().getMonth() + 1,
    selectedRegion: '',
  }),

  actions: {
    // ==================== 全データ読み込み ====================
    async fetchAll() {
      this.loading = true;
      try {
        const [dorms, rooms, employees, departments, histories, fees] = await Promise.all([
          dormApi.getDorms({ pageSize: 200 }).catch(() => ({ items: [] })),
          roomApi.getRooms({ pageSize: 200 }).catch(() => ({ items: [] })),
          empApi.getEmployees({ pageSize: 200 }).catch(() => ({ items: [] })),
          commonApi.getDepartments().catch(() => []),
          histApi.getHistories({ pageSize: 200 }).catch(() => ({ items: [] })),
          feeApi.getFees({ pageSize: 200 }).catch(() => ({ items: [] })),
        ]);
        this.dorms = dorms?.items || dorms || [];
        this.rooms = rooms?.items || rooms || [];
        this.employees = employees?.items || employees || [];
        this.departments = departments || [];
        this.residenceHistories = histories?.items || histories || [];
        this.fees = fees?.items || fees || [];
      } catch (e) {
        console.error('データ読み込み失敗:', e);
      } finally {
        this.loading = false;
      }
    },

    // ==================== カレンダーデータ取得 ====================
    async fetchCalendar(year, month, region) {
      try {
        const data = await commonApi.getCalendarData({ year, month, region });
        this.calendarData = data?.items || data || [];
        this.currentYear = year;
        this.currentMonth = month;
        this.selectedRegion = region || '';
      } catch (e) {
        console.error('カレンダーデータ取得失敗:', e);
        this.calendarData = [];
      }
    },

    // ==================== 寮管理 ====================
    async addDorm(payload) { await dormApi.addDorm(payload); await this.fetchAll(); },
    async updateDorm(id, payload) { await dormApi.updateDorm(id, payload); await this.fetchAll(); },
    async removeDorm(id) { await dormApi.removeDorm(id); await this.fetchAll(); },

    // ==================== 部屋管理 ====================
    async addRoom(payload) { await roomApi.addRoom(payload); await this.fetchAll(); },
    async updateRoom(id, payload) { await roomApi.updateRoom(id, payload); await this.fetchAll(); },
    async removeRoom(id) { await roomApi.removeRoom(id); await this.fetchAll(); },

    // ==================== 社員管理 ====================
    async addEmployee(payload) { await empApi.addEmployee(payload); await this.fetchAll(); },
    async updateEmployee(id, payload) { await empApi.updateEmployee(id, payload); await this.fetchAll(); },
    async removeEmployee(id) { await empApi.removeEmployee(id); await this.fetchAll(); },

    // ==================== 入居履歴管理 ====================
    async addHistory(payload) { await histApi.addHistory(payload); await this.fetchAll(); },
    async updateHistory(id, payload) { await histApi.updateHistory(id, payload); await this.fetchAll(); },
    async removeHistory(id) { await histApi.removeHistory(id); await this.fetchAll(); },

    // ==================== 寮費管理 ====================
    async calcFee(payload) {
      const result = await feeApi.calcFee(payload);
      await this.fetchAll();
      return result;
    },
    async exportFees(params) {
      return await feeApi.exportFees(params);
    },

    // ==================== 設定 ====================
    async updateSetting(key, value) {
      this.settings[key] = value;
      await commonApi.updateSettings({ [key]: value });
    },
  },

  getters: {
    // 有効な寮
    activeDorms: (state) => state.dorms || [],
    // 有効な部屋
    activeRooms: (state) => state.rooms || [],
    // 寮数
    dormCount: (state) => (state.dorms || []).length,
    // 部屋数
    roomCount: (state) => (state.rooms || []).length,
    // 社員数
    employeeCount: (state) => (state.employees || []).length,
    // 入居中件数
    activeHistoryCount: (state) => (state.residenceHistories || []).filter(h => !h.moveOutDate || new Date(h.moveOutDate) >= new Date()).length,
    // 入居履歴に基づく占有部屋ID一覧
    occupiedRoomIds: (state) => {
      const now = new Date();
      return (state.residenceHistories || [])
        .filter(h => {
          const moveIn = new Date(h.moveInDate);
          const moveOut = h.moveOutDate ? new Date(h.moveOutDate) : new Date('9999-12-31');
          return moveIn <= now && moveOut >= now;
        })
        .map(h => h.roomId);
    },
    // 社員名取得用
    employeeName: (state) => (id) => {
      const e = (state.employees || []).find(x => x.id === id);
      return e ? e.name : '不明';
    },
    // 寮名取得用
    dormName: (state) => (id) => {
      const d = (state.dorms || []).find(x => x.id === id);
      return d ? d.name : '不明';
    },
    // 部屋名取得用
    roomName: (state) => (id) => {
      const r = (state.rooms || []).find(x => x.id === id);
      return r ? r.name : '不明';
    },
    // 部屋の所属寮名
    roomDormName: (state) => (roomId) => {
      const r = (state.rooms || []).find(x => x.id === roomId);
      if (!r) return '不明';
      const d = (state.dorms || []).find(x => x.id === r.dormId);
      return d ? d.name : '不明';
    },
  },
});

