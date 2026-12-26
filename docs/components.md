# 공통 컴포넌트

위치: `src/features/components/`. 공개 import는 `@/features/components`를 사용한다.

Figma Elements 검토안의 구성과 기존 디자인 토큰·Noto Sans KR·찜 SVG를 사용한다. 모바일은 검토안의 반응형 제안이다.

| 컴포넌트 | 역할 / 주요 props |
| --- | --- |
| SiteHeader | 브랜드와 도서 내비게이션. `brand`, `activeTab`, `onTabChange` |
| BookNavigation | 검색/찜 메뉴. `activeTab`, `onTabChange` |
| SearchBar | 제목·입력·검색·상세검색·기록 표시. `value`, `onValueChange`, `onSearch`, `onAdvancedSearch`, `disabled`, `loading`, `searchIcon`, `history`, `onHistoryRemove` |
| SearchHistory | 검색 기록 목록과 항목별 삭제. `items`, `onSelect`, `onRemove`, `onReturnToInput` |
| AdvancedSearchPopup | 버튼 아래의 상세검색 팝업. `id`, `anchorRef`, `onSearch`, `onOpenChange`, `disabled` |
| EmptyState | 빈 상태 문구와 선택적 일러스트. `message`, `illustration` |
| SearchResultCount | 결과 개수. `total` |
| BookListItem | 같은 도서의 접힘/펼침 공용. `book`, `expanded`, `liked`, 이벤트 콜백 |
| BookCover | 작은/큰 표지와 이미지 누락·실패 대체 표시. `src`, `title`, `size` |
| BookPrice | 정가·판매가 표시. `price`, `salePrice`, `detailed` |
| LikeButton | 찜 상태와 이벤트. `liked`, `onToggle`, `bookTitle`, `disabled` |

## 상태와 동작

- 검색어·탭·찜·상세 펼침은 사용하는 화면에서 관리한다. UI 컴포넌트는 API, React Query, 라우터와 저장 방식에 의존하지 않는다. 검색 기록 저장은 별도 `useSearchHistory` 훅에서 담당한다.
- SearchBar는 Enter와 검색 버튼으로 공백을 제거한 검색어를 전달한다. 빈 검색어 또는 비활성/검색 중 상태에서는 전달하지 않는다. `onAdvancedSearch`를 제공하면 상세검색 팝업을 열고, 팝업의 검색 버튼에서 `{ field, query }`를 전달한다. 콜백이 없으면 상세검색 버튼은 비활성이다.
- 검색 버튼은 기본·검색 중·비활성 상태 모두 원본 30×30 검색 SVG를 표시한다. “검색 중”은 접근 가능한 이름과 aria-busy로 전달한다. 기본 placeholder는 가이드 주석의 “검색어 입력”이다.
- BookListItem은 두 상태에서 같은 book을 표시한다. 펼칠 때만 책 소개를 렌더링한다. 상세보기는 `onExpandedChange(expanded, bookId)`, 찜은 `onLikeToggle(book)`으로 전달한다. 동시에 몇 개를 펼칠지는 목록에서 정한다.
- 구매 버튼은 `onPurchase(book)` 이벤트만 전달한다. 콜백이 없으면 비활성이고 외부 이동이나 구매 처리는 하지 않는다.
- LikeButton은 `aria-pressed`, 상세보기 버튼은 `aria-expanded`를 제공하고 펼친 상태에서 `aria-controls`로 책 소개를 가리킨다. 버튼들은 키보드 포커스를 표시한다.
- 가격은 유효한 판매가를 우선하고 없으면 정가를 표시한다. 0원은 유효하며 음수·비유한 값·누락은 가격 없음으로 처리한다. 원가 취소선은 판매가가 정가보다 낮을 때만 표시한다.
- BookCover는 이미지가 없거나 로딩에 실패하면 “표지 없음”을 표시한다. 새 src를 받으면 다시 렌더링한다. `next/image`의 unoptimized 모드로 원본을 표시하며 이미지 최적화 API를 사용하지 않는다.

## 도서 검색 결과

[Figma 2번](https://www.figma.com/design/VHM0w7IBWLaaCJp0l9Mkff/certicos-Books?node-id=18-994)의 [검색 결과 화면](https://www.figma.com/design/VHM0w7IBWLaaCJp0l9Mkff/certicos-Books?node-id=18-805)을 기준으로 한다.

- 검색어와 조건을 React Query 키에 함께 넣는다. 같은 조건으로 다시 검색할 때도 첫 페이지부터 보여준다.
- `useBookSearch`는 목록 끝이 화면에서 100px 이내로 들어오면 10권씩 더 요청한다. 마지막 페이지이거나 50페이지에 도달하면 요청을 멈춘다. 추가 요청에 실패하면 기존 목록 아래에서 해당 페이지만 다시 시도할 수 있다.
- 총 건수는 첫 응답의 `meta.total_count`를 표시한다. 책은 ISBN으로 구분하고 ISBN이 없으면 상세 URL을 사용한다. 여러 페이지에 걸쳐 중복된 책은 한 번만 표시한다.
- 한 번에 한 권만 펼친다. 상세보기 화살표는 상세검색의 조건 선택 아이콘을 재사용한다. 찜한 책은 이 브라우저의 `cdri-books:liked-books:v1`에 저장한다.

## 임시 모음집

`/components`에서 기본·검색 중·비활성, 빈 상태, 접힘·펼침, 찜, 긴 제목·정보 누락, 표지 오류, 가격 변형을 확인할 수 있다.

모음집의 도서 데이터와 이벤트 확인 문구는 `src/app/components/component-gallery.tsx` 안에만 있다. 검색 기록 외의 동작은 해당 페이지의 로컬 상태만 변경하며, 초기화 버튼이나 새로고침으로 초기 상태로 돌아간다. 검색 기록은 초기화 버튼으로 삭제하지 않는다.

확인 후 삭제할 때는 **`src/app/components/`만 제거**하면 된다. 재사용 컴포넌트는 이 임시 페이지를 import하지 않는다. 모음집은 검색 색인에서 제외하도록 설정했다.

## 원본 자산

찜 아이콘과 검색·기록 삭제 아이콘은 원본 SVG를 재사용한다. 검색 아이콘은 757:979의 Icon 인스턴스(30×30), 삭제 아이콘은 3000:632의 close 인스턴스(24×24)에서 내보냈다. 팝업의 조건 선택 화살표는 3004:829(Group 81), 닫기 아이콘은 3004:810(Icon)에서 내보낸 20×20 SVG다. path와 viewBox는 그대로 유지하고 currentColor로 색상만 전달한다.

빈 결과 일러스트는 [도서 검색 초기 화면](https://www.figma.com/design/VHM0w7IBWLaaCJp0l9Mkff/certicos-Books?node-id=18-969)의 NoData 인스턴스(`754:343`) 안에 있는 `icon_book` 레이어(`I754:343;754:112`)에서 PNG 1배로 내보냈다. `public/images/icon_book.png`를 80×80px로 표시한다.

## 상세검색 팝업

원본: [Figma 상세 검색 가이드 18:608](https://www.figma.com/design/VHM0w7IBWLaaCJp0l9Mkff/certicos-Books?node-id=18-608).

- 버튼 아래에 뜨는 비모달 팝업이다. 원본 패널 360×160px, 모서리 8px, 흰 배경, 그림자 `0 4px 14px 6px rgba(151,151,151,0.15)`를 사용한다.
- 조건 영역은 100×36px, 검색어 영역은 208×36px이며 간격은 4px다. 검색 버튼은 312×36px이다. 모바일에서는 화면 가장자리 16px을 확보해 폭을 줄인다. 화면 아래 공간이 부족하면 버튼 위로 위치를 보정한다.
- 조건은 제목(`title`)·저자명(`author`)·출판사(`publisher`)다. 선택 중인 값은 트리거에 표시하고, 드롭다운에는 나머지 두 옵션을 표시한다. 선택 영역에서 6px 아래에 100×60px 목록을 띄우고 검색어 밑줄은 파란색으로 유지한다. 검색 화면에서 [카카오 책 검색 규격](https://developers.kakao.com/docs/ko/daum-search/dev-guide#search-book)에 맞춰 저자명을 `person`으로 변환하고 제목·출판사는 그대로 전달한다. 일반 검색에는 `target`을 붙이지 않는다. React Query 키에는 검색어와 조건을 함께 넣는다.
- 검색 버튼과 Enter는 공백을 제거한 `{ field, query }`를 전달하면서 팝업을 닫는다. 빈 검색어는 전달하지 않는다. 모음집에서는 상세검색 조건과 검색어를 기록에 저장하고 마지막 동작에 표시한다. API 요청은 보내지 않는다.
- 닫기 버튼·Escape·바깥 클릭으로 닫을 수 있다. 닫기 버튼과 검색 버튼으로 닫으면 트리거로 포커스를 돌려준다. 조건 선택은 방향키·Home/End·Enter/Space로 조작할 수 있고, 옵션 목록에서 Escape는 목록만 닫는다.
- 상세검색을 실행하면 일반 검색창을 비운다. 팝업을 취소하면 기존 일반 검색어를 유지하고, 다시 열 때 팝업은 제목/빈 검색어로 초기화한다. 팝업은 브라우저의 기본 Popover API를 사용하며, 폼은 일반 검색 폼과 분리해 중첩하지 않는다.

```tsx
<SearchBar
  value={query}
  onValueChange={setQuery}
  onSearch={handleSearch}
  onAdvancedSearch={({ field, query }) => {
    // 화면에서 선택된 조건을 처리한다.
  }}
/>
```

## 검색 기록

원본: [Figma 전체 검색 가이드 757:958](https://www.figma.com/design/VHM0w7IBWLaaCJp0l9Mkff/certicos-Books?node-id=757-958).

- 확인된 요구사항: 최대 8개, 초과 시 오래된 기록 제거, 브라우저 재시작 후에도 유지. 목록은 검색창과 같은 LightGray 배경에 Caption 16px/500과 Subtitle 색상을 사용하며 항목마다 원본 X 아이콘이 있다.
- 기본 정책: 앞뒤 공백을 제거하고 빈 값은 저장하지 않는다. 일반 검색과 상세검색을 합쳐 8개까지 저장한다. 검색어와 조건이 모두 같으면 맨 위로 옮기고, 같은 검색어도 일반·제목·저자명·출판사를 각각 구분한다.
- 일반 기록은 기존 문자열 그대로, 상세 기록은 `{ field, query }`로 저장한다. 일반 기록을 선택하면 일반 검색창에 검색어를 표시하고 `onSearch`로 전달한다. 상세 기록을 선택하면 일반 검색창을 비우고 저장된 조건과 검색어를 `onAdvancedSearch`로 전달한다. 상세검색 콜백이 없으면 일반 기록만 표시한다. 삭제는 해당 기록만 제거하며 검색하지 않는다. 밖을 누르거나 Escape를 누르면 닫힌다. 방향키로 입력과 항목 사이를 이동하고 Enter/Tab으로 조작할 수 있다.
- `useSearchHistory()`의 기본 저장 키는 `cdri-books:search-history:v1`이다. 모음집은 `cdri-books:component-gallery:search-history:v1`이라는 별도 키를 사용해 실제 화면 기록과 분리한다.
- 훅은 SSR에서 빈 기록으로 시작한 뒤 클라이언트에서 저장 기록을 구독하며, 같은 탭과 다른 탭의 변경을 반영한다. 잘못된 저장 데이터는 무시하고, localStorage를 사용할 수 없으면 현재 페이지 메모리로 동작한다. 다른 키를 읽거나 지우지 않는다.

```tsx
const { history, addHistory, removeHistory } = useSearchHistory();

<SearchBar
  value={query}
  onValueChange={setQuery}
  history={history}
  onHistoryRemove={removeHistory}
  onSearch={(query) => {
    addHistory(query);
  }}
  onAdvancedSearch={(criteria) => {
    addHistory(criteria);
  }}
/>
```
