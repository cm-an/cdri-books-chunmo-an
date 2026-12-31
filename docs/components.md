# 공통 컴포넌트

[공통 UI](../src/features/components/)는 `@/features/components`에서 가져온다. 화면과 도서 목록은 [books](../src/features/books/)에서 관리한다. PC는 Figma 원본을 기준으로 하고 모바일은 좁은 화면에 맞게 배치를 조정했다.

| 컴포넌트 | 역할 | 주요 props |
| --- | --- | --- |
| SiteHeader, BookNavigation | 브랜드와 검색·찜 페이지 이동, 활성 메뉴 표시 | `activeTab` |
| SearchBar | 검색 입력, 상세검색과 기록 재검색을 한 경로로 전달 | `value`, `onValueChange`, `onSearch`, `loading`, `history`, `onHistoryRemove` |
| SearchHistory | 기록 선택과 개별 삭제 | `items`, `onSelect`, `onRemove`, `onReturnToInput` |
| AdvancedSearchPopup | 팝업 위치, 검색어 입력, 조건 초기화와 검색 실행 | `id`, `anchorRef`, `onSearch`, `open`, `onOpenChange`, `disabled` |
| SearchConditionSelect | 팝업 안의 조건 목록, 키보드 이동과 포커스 복원 | `field`, `onChange`, `open`, `onOpenChange` |
| EmptyState | 검색 결과 또는 찜 목록이 비었을 때 공통 책 아이콘과 안내 문구 표시 | `message` |
| SearchResultCount | 전체 검색 결과 수 또는 찜한 책 수 | `label`, `total` |
| BookListItem | 도서 한 권의 접힌 상태와 펼친 상태 | `book`, `expanded`, `liked`, `onExpandedChange`, `onToggleEnd`, `onLikeToggle`, `onPurchase` |
| BookCover | 작은 표지와 큰 표지, 표지 누락·실패 시 대체 표시 | `src`, `title`, `size` |
| BookPrice | 목록 가격과 상세 가격 | `price`, `salePrice`, `detailed` |
| LikeButton | 찜 추가·해제와 선택 애니메이션 | `liked`, `onToggle`, `bookTitle` |
| StorageNotice | 저장 실패 시 새로고침에 따른 변경 사항 유실 안내 | `name` |

## 일반 검색과 검색 기록

[Figma 전체 검색 가이드](https://www.figma.com/design/VHM0w7IBWLaaCJp0l9Mkff/certicos-Books?node-id=757-958)를 기준으로 한다.

- 입력 안내 문구는 ‘검색어 입력’이다. Enter나 검색 아이콘을 누르면 앞뒤 공백을 제거한다. 빈 값이나 첫 페이지를 불러오는 중에는 검색을 실행하지 않는다.
- 검색 기록은 `{ field, query }`로 저장한다. 일반 검색의 `field`는 `all`이며, 이전에 문자열로 저장한 기록도 일반 검색으로 읽는다. 같은 조건과 검색어로 다시 검색하면 해당 기록을 맨 위로 올린다. 일반·상세검색을 합쳐 최근 8개를 유지한다.
- 일반 기록을 선택하면 검색창에 검색어를 표시한다. 상세 기록을 선택하면 일반 검색창을 비우고 저장된 조건으로 검색한다. X 버튼은 선택한 기록만 삭제한다.
- 아래 방향키로 입력창에서 첫 기록으로 이동한다. 마지막 기록에서 아래 방향키를 누르면 첫 기록으로, 첫 기록에서 위 방향키를 누르면 입력창으로 돌아간다. Escape나 바깥 클릭으로 목록을 닫는다.

[BookSearchPage](../src/features/books/BookSearchPage.tsx)에서 검색을 실행하는 부분이다.

```tsx
function submit(item: SearchHistoryItem) {
  addHistory(item);
  startSearch(bookSearchParams(item));
}

<SearchBar
  value={input}
  onValueChange={setInput}
  onSearch={submit}
  history={history}
  onHistoryRemove={removeHistory}
  loading={search.isLoading}
/>
```

## 상세검색 팝업

원본: [Figma 상세 검색 가이드 18:608](https://www.figma.com/design/VHM0w7IBWLaaCJp0l9Mkff/certicos-Books?node-id=18-608).

- 버튼 아래에 뜨는 비모달 팝업이다. 원본 패널 360×160px, 모서리 8px, 흰 배경, 그림자 `0 4px 14px 6px rgba(151,151,151,0.15)`를 사용한다.
- 조건 영역은 100×36px, 검색어 영역은 208×36px이며 간격은 4px다. 검색 버튼은 312×36px이다. 모바일에서는 화면 가장자리 16px을 확보해 폭을 줄인다. 화면 아래 공간이 부족하면 버튼 위로 위치를 보정한다.
- 조건은 제목(`title`)·저자명(`author`)·출판사(`publisher`)다. 선택 중인 값은 트리거에 표시하고, 드롭다운에는 나머지 두 옵션을 표시한다. 선택 영역에서 6px 아래에 100×60px 목록을 띄우고 검색어 밑줄은 파란색으로 유지한다. 검색 화면에서 [카카오 책 검색 규격](https://developers.kakao.com/docs/ko/daum-search/dev-guide#search-book)에 맞춰 저자명을 `person`으로 변환하고 제목·출판사는 그대로 전달한다. 일반 검색에는 `target`을 붙이지 않는다. React Query 키에는 검색어와 조건을 함께 넣는다.
- 검색 버튼과 Enter는 공백을 제거한 `{ field, query }`를 전달하면서 팝업을 닫는다. 빈 검색어는 전달하지 않는다.
- 닫기 버튼·Escape·바깥 클릭으로 닫을 수 있다. 닫기 버튼과 검색 버튼으로 닫으면 트리거로 포커스를 돌려준다. 조건 선택은 방향키·Home/End·Enter/Space로 조작할 수 있고, 옵션 목록에서 Escape는 목록만 닫는다.
- 상세검색을 실행하면 일반 검색창을 비운다. 팝업을 취소하면 기존 일반 검색어를 유지하고, 다시 열 때 팝업은 제목/빈 검색어로 초기화한다. 팝업은 브라우저의 기본 Popover API를 사용하며, 폼은 일반 검색 폼과 분리해 중첩하지 않는다.

## 도서 검색 결과

[Figma 2번](https://www.figma.com/design/VHM0w7IBWLaaCJp0l9Mkff/certicos-Books?node-id=18-994)의 [검색 결과 화면](https://www.figma.com/design/VHM0w7IBWLaaCJp0l9Mkff/certicos-Books?node-id=18-805)을 기준으로 한다.

- 검색어와 조건을 React Query 키에 함께 넣는다. 같은 조건으로 다시 검색할 때도 첫 페이지부터 보여준다.
- `useBookSearch`는 목록 끝이 화면에서 100px 이내로 들어오면 10권씩 더 요청한다. 마지막 페이지이거나 50페이지에 도달하면 요청을 멈춘다. 추가 요청에 실패하면 기존 목록 아래에서 해당 페이지만 다시 시도할 수 있다.
- 총 건수는 첫 응답의 `meta.total_count`를 표시한다. 책은 ISBN으로 구분하고 ISBN이 없으면 상세 URL을 사용한다. 여러 페이지에 걸쳐 중복된 책은 한 번만 표시한다.
- 한 번에 한 권만 펼친다. 상세보기 화살표는 상세검색의 조건 선택 아이콘을 재사용한다. 찜한 책은 이 브라우저의 `cdri-books:liked-books:v1`에 저장한다.

## 도서 행과 찜 목록

- 두 페이지 모두 `BookList`에서 펼친 책의 ID를 관리한다. `BookListItem`은 CSS로 행 높이와 화살표 회전을 전환하고, 접기가 끝나면 책 소개를 화면에서 제거한다. 버튼은 `aria-expanded`로 펼침 상태를 알린다.
- `parseBook`은 누락된 저자를 빈 배열로, 사용할 수 없는 가격을 `null`로 바꾼다. 0원은 유효하다. 판매가가 없으면 정가를 표시하고, 판매가가 정가보다 낮을 때만 원가에 취소선을 긋는다.
- 표지가 없거나 불러오지 못하면 ‘표지 없음’을 표시한다. 구매 버튼은 HTTP 또는 HTTPS로 시작하는 도서 URL이 있을 때만 활성화한다.
- `LikeButton`은 `aria-pressed`로 찜 상태를 알린다. 찜을 추가할 때 하트만 320ms 동안 튕기고, 해제할 때는 바로 반영한다. 모션 줄이기 설정을 켜면 애니메이션을 생략한다.
- [내가 찜한 책](../src/app/liked/page.tsx)은 최근에 찜한 책부터 10권씩 보여 준다. 마지막 책을 해제하면 빈 화면을 표시한다.

## 저장과 동기화

[createStoredList](../src/features/storedList.ts)는 localStorage에서 목록을 처음 읽을 때 값을 검사하고, 변경 전까지 같은 객체를 반환한다. 같은 탭에서 저장하면 구독 중인 화면에 직접 알린다. 다른 탭의 변경은 `storage` 이벤트로 감지한다.

| 훅 | 저장 키 | 담당하는 규칙 |
| --- | --- | --- |
| `useSearchHistory` | `cdri-books:search-history:v1` | 조건별 중복 제거, 순서, 8개 제한과 삭제 |
| `useLikedBooks` | `cdri-books:liked-books:v1` | 도서 정보 복원, 찜 추가와 해제, ID 조회 |

서버 렌더링에서는 브라우저 저장소에 접근하지 않는다. 저장에 실패하면 현재 탭의 메모리에서 변경을 유지하고 안내 문구를 표시한다. 이후 저장에 성공하면 안내가 사라진다.

## 원본 자산

찜 아이콘과 검색·기록 삭제 아이콘은 원본 SVG를 재사용한다. 검색 아이콘은 757:979의 Icon 인스턴스(30×30), 삭제 아이콘은 3000:632의 close 인스턴스(24×24)에서 내보냈다. 팝업의 조건 선택 화살표는 3004:829(Group 81), 닫기 아이콘은 3004:810(Icon)에서 내보낸 20×20 SVG다. path와 viewBox는 그대로 유지하고 currentColor로 색상만 전달한다.

빈 결과 일러스트는 [도서 검색 초기 화면](https://www.figma.com/design/VHM0w7IBWLaaCJp0l9Mkff/certicos-Books?node-id=18-969)의 NoData 인스턴스(`754:343`) 안에 있는 `icon_book` 레이어(`I754:343;754:112`)에서 PNG 1배로 내보냈다. `public/images/icon_book.png`를 80×80px로 표시한다.
