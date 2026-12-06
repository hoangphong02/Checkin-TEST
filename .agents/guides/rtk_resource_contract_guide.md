# RTK Detail Contract — Apiato `?id=` Supplement

> Bổ sung cho `rules/api.md` (§3.9, §4) và `guides/query_guides.md`.
> List và mutation đã có chuẩn đầy đủ ở 2 tài liệu đó — guide này không lặp lại.
> Mẫu chuẩn: `src/store/api/emailApi.ts` (`getMailserverDetail`) + `src/components/email/pages/EmailDetailPage.tsx`.
> Cấm copy mù: hiểu contract rồi áp, khác BE thì nêu rõ chứ không ép cho giống.

## 1. Khái niệm: 3 mảnh, 1 contract

- **List**: đọc envelope Apiato `data[] + meta`, gắn tag từng `id` + tag `LIST`. Là nơi ghi nhận "đang có những id nào".
- **Detail**: đọc cùng resource bằng `?id=` + `include` opt-in, lấy `data[0]`. Gắn tag dual `Number(id)` + `String(id)` vì RTK so tag bằng `===` mà BE trả number, FE dùng string.
- **Mutation**: nhận `{ id, body }`, `invalidatesTags` đúng `id` vừa sửa + `LIST` (hoặc tag cha, xem mục 2). Mutation không trả đủ dữ liệu cho UI tự vẽ lại nên chỉ báo "hết hạn", list/detail tự refetch.

Ba mảnh nhất quán = cùng `type` tag, cùng quy ước id, mutation nào invalidate đúng cái đó. Sai 1 chỗ là UI stale (thêm xong không hiện, sửa xong detail cũ).

## 2. List & Mutation — đã có chuẩn, không lặp lại

- List: xem `rules/api.md` §3.9 checklist endpoint + §4.1 tag id + LIST; search `field:value` + `searchFields ...:like` xem `guides/query_guides.md`.
- Mutation: xem `rules/api.md` §4.2 — `POST` invalidate `LIST`, `PATCH`/`PUT`/`DELETE` invalidate cả `id` + `LIST`; input `{ id, body }`, id nằm trên URL.
- Riêng **resource con lồng nhau** (ví dụ websites của AI chat) chưa chỗ nào viết: mutation con invalidate tag của **cha** — `invalidatesTags: [{ type: 'AiService', id: aiChatId }, LIST]`, nên mutation con phải nhận thêm `aiChatId`. Quên tag cha là thêm/xóa xong list không refetch.

## 3. Detail contract (chuẩn `getMailserverDetail`)

```ts
getCourseDetail: builder.query<CourseDto | null, string | number | { id: string | number; include?: string }>({
  query: (arg) => {
    const params = typeof arg === 'object' ? arg : { id: arg };
    return { url: 'courses', method: 'GET', params };
  },
  transformResponse: (response: PaginatedResponse<CourseDto>) => (response?.data ?? [])[0] ?? null,
  providesTags: (_r, _e, arg) => {
    const rawId = typeof arg === 'object' ? arg.id : arg;
    return [{ type: 'Course', id: Number(rawId) }, { type: 'Course', id: String(rawId) }];
  },
});
```

Call site (chuẩn `EmailDetailPage`):

```tsx
const { data } = useGetCourseDetailQuery(
  { id: courseId, include: 'product,customer' },
  { skip: !courseId, refetchOnMountOrArgChange: true },
);
```

Luật:

- `url` không prefix `v1/` (baseUrl đã có), arg nhận cả `id` trần lẫn object để tương thích ngược.
- `include` do call site quyết định (opt-in), không hardcode trong endpoint.
- `skip: !id` chặn gọi khi chưa có id; `refetchOnMountOrArgChange: true` vì detail mount lại sau khi mutation ở tab khác xong.
- Dual tag `Number` + `String` là bắt buộc khi FE id là string còn BE trả number. Bỏ 1 trong 2 là detail miss cache.

## 4. Checklist khi tạo resource mới

1. Định nghĩa `XxxDto` snake_case 1-1 BE trong `src/types/<x>-backend.types.ts`, không reuse type FE.
2. Viết list theo `rules/api.md` §3.9 + `query_guides.md`.
3. Viết detail theo mục 3, dual tag, call site có `skip` + `refetchOnMountOrArgChange`.
4. Mỗi mutation theo `rules/api.md` §4.2; resource con thì invalidate tag cha (mục 2).
5. Mapper `mapXxxDtoToItem` trong `src/helpers/`: status map 1-1, field BE chưa có thì để `''`/`null` cho UI hiện `—`, cấm bịa `0` hay ép status.
6. Xóa endpoint mock cũ + export hook + type orphan cùng đợt, chạy `npx tsc --noEmit`.
7. Không commit file `routeTree.gen.ts`.

## 5. Anti-patterns đã từng vấp (cấm lặp lại)

- Detail gọi `limit: 20` lấy cả list rồi `.find` ở FE — tốn băng thông, sai contract Apiato `?id=`.
- Ép status BE về ACTIVE cho "đẹp UI" — pending phải hiện Pending.
- `providesTags` chỉ gắn `LIST`, mutation chỉ invalidate `LIST` — detail stale.
- Hardcode `include` trong endpoint — call site khác cần include khác là gãy, phải opt-in.
- Giữ endpoint mock chết song song endpoint thật — 2 nguồn sự thật, xóa ngay khi real xong.
