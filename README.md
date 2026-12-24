# CDRI BOOKS

카카오 책 검색 API를 이용하는 도서 검색 서비스입니다.
현재는 기본 개발 환경과 서버의 도서 검색 API 경로를 구성한 상태입니다.

## 개발 환경

- Node.js 22 이상
- pnpm 10.14.0
- Next.js 16 / React 19
- TypeScript 5
- TanStack Query 5 (React Query)
- Tailwind CSS 4

## 실행

```bash
pnpm install --frozen-lockfile
pnpm dev
```

개발 서버: http://localhost:3000

프로덕션 실행:

```bash
pnpm build
pnpm start
```

## 환경 설정

프로젝트 루트의 `.env.local`에 카카오 REST API 키를 설정합니다.

```dotenv
KAKAO_REST_API_KEY=발급받은_REST_API_키
```

환경변수 파일은 Git 추적에서 제외합니다. 키는 서버의 Route Handler에서만 사용하며,
브라우저로 보내지 않습니다. 환경변수를 추가하거나 변경했다면 개발 서버를 다시 실행합니다.

API 요청 규격: [카카오 책 검색 공식 문서](https://developers.kakao.com/docs/ko/daum-search/dev-guide#search-book)

## 명령어

| 명령어 | 설명 |
| --- | --- |
| `pnpm dev` | 개발 서버 실행 |
| `pnpm build` | 프로덕션 빌드 |
| `pnpm start` | 프로덕션 서버 실행 |
| `pnpm lint` | ESLint 검사 |
| `pnpm lint:fix` | ESLint 자동 수정 |
| `pnpm typecheck` | TypeScript 타입 검사 |

## 폴더 구조

```text
src/
└── app/
    ├── api/books/
    │   └── route.ts     # 서버에서 카카오 책 검색 API 호출
    ├── globals.css      # Tailwind CSS와 기본 스타일
    ├── layout.tsx       # 루트 레이아웃과 메타데이터
    ├── page.tsx         # 시작 페이지
    └── providers.tsx    # React Query Provider
```

`@/*` 경로는 `src/*`를 가리킵니다.

## 기술 선택

- Next.js: App Router 기반으로 페이지와 레이아웃을 구성합니다.
- TypeScript: API 응답과 컴포넌트의 데이터 타입을 정의합니다.
- React Query: 도서 검색 결과의 요청 상태와 캐시를 관리합니다.
- Tailwind CSS: 유틸리티 클래스로 화면 스타일을 작성합니다.
