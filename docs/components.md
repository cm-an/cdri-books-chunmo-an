# 공통 컴포넌트

위치: `src/features/components/`. 공개 import는 `@/features/components`를 사용한다.

Figma Elements 검토안의 구성과 기존 디자인 토큰·Noto Sans KR·찜 SVG를 사용한다. 모바일은 검토안의 반응형 제안이다.

| 컴포넌트 | 역할 / 주요 props |
| --- | --- |
| SiteHeader | 브랜드와 도서 내비게이션. `brand`, `activeTab`, `onTabChange` |
| BookNavigation | 검색/찜 메뉴. `activeTab`, `onTabChange` |
| SearchBar | 제목·입력·검색·상세검색. `value`, `onValueChange`, `onSearch`, `onAdvancedSearch`, `disabled`, `loading`, `searchIcon` |
| EmptyState | 빈 상태 문구와 선택적 일러스트. `message`, `illustration` |
| SearchResultCount | 결과 개수. `total` |
| BookListItem | 같은 도서의 접힘/펼침 공용. `book`, `expanded`, `liked`, 이벤트 콜백 |
| BookCover | 작은/큰 표지와 이미지 누락·실패 대체 표시. `src`, `title`, `size` |
| BookPrice | 정가·판매가 표시. `price`, `salePrice`, `detailed` |
| LikeButton | 찜 상태와 이벤트. `liked`, `onToggle`, `bookTitle`, `disabled` |

## 상태와 동작

- 검색어·탭·찜·상세 펼침은 사용하는 화면에서 관리한다. 컴포넌트는 API, React Query, 라우터, localStorage에 의존하지 않는다.
- SearchBar는 Enter와 검색 버튼으로 공백을 제거한 검색어를 전달한다. 빈 검색어 또는 비활성/검색 중 상태에서는 전달하지 않는다. 상세검색 콜백이 없으면 해당 버튼은 비활성이다.
- BookListItem은 두 상태에서 같은 book을 표시한다. `onExpandedChange`에 다음 boolean을 전달하고, 찜 이벤트는 `onLikeToggle`로 전달한다. 동시에 몇 개를 펼칠지는 목록에서 정한다.
- 구매 버튼은 `onPurchase(book)` 이벤트만 전달한다. 콜백이 없으면 비활성이고 외부 이동이나 구매 처리는 하지 않는다.
- LikeButton은 `aria-pressed`, 상세보기 버튼은 `aria-expanded`/`aria-controls`를 제공한다. 버튼들은 키보드 포커스를 표시한다.
- 가격은 유효한 판매가를 우선하고 없으면 정가를 표시한다. 0원은 유효하며 음수·비유한 값·누락은 가격 없음으로 처리한다. 원가 취소선은 판매가가 정가보다 낮을 때만 표시한다.
- BookCover는 이미지가 없거나 로딩에 실패하면 “표지 없음”을 표시한다. 새 src를 받으면 다시 렌더링한다. `next/image`의 unoptimized 모드로 원본을 표시하며 이미지 최적화 API를 사용하지 않는다.

## 임시 모음집

`/components`에서 기본·검색 중·비활성, 빈 상태, 접힘·펼침, 찜, 긴 제목·정보 누락, 표지 오류, 가격 변형을 확인할 수 있다.

모음집의 도서 데이터와 이벤트 확인 문구는 `src/app/components/component-gallery.tsx` 안에만 있다. 모든 동작은 해당 페이지의 로컬 상태만 변경한다. 초기화 버튼이나 새로고침으로 초기 상태로 돌아간다.

확인 후 삭제할 때는 **`src/app/components/`만 제거**하면 된다. 재사용 컴포넌트는 이 임시 페이지를 import하지 않는다. 모음집은 검색 색인에서 제외하도록 설정했다.

## 원본 자산

찜 아이콘은 기존에 확보한 원본 SVG를 재사용한다. 개별 표지·빈 상태 일러스트·검색/펼침 아이콘은 아직 확보하지 못했다. 임의로 원본을 재현하지 않고, 표지는 대체 표시, 일러스트와 검색 아이콘은 슬롯, 펼침은 텍스트 버튼을 사용한다.
