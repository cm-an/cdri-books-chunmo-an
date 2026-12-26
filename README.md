# CDRI BOOKS

카카오 책 검색 API로 도서를 찾고 관심 있는 책을 브라우저에 저장하는 서비스입니다.

- **도서 검색**에서 일반 검색을 하거나 제목, 저자명, 출판사 중 하나를 지정해 검색할 수 있습니다. 최근 검색은 조건과 함께 최대 8개까지 남습니다.
- **내가 찜한 책**에서는 최근에 찜한 책부터 확인할 수 있습니다. 검색과 찜 목록 양쪽에서 찜을 해제할 수 있습니다.
- 두 화면 모두 10권씩 이어서 보여 줍니다. 도서 행을 펼치면 책 소개와 가격을 볼 수 있고, 구매하기를 누르면 도서 상세 페이지가 새 탭에서 열립니다.

## 실행 방법

Node.js 22 이상과 pnpm 10.14.0을 사용합니다.

1. 프로젝트 루트에서 `pnpm install --frozen-lockfile`을 실행합니다.
2. 루트에 `.env.local`을 만들고 아래 예시의 값을 카카오 REST API 키로 바꿉니다.
3. `pnpm dev`를 실행하고 [도서 검색](http://localhost:3000) 또는 [내가 찜한 책](http://localhost:3000/liked)을 엽니다.

```dotenv
KAKAO_REST_API_KEY=발급받은_REST_API_키
```

키는 [서버의 Route Handler](src/app/api/books/route.ts)에서만 사용합니다. 환경변수를 변경했다면 개발 서버를 다시 시작하세요.

| 명령어 | 용도 |
| --- | --- |
| `pnpm lint` | ESLint 검사 |
| `pnpm lint:fix` | ESLint 자동 수정 |
| `pnpm typecheck` | TypeScript 타입 검사 |
| `pnpm build` | 프로덕션 빌드 |
| `pnpm start` | 빌드한 앱 실행 |

## 검색이 동작하는 방식

1. [SearchBar](src/features/components/SearchBar.tsx)는 일반 검색, 상세검색, 기록 재검색을 같은 이벤트로 전달합니다. 일반 검색은 문자열, 상세검색은 `{ field, query }`입니다.
2. [BookSearchPage](src/features/books/BookSearchPage.tsx)는 이 값을 검색 기록에 추가하고 [bookSearchParams](src/features/books/searchBooks.ts)로 요청 조건을 만듭니다. 저자명은 화면에서 `author`로 관리하고 요청할 때 `person`으로 변환합니다.
3. [useBookSearch](src/features/books/useBookSearch.ts)는 TanStack Query의 `useInfiniteQuery`로 결과를 페이지별로 관리합니다. 브라우저는 `/api/books`에 요청하고 서버가 검색 조건을 검증한 뒤 [카카오 책 검색 API](https://developers.kakao.com/docs/ko/daum-search/dev-guide#search-book)를 호출합니다.
4. [parseBook](src/features/books/book.ts)은 검색 응답과 저장된 찜 데이터를 같은 도서 형식으로 변환합니다. 저자나 표지가 없어도 행을 표시하고, 식별할 수 없는 항목은 건너뜁니다.

### 같은 단어로 조건을 바꾸면 어떻게 되나요?

`["books", { query, target }]`을 캐시 키로 사용합니다. 예를 들어 일반 검색과 저자명 검색에 같은 단어를 입력해도 결과가 섞이지 않습니다. 일반 검색 요청에서는 `target`을 생략합니다.

검색을 직접 실행하면 해당 조건의 결과를 초기화하고 1페이지부터 요청합니다. 반면 찜 목록을 보고 돌아올 때는 마지막 검색 조건을 `["lastBookSearch"]`에서 읽고 캐시에 남은 결과를 재사용합니다. 새로고침 후에도 유지되는 데이터는 검색 기록과 찜 목록입니다.

### 목록을 언제 더 불러오나요?

`IntersectionObserver`로 목록 끝을 관찰하다가 화면 하단에서 100px 이내로 들어오면 다음 10권을 불러옵니다. 검색 결과는 `meta.is_end`가 참이거나 50페이지에 도달하면 멈춥니다. 추가 요청이 실패하면 이전 목록을 유지하고 해당 페이지만 다시 시도할 수 있습니다.

찜 목록은 저장해 둔 도서 정보에서 10권씩 표시 범위를 늘립니다. 이때 카카오에 다시 요청하지 않습니다.

## 상태 관리와 렌더링

| 상태 | 관리 위치 | 이유 |
| --- | --- | --- |
| 입력 중인 검색어, 선택한 조건, 펼친 도서 | React 컴포넌트 상태 | 검색 실행 전의 입력과 실제 요청 조건을 분리합니다. |
| 검색 결과, 마지막 실행 조건 | TanStack Query 5 | 조건별 캐시와 페이지 요청 상태를 관리합니다. |
| 최근 검색, 찜한 도서 | localStorage와 `useSyncExternalStore` | 새로고침 후 복원하고 같은 브라우저의 여러 탭에서 변경을 반영합니다. |

[BookList](src/features/books/BookList.tsx)는 찜한 책 ID를 `Set`으로 조회합니다. [BookListItem](src/features/components/BookListItem.tsx)은 `memo`로 감싸고, 행마다 전달하는 콜백과 도서 객체의 참조를 유지해 검색어를 입력할 때 기존 행을 다시 그리는 일을 줄였습니다. 책 소개는 행을 펼칠 때만 렌더링합니다.

기존에는 찜 한 권을 해제할 때마다 저장된 JSON을 다시 읽어 나머지 도서 객체도 모두 새로 만들었습니다. 지금은 변경된 목록을 메모리에 보관하고 저장소에 반영합니다. 모의 도서 100권에서 한 권을 해제한 뒤 나머지 99권 중 기존 객체를 그대로 유지한 수가 0권에서 99권으로 늘었습니다. 이 검사는 객체 참조를 비교한 것으로, 렌더링 시간은 측정하지 않았습니다.

스크롤로 불러온 행은 화면 밖으로 나가도 DOM에 남습니다. 더 긴 목록을 지원할 때는 상세보기와 모바일에서 달라지는 행 높이, 스크롤 위치 복원 비용을 함께 측정해 가상 스크롤 도입을 판단할 수 있습니다.

## 폴더 구조

```text
src/
├── app/                  # Next.js 16 App Router
│   ├── api/books/        # 검색 요청 검증과 카카오 API 호출
│   ├── liked/            # 내가 찜한 책
│   ├── page.tsx          # 도서 검색
│   ├── layout.tsx        # 글꼴, 전역 스타일, 메타데이터
│   └── providers.tsx     # QueryClientProvider
├── features/
│   ├── books/            # 도서 모델, 검색 요청, 찜 목록과 도서 행 관리
│   ├── components/       # 공통 UI와 검색 기록
│   └── storedList.ts     # 브라우저 목록 저장과 변경 알림
├── fonts/                # Noto Sans KR
├── icons/common/         # SVG 아이콘
└── styles/               # Tailwind CSS 4와 디자인 토큰
```

React 19와 TypeScript 5를 사용합니다. `@/*`는 `src/*`를 가리킵니다.

[컴포넌트와 화면 동작](docs/components.md) · [디자인 토큰과 아이콘](docs/design-tokens.md)
