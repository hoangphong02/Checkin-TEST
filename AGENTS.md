# AGENT GUIDELINES

## DỰ ÁN: SATEK-CLIENT-FE

Mọi AI Agent khi thực thi tác vụ trên dự án bắt buộc phải tuân thủ nghiêm ngặt các bộ quy tắc chuẩn được định nghĩa tại [.agents/rules/](.agents/rules/).

---

## 1. HỆ THỐNG QUY CHUẨN CỐT LÕI (CORE RULESETS)

1. [rules.md](.agents/rules/rules.md): **Quy tắc chuẩn dự án** (Single Source of Truth, Cấm hardcode hằng số rải rác, Cấm tương thích ngược & Mock mồ côi, TanStack Router & Zero-Breaking Contract, Cấu trúc Folder, Co-location & Shared Separation, Pure Utils vs Domain Helpers, Semantic Comment Mandate).
2. [api.md](.agents/rules/api.md): **Quy chuẩn API, RTK Query & Truy vấn dữ liệu** (Real Data Over Mocks, Barrel API Slices, Parameter Isolation, Strict Query Params, Phân trang mặc định, Cache Tags Invalidation & Auto Re-fetch, Zero-Mapping Rule, Component Autonomy).
3. [form_and_validation_rules.md](.agents/rules/form_and_validation_rules.md): **Quy chuẩn xử lý Form & Schema Validation** (100% Formik + Yup, Triệt tiêu setState-in-Effect qua enableReinitialize, Pure Schema & i18n English-as-Identifier, Chống Race Condition Custom Inputs, State Tracking dirty/isValid, Backend Error Mapping via setFieldError, Dấu * đỏ bắt buộc).
4. [list_page_table_rules.md](.agents/rules/list_page_table_rules.md): **Quy chuẩn trang danh sách, bộ lọc & phân trang** (Unified Filter State, Auto-reset Page, Debounce Search, Server/Client Pagination qua useClientPagination & limit: 0, Filter Tabs i18n Hybrid & Badge Counts, RTK Query hygiene).
5. [quy_chuan_code_cong_ty.md](.agents/rules/quy_chuan_code_cong_ty.md): **Quy chuẩn coding chung** (TypeScript Strict cấm `any`, React Hooks & State guards, UI/Radix `asChild`, Z-Index hierarchy, Realtime Sync, Semantic Comments, Git & PR Quality Gates).
6. [i18n.md](.agents/rules/i18n.md): **Đa ngôn ngữ & Locales** (English-as-Identifier, Scoped Namespace, Natural Fallback, cấm dồn `common.ts`).
7. [infinite_scroll_rules.md](.agents/rules/infinite_scroll_rules.md): **Quy chuẩn Infinite Scroll & Tích hợp RTK Query** (Tách biệt Endpoint, serializeQueryArgs bỏ page, merge lọc trùng ID, forceRefetch, Native IntersectionObserver Component, Auto-reset page khi search, Initial Selection Guard).

---

## 2. GIAO THỨC AUDIT 5 TRỤ CỘT & PHÂN CẤP ƯU TIÊN (5-PILLAR AUDIT PROTOCOL)

> [!IMPORTANT]
> **CHỈ THỊ CHỐNG THIÊN LỆCH (ANTI-SURFACE BIAS):**
> Tuyệt đối **không chỉ kiểm tra ngôn ngữ (i18n)**. Khi review/audit mã nguồn, AI Agent bắt buộc phải phân tích toàn diện theo thứ bậc ưu tiên 5 Trụ cột:

1. 🔴 **Trụ cột 1: Form & State Lifecycle [CRITICAL]** — Cấm `useState` rời rạc cho form nghiệp vụ (100% Formik + Yup); cấm `setState`-in-Effect (bắt buộc `enableReinitialize: true` + `initialValues`).
2. 🔴 **Trụ cột 2: SSOT & Hằng số [CRITICAL]** — Cấm hardcode hằng số, format ngày (`DATE_FORMAT_API`), limit phân trang rải rác (bắt buộc import từ `@/constants`).
3. 🔴 **Trụ cột 3: API, RTK Query & Cache [CRITICAL]** — Bắt buộc đủ `providesTags` và `invalidatesTags` (id + LIST); bóc tách param; zero-mapping.
4. 🟡 **Trụ cột 4: TypeScript Strict & Import [HIGH]** — Tuyệt đối cấm `any`; cấm import tương đối nhiều tầng (`../../`); cấm import sâu API slices; tuân thủ barrel export `@/`.
5. 🟢 **Trụ cột 5: UI & Đa ngôn ngữ (i18n) [MEDIUM]** — Tránh lồng `<button>` qua Radix `asChild`; Z-index chuẩn; 100% Key tiếng Anh (`English-as-Identifier`); namespace riêng (cấm dồn `common.ts`).

---

> [!TIP]
>
> - **Hướng dẫn tạo tính năng mới (SOP):** Khi khởi tạo tính năng hoặc module mới, developer và AI Agent bắt buộc áp dụng quy trình chuẩn và mô hình phân nhóm ngữ nghĩa linh hoạt (tabs/steps/crud) tại [.agents/guides/feature_development_guide.md](.agents/guides/feature_development_guide.md).
> - **Cẩm nang truy vấn API backend:** Tra cứu cú pháp và kỹ thuật query chi tiết tại [.agents/guides/query_guides.md](.agents/guides/query_guides.md).
> - **Cẩm nang xử lý Form & Validation:** Tra cứu thư viện Yup recipes, kỹ thuật custom inputs và multi-step form wizard tại [.agents/guides/form_and_validation_guide.md](.agents/guides/form_and_validation_guide.md).
> - **Cẩm nang tích hợp Realtime & Socket:** Tra cứu kiến trúc 4 tầng, quy trình tạo domain hook và đồng bộ RTK Query Cache tại [.agents/guides/realtime_guides.md](.agents/guides/realtime_guides.md).
