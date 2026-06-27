# バックエンド機能一覧 (func_server.md)

> **生成日：2026-06-26** | **自動生成**

## Constants

```
package com.dorm.management.constant;

/**
 * システム定数クラス（v2.0）
 * 固定文字列・状態コード・メッセージを一元管理
...
```

| 定数名 | 値 |
|--------|-----|
| ERROR_SUCCESS | 0 |
| ERROR_BAD_REQUEST | 400 |
| ERROR_UNAUTHORIZED | 401 |
| ERROR_FORBIDDEN | 403 |
| ERROR_NOT_FOUND | 404 |
| ERROR_CONFLICT | 409 |
| ERROR_SERVER | 500 |
| DEFAULT_PAGE | 1 |
| DEFAULT_PAGE_SIZE | 20 |
| DORM_TYPE_MALE | "male" |
| DORM_TYPE_FEMALE | "female" |
| EMPLOYEE_TYPE_JAPANESE | "japanese" |
| EMPLOYEE_TYPE_CHINESE | "chinese" |
| FEE_STATUS_PROVISIONAL | "provisional" |
| FEE_STATUS_CONFIRMED | "confirmed" |
| ACTION_CREATE | "CREATE" |
| ACTION_UPDATE | "UPDATE" |
| ACTION_DELETE | "DELETE" |
| MSG_PARAM_ERROR | "パラメータが不正です" |
| MSG_NOT_FOUND | "リソースが見つかりません" |
| MSG_GENDER_MISMATCH | "入居者の性別と寮種別が一致しません" |
| MSG_ROOM_CONFLICT | "指定期間ですでに入居中です" |
| MSG_ROOM_NAME_DUP | "部屋名称が重複しています" |
| MSG_UNAUTHORIZED | "認証失敗" |
| MSG_LOGIN_FAILED | "ユーザー名またはパスワードが違います" |
| DEFAULT_UNIT_PRICE | 1200 |
| DEFAULT_WARNING_DAYS | 14 |
| DEMO_USERNAME | "admin" |
| DEMO_PASSWORD | "admin123" |
| DEMO_USER_ID | 1L |

## コントローラー層 (Controller)

### AuthController.java

**Base URL:** /api/auth

| HTTP | パス | メソッド |
|------|------|----------|
| POST | /api/auth/login | login |

### CalendarController.java

**Base URL:** /api/calendar

| HTTP | パス | メソッド |
|------|------|----------|

### DepartmentController.java

**Base URL:** /api/departments

| HTTP | パス | メソッド |
|------|------|----------|
| GET | /api/departments | list |
| POST | /api/departments | create |
| PUT | /api/departments/{id} | update |

### DormController.java

**Base URL:** /api/dorms

| HTTP | パス | メソッド |
|------|------|----------|
| GET | /api/dorms/{id} | detail |
| POST | /api/dorms | create |
| PUT | /api/dorms/{id} | update |
| DELETE | /api/dorms/{id} | delete |

### EmployeeController.java

**Base URL:** /api/employees

| HTTP | パス | メソッド |
|------|------|----------|
| GET | /api/employees/{id} | detail |
| POST | /api/employees | create |
| PUT | /api/employees/{id} | update |
| DELETE | /api/employees/{id} | delete |

### FeeController.java

**Base URL:** /api/fees

| HTTP | パス | メソッド |
|------|------|----------|
| POST | /api/fees/calc | calc |

### HistoryController.java

**Base URL:** /api/histories

| HTTP | パス | メソッド |
|------|------|----------|
| GET | /api/histories/{id} | detail |
| POST | /api/histories | create |
| PUT | /api/histories/{id} | update |
| DELETE | /api/histories/{id} | delete |
| GET | /api/histories/{id}/changelog | changelog |
| POST | /api/histories/{id}/checkout | checkout |

### RoomController.java

**Base URL:** /api/rooms

| HTTP | パス | メソッド |
|------|------|----------|
| GET | /api/rooms/{id} | detail |
| POST | /api/rooms | create |
| PUT | /api/rooms/{id} | update |
| DELETE | /api/rooms/{id} | delete |
| GET | /api/rooms/by-dorm/{dormId} | getByDorm |

### SettingsController.java

**Base URL:** /api/settings

| HTTP | パス | メソッド |
|------|------|----------|
| GET | /api/settings | Object>> get |
| PUT | /api/settings | update |

## サービス層インターフェース (Service)

### AuthService.java

| メソッド |
|----------|

### BillService.java

| メソッド |
|----------|

### CalendarService.java

| メソッド |
|----------|

### CheckinService.java

| メソッド |
|----------|

### CheckoutService.java

| メソッド |
|----------|

### DashboardService.java

| メソッド |
|----------|

### DepartmentService.java

| メソッド |
|----------|

### DormService.java

| メソッド |
|----------|

### EmployeeService.java

| メソッド |
|----------|

### FeeService.java

| メソッド |
|----------|

### HistoryService.java

| メソッド |
|----------|

### OccupancyService.java

| メソッド |
|----------|

### RoomService.java

| メソッド |
|----------|

### SettingsService.java

| メソッド |
|----------|

## サービス実装クラス (ServiceImpl)

### AuthServiceImpl.java

| メソッド |
|----------|
| `public LoginResultVO login(String username, String password)` |

### CalendarServiceImpl.java

| メソッド |
|----------|
| `public List<CalendarVO> getCalendarData(Integer year, Integer month, String region)` |

### DashboardServiceImpl.java

| メソッド |
|----------|
| `public Map<String, Object> getStats()` |

### DepartmentServiceImpl.java

| メソッド |
|----------|
| `public List<Department> listAll()` |
| `public Department createDepartment(String name)` |
| `public Department updateDepartment(Long id, String name)` |

### DormServiceImpl.java

| メソッド |
|----------|
| `public PageResult<DormVO> listDorms(Integer page, Integer pageSize, String keyword, String type, String region)` |
| `public DormVO getDormById(Long id)` |
| `public DormVO createDorm(DormSaveDTO dto)` |
| `public DormVO updateDorm(Long id, DormSaveDTO dto)` |
| `public void deleteDorm(Long id)` |
| `private DormVO toVO(Dorm d)` |

### EmployeeServiceImpl.java

| メソッド |
|----------|
| `public EmployeeVO getEmployeeById(Long id)` |
| `public EmployeeVO createEmployee(EmployeeSaveDTO dto)` |
| `public EmployeeVO updateEmployee(Long id, EmployeeSaveDTO dto)` |
| `public void deleteEmployee(Long id)` |
| `private EmployeeVO toVO(Employee e)` |

### FeeServiceImpl.java

| メソッド |
|----------|
| `public PageResult<FeeVO> listFees(Integer page, Integer pageSize, Long dormId, Integer year, Integer month, String status)` |
| `public String calcFees(Integer year, Integer month)` |
| `public List<FeeVO> exportFees(Long dormId, Integer year, Integer month)` |
| `private BigDecimal getUnitPrice()` |
| `private FeeVO toVO(Fee f)` |

### HistoryServiceImpl.java

| メソッド |
|----------|
| `public HistoryVO getHistoryById(Long id)` |
| `public HistoryVO createHistory(HistorySaveDTO dto)` |
| `public HistoryVO updateHistory(Long id, HistorySaveDTO dto)` |
| `public void deleteHistory(Long id)` |
| `public HistoryVO checkout(Long id, String moveOutDateStr, String moveOutReason)` |
| `public List<ChangeLog> getChangeLog(Long id)` |
| `private HistoryVO toVO(ResidenceHistory h)` |

### RoomServiceImpl.java

| メソッド |
|----------|
| `public PageResult<Room> listRooms(Integer page, Integer pageSize, Long dormId, Integer capacity)` |
| `public Room getRoomById(Long id)` |
| `public Room createRoom(RoomSaveDTO dto)` |
| `public Room updateRoom(Long id, RoomSaveDTO dto)` |
| `public void deleteRoom(Long id)` |
| `public List<Room> getRoomsByDormId(Long dormId)` |

### SettingsServiceImpl.java

| メソッド |
|----------|
| `public List<SystemParam> getParams()` |
| `public void updateParam(String key, String value)` |
| `public Map<String, Object> getSettings()` |
| `public void updateSettings(Map<String, Object> settings)` |
| `public List<Role> getAllRoles()` |
| `public Role createRole(String name, String permissions)` |

## マッパー層 (Mapper)

### AuditLogMapper.java

| メソッド |
|----------|

### ChangeLogMapper.java

| メソッド |
|----------|

### DepartmentMapper.java

| メソッド |
|----------|

### DormMapper.java

| メソッド |
|----------|

### EmployeeMapper.java

| メソッド |
|----------|

### FeeMapper.java

| メソッド |
|----------|

### LoginUserMapper.java

| メソッド |
|----------|

### ResidenceHistoryMapper.java

| メソッド |
|----------|

### RoleMapper.java

| メソッド |
|----------|

### RoomMapper.java

| メソッド |
|----------|

### SystemParamMapper.java

| メソッド |
|----------|

## エンティティ層 (Entity)

### AuditLog

| フィールド | 定義 |
|------------|------|
| `private Long id` |  |
| `private Long actorId` |  |
| `private String action` |  |
| `private String targetType` |  |
| `private Long targetId` |  |
| `private String details` |  |
| `private LocalDateTime createdAt` |  |

### ChangeLog

| フィールド | 定義 |
|------------|------|
| `private Long id` |  |
| `private String tableName` |  |
| `private Long recordId` |  |
| `private String fieldName` |  |
| `private String oldValue` |  |
| `private String newValue` |  |
| `private Long changedBy` |  |
| `private LocalDateTime changedAt` |  |

### Department

| フィールド | 定義 |
|------------|------|
| `private Long id` |  |
| `private String name` |  |
| `private LocalDateTime createdAt` |  |
| `private LocalDateTime updatedAt` |  |

### Dorm

| フィールド | 定義 |
|------------|------|
| `private Long id` |  |
| `private String name` |  |
| `private String address` |  |
| `private String type        // male / female` |  |
| `private String region      // 東京/大阪/名古屋/その他` |  |
| `private String layout      // 間取り` |  |
| `private Long managerId     // 責任者社員ID` |  |
| `private String notes` |  |
| `private LocalDateTime createdAt` |  |
| `private LocalDateTime updatedAt` |  |
| `private LocalDateTime deletedAt` |  |

### Employee

| フィールド | 定義 |
|------------|------|
| `private Long id` |  |
| `private String name` |  |
| `private String gender          // male / female` |  |
| `private Long departmentId` |  |
| `private String employeeType    // japanese / chinese` |  |
| `private LocalDate firstDormUseDate` |  |
| `private String phone` |  |
| `private String email` |  |
| `private String notes` |  |
| `private Integer version` |  |
| `private LocalDateTime createdAt` |  |
| `private LocalDateTime updatedAt` |  |
| `private LocalDateTime deletedAt` |  |

### Fee

| フィールド | 定義 |
|------------|------|
| `private Long id` |  |
| `private Long employeeId` |  |
| `private Long dormId` |  |
| `private Long roomId` |  |
| `private Integer targetYear` |  |
| `private Integer targetMonth` |  |
| `private Integer daysUsed` |  |
| `private BigDecimal unitPrice` |  |
| `private BigDecimal amount` |  |
| `private String status          // provisional / confirmed` |  |
| `private LocalDateTime createdAt` |  |
| `private LocalDateTime updatedAt` |  |

### LoginUser

| フィールド | 定義 |
|------------|------|
| `private Long id` |  |
| `private String username` |  |
| `private String passwordHash` |  |
| `private String realName` |  |
| `private String role` |  |
| `private String status          // active / inactive` |  |
| `private LocalDateTime createdAt` |  |
| `private LocalDateTime updatedAt` |  |

### ResidenceHistory

| フィールド | 定義 |
|------------|------|
| `private Long id` |  |
| `private Long employeeId` |  |
| `private Long dormId` |  |
| `private Long roomId` |  |
| `private LocalDate moveInDate` |  |
| `private LocalDate moveOutDate` |  |
| `private String moveOutReason` |  |
| `private Integer version` |  |
| `private LocalDateTime createdAt` |  |
| `private LocalDateTime updatedAt` |  |
| `private LocalDateTime deletedAt` |  |

### Role

| フィールド | 定義 |
|------------|------|
| `private Long id` |  |
| `private String name` |  |
| `private String permissions     // JSON` |  |

### Room

| フィールド | 定義 |
|------------|------|
| `private Long id` |  |
| `private Long dormId` |  |
| `private String name        // 部屋名称（例：洋室/手前洋室）` |  |
| `private Integer capacity   // 定員` |  |
| `private LocalDateTime createdAt` |  |
| `private LocalDateTime updatedAt` |  |

### SystemParam

| フィールド | 定義 |
|------------|------|
| `private Long id` |  |
| `private String paramKey` |  |
| `private String paramValue` |  |
| `private String description` |  |

## DTO

### ApproveCheckinDTO.java

| フィールド |
|------------|
| `private String roomId` |

### CalendarQueryDTO.java

| フィールド |
|------------|
| `private Integer year` |
| `private Integer month` |
| `private String region` |

### CheckinRequestDTO.java

| フィールド |
|------------|
| `private String applicantId` |
| `private String desiredDormId` |
| `private String desiredDate` |

### CheckoutSaveDTO.java

| フィールド |
|------------|
| `private String occupantId` |
| `private String roomId` |
| `private String desiredDate` |
| `private String reason` |

### DormSaveDTO.java

| フィールド |
|------------|
| `private String name` |
| `private String address` |
| `private String type            // male / female` |
| `private String region          // 東京/大阪/名古屋/その他` |
| `private String layout          // 間取り` |
| `private Long managerId         // 責任者社員ID` |
| `private String notes` |

### EmployeeSaveDTO.java

| フィールド |
|------------|
| `private String name` |
| `private String gender              // male / female` |
| `private Long departmentId` |
| `private String employeeType        // japanese / chinese` |
| `private LocalDate firstDormUseDate` |
| `private String phone` |
| `private String email` |
| `private String notes` |
| `private Integer version            // 楽観ロック用` |

### FeeCalcDTO.java

| フィールド |
|------------|
| `private Integer year` |
| `private Integer month` |

### HistorySaveDTO.java

| フィールド |
|------------|
| `private Long employeeId` |
| `private Long dormId` |
| `private Long roomId` |
| `private LocalDate moveInDate` |
| `private LocalDate moveOutDate` |
| `private String moveOutReason` |
| `private Integer version            // 楽観ロック用` |

### LoginDTO.java

| フィールド |
|------------|
| `private String username` |
| `private String password` |

### RoomSaveDTO.java

| フィールド |
|------------|
| `private Long dormId` |
| `private String name` |
| `private BigDecimal area` |
| `private Integer capacity` |

### UserSaveDTO.java

| フィールド |
|------------|
| `private String employeeNo` |
| `private String name` |
| `private String gender` |
| `private String nationality` |
| `private String phone` |
| `private String email` |
| `private String type` |
| `private String firstCheckinDate` |
| `private String roles` |

## VO

### CalendarVO.java

| フィールド |
|------------|
| `private Long dormId` |
| `private String dormName` |
| `private Long employeeId` |
| `private String employeeName` |
| `private Boolean isManager      // 責任者フラグ` |
| `private String department` |
| `private Long roomId` |
| `private String roomName` |
| `private String moveInDate      // 入寮日 yyyy-MM-dd` |
| `private String moveOutDate     // 退寮日 yyyy-MM-dd（NULL=無期限）` |
| `private String gender          // 性別` |
| `private String employeeType    // 社員区分` |
| `private Long historyId` |

### CheckinRequestVO.java

| フィールド |
|------------|
| `private String id` |
| `private String applicantId` |
| `private String applicantName` |
| `private String desiredDormId` |
| `private String desiredDormName` |
| `private String desiredDate` |
| `private String status` |
| `private String approvedAt` |
| `private String createdAt` |

### DormVO.java

| フィールド |
|------------|
| `private Long id` |
| `private String name` |
| `private String address` |
| `private String type` |
| `private String region` |
| `private String layout` |
| `private Long managerId` |
| `private String managerName` |
| `private String notes` |
| `private String createdAt` |
| `private String updatedAt` |
| `private Integer roomCount` |
| `private Integer currentOccupants` |

### EmployeeVO.java

| フィールド |
|------------|
| `private Long id` |
| `private String name` |
| `private String gender` |
| `private Long departmentId` |
| `private String departmentName` |
| `private String employeeType` |
| `private String firstDormUseDate` |
| `private String phone` |
| `private String email` |
| `private String notes` |
| `private Integer version` |
| `private String createdAt` |
| `private String updatedAt` |

### FeeVO.java

| フィールド |
|------------|
| `private Long id` |
| `private Long employeeId` |
| `private String employeeName` |
| `private Long dormId` |
| `private String dormName` |
| `private Long roomId` |
| `private String roomName` |
| `private Integer targetYear` |
| `private Integer targetMonth` |
| `private Integer daysUsed` |
| `private BigDecimal unitPrice` |
| `private BigDecimal amount` |
| `private String status` |
| `private String createdAt` |
| `private String updatedAt` |

### HistoryVO.java

| フィールド |
|------------|
| `private Long id` |
| `private Long employeeId` |
| `private String employeeName` |
| `private Long dormId` |
| `private String dormName` |
| `private Long roomId` |
| `private String roomName` |
| `private String moveInDate` |
| `private String moveOutDate` |
| `private String moveOutReason` |
| `private Integer version` |
| `private String createdAt` |
| `private String updatedAt` |

### LoginResultVO.java

| フィールド |
|------------|
| `private String token` |
| `private UserInfoVO user` |

### UserInfoVO.java

| フィールド |
|------------|
| `private Long id` |
| `private String username` |
| `private String name` |
| `private List<String> roles` |

### UserVO.java

| フィールド |
|------------|
| `private String id` |
| `private String employeeNo` |
| `private String name` |
| `private String gender` |
| `private String nationality` |
| `private String phone` |
| `private String email` |
| `private String type` |
| `private String firstCheckinDate` |
| `private String roles` |
| `private String createdAt` |
| `private String updatedAt` |

## 共通クラス

### PageResult.java

| メソッド |
|----------|
| `public static <T> PageResult<T> empty()` |
| `public static <T> PageResult<T> of(List<T> items, Long total, Integer page, Integer pageSize)` |
| `public List<T> getItems()` |
| `public void setItems(List<T> items)` |
| `public Long getTotal()` |
| `public void setTotal(Long total)` |
| `public Integer getPage()` |
| `public void setPage(Integer page)` |
| `public Integer getPageSize()` |
| `public void setPageSize(Integer pageSize)` |

### Result.java

| メソッド |
|----------|
| `public static <T> Result<T> success(T data)` |
| `public static <T> Result<T> success(String msg, T data)` |
| `public static <T> Result<T> error(String msg)` |
| `public static <T> Result<T> error(Integer errorCode, String msg)` |

## 例外処理

- BusinessException.java
- GlobalExceptionHandler.java

