# 디자인 토큰 사용

출처: [Figma Style 가이드](https://www.figma.com/design/VHM0w7IBWLaaCJp0l9Mkff/certicos-Books?node-id=753-96)의 Properties 패널. 모든 값은 원본 속성에서 확인했다.

`src/styles/globals.css`를 루트 레이아웃에서 한 번 불러온다. 기존 Tailwind v4/PostCSS 설정을 사용하며 패키지 변경은 없다.

## 타이포그래피

글꼴은 Noto Sans KR, 자간은 모든 스타일에서 0%다. 클래스 하나에 크기·굵기·행간·자간이 함께 적용된다.

| 클래스 | 크기 | 굵기 | 행간 |
| --- | --- | --- | --- |
| `text-title1` | 24px | 700 | 24px |
| `text-title2` | 22px | 700 | 24px |
| `text-title3` | 18px | 700 | 18px |
| `text-body1` | 20px | 500 | 20px |
| `text-body2` | 14px | 500 | 14px |
| `text-body2-bold` | 14px | 700 | 14px |
| `text-caption` | 16px | 500 | 16px |
| `text-small` | 10px | 500 | 10px |

Caption이 Body2보다 큰 것은 원본 값이다.

폰트 선언은 `src/fonts/index.ts`에 있고, 루트 `<html>`에 `notoSansKR.variable`을 적용한다. `font-sans` 또는 전역 본문 글꼴로 사용할 수 있다.

폰트 파일은 [Google Fonts 공식 배포본](https://github.com/google/fonts/tree/main/ofl/notosanskr)의 `NotoSansKR[wght].ttf`를 이름만 바꿔 저장했다. 파일 내용은 수정하지 않았고 `next/font/local`로 제공한다. SIL Open Font License 1.1 원문은 `src/fonts/OFL.txt`에 포함했다.

## 컬러

| 원본 팔레트 | CSS 변수 | 값 | 클래스 예시 |
| --- | --- | --- | --- |
| Primary | `--color-primary` | #4880EE | `bg-primary`, `text-primary` |
| Red | `--color-red` | #E84118 | `bg-red`, `text-red` |
| Gray | `--color-gray` | #DADADA | `border-gray`, `text-gray` |
| LightGray | `--color-lightgray` | #F2F4F6 | `bg-lightgray` |
| White | `--color-white` | #FFFFFF | `bg-white`, `text-white` |
| Black | `--color-black` | #222222 | `text-black` |

| 원본 텍스트 색상 | CSS 변수 | 값 | 클래스 |
| --- | --- | --- | --- |
| Primary | `--text-color-primary` | #353C49 | `text-default` |
| Secondary | `--text-color-secondary` | #6D7582 | `text-secondary` |
| Subtitle | `--text-color-subtitle` | #8D94A0 | `text-subtitle` |

`text-primary`는 파란 팔레트 색상, `text-default`는 원본 Text/Primary다. 배경·테두리 별칭은 `bg-default`(White), `bg-secondary`(LightGray), `border-default`(Gray)다.

## 아이콘과 사용 예시

`IconLikeLine`, `IconLikeFill`은 Figma의 `like/line`(3004:621), `like/fill`(3004:622) 원본 SVG를 React 컴포넌트로 옮겼다. 원본 path, viewBox, 24×24 크기와 선 속성을 유지했다. 기본 색상은 각각 Gray, Red이며 `currentColor`로 색상을 전달한다.

```tsx
import { IconLikeFill, IconLikeLine } from "@/icons/common";

export function TokenExample() {
  return (
    <section className="border border-default bg-default p-6">
      <h2 className="text-title1 text-default">도서 검색</h2>
      <p className="mt-4 text-body1 text-secondary">예제 텍스트입니다.</p>
      <span className="text-body2-bold text-subtitle">책 정보</span>
      <div className="mt-4 flex gap-4 bg-secondary p-4">
        <IconLikeLine aria-label="찜하지 않은 책" />
        <IconLikeFill aria-label="찜한 책" />
        <IconLikeLine className="text-primary" aria-label="색상 변경 예시" />
      </div>
    </section>
  );
}
```

컴포넌트는 `React.SVGProps<SVGSVGElement>`를 받는다. `aria-label`이 있으면 `role="img"`, 없으면 장식용 `aria-hidden`을 기본 적용한다. 버튼 안에서는 버튼에 접근 가능한 이름을 주고 아이콘의 라벨을 생략한다. 찜 상태 변경 로직은 사용하는 화면에서 담당한다.
