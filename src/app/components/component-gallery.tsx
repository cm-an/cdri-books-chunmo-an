"use client";

import Image from "next/image";
import { useState } from "react";
import {
  BookCover,
  BookListItem,
  BookPrice,
  EmptyState,
  LikeButton,
  SearchBar,
  SearchResultCount,
  SiteHeader,
  useSearchHistory,
  SEARCH_HISTORY_LIMIT,
  ADVANCED_SEARCH_OPTIONS,
  type BookItem,
  type BookTab,
} from "@/features/components";

const sampleBook: BookItem = {
  id: "sample-book-a",
  title: "샘플 도서 A",
  authors: ["테스트 저자"],
  price: 16000,
  salePrice: 13500,
  contents: "익숙한 하루의 풍경을 천천히 살펴보는 작은 이야기들을 담았습니다.\n\n길을 걷다 마주친 장면과 문득 떠오른 생각을 따라가며, 빠르게 지나쳤던 일상의 순간들을 다시 바라봅니다.\n\n짧은 기록들이 이어지며 하나의 이야기가 됩니다. 잠시 멈춰 쉬고 싶은 날, 한 편씩 가볍게 읽을 수 있는 샘플 도서입니다.",
};

const longBook: BookItem = {
  id: "sample-book-long",
  title: "제목이 아주 길어도 목록과 상세 영역의 너비를 벗어나지 않는지 확인하는 샘플 도서",
  authors: ["첫 번째 테스트 저자", "두 번째 테스트 저자", "세 번째 테스트 저자"],
};

const previewClass = "border border-default bg-default";
const demoButtonClass = "min-h-11 cursor-pointer rounded-lg border border-default bg-default px-4 text-body2 leading-5 text-default outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary";

export function ComponentGallery() {
  const { history, addHistory, removeHistory } = useSearchHistory("cdri-books:component-gallery:search-history:v1");
  const [activeTab, setActiveTab] = useState<BookTab>("search");
  const [query, setQuery] = useState("");
  const [searchState, setSearchState] = useState("default");
  const [liked, setLiked] = useState(false);
  const [longLiked, setLongLiked] = useState(false);
  const [collapsedExpanded, setCollapsedExpanded] = useState(false);
  const [detailExpanded, setDetailExpanded] = useState(true);
  const [longExpanded, setLongExpanded] = useState(false);
  const [coverError, setCoverError] = useState(false);
  const [action, setAction] = useState("아직 실행한 동작이 없습니다.");

  function toggleLike() {
    setLiked((previous) => !previous);
    setAction("같은 샘플 도서의 찜 표시를 함께 변경했습니다.");
  }

  function resetExamples() {
    setActiveTab("search");
    setQuery("");
    setSearchState("default");
    setLiked(false);
    setLongLiked(false);
    setCollapsedExpanded(false);
    setDetailExpanded(true);
    setLongExpanded(false);
    setCoverError(false);
    setAction("예시를 처음 상태로 되돌렸습니다.");
  }

  return (
    <main className="mx-auto max-w-[1008px] px-5 py-10 text-default md:px-6 md:py-14">
      <div className="mb-10 flex flex-wrap items-start justify-between gap-5">
        <div className="max-w-2xl">
          <h1 className="text-title1 leading-8">공통 컴포넌트 모음</h1>
          <p className="mt-4 text-body2 leading-6 text-secondary">
            검토용 임시 페이지입니다. 검색·찜 저장·구매 요청은 보내지 않습니다. 검색 기록만 이 브라우저에 저장합니다.
          </p>
          <p className="mt-2 text-body2 leading-6 text-secondary">
            모바일 배치는 반응형 제안입니다. 검색·삭제·찜 아이콘은 Figma 원본을 사용합니다. 상세보기는 조건 선택 화살표를 재사용합니다.
          </p>
        </div>
        <button type="button" className={demoButtonClass} onClick={resetExamples}>예시 초기화</button>
      </div>

      <div className="mb-10 border-l-2 border-primary bg-secondary px-5 py-4">
        <p className="mb-2 text-body2-bold">마지막 동작</p>
        <output role="status" aria-live="polite" className="block text-body2 leading-6 text-secondary">{action}</output>
      </div>

      <div className="space-y-12">
        <section id="header-search" aria-labelledby="header-search-heading">
          <h2 id="header-search-heading" className="text-title2 leading-7">헤더·메뉴·검색</h2>
          <p className="mt-3 mb-5 text-body2 leading-6 text-secondary">SiteHeader · BookNavigation · SearchBar · SearchHistory · AdvancedSearchPopup</p>
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <label htmlFor="search-state" className="text-body2">검색 입력 상태</label>
            <select
              id="search-state"
              value={searchState}
              onChange={(event) => setSearchState(event.target.value)}
              className="min-h-11 rounded-lg border border-default bg-default px-3 text-body2 outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary"
            >
              <option value="default">기본</option>
              <option value="loading">검색 중</option>
              <option value="disabled">비활성</option>
            </select>
            <button type="button" className={demoButtonClass} onClick={() => {
              addHistory("무라카미 하루키");
              addHistory("노르웨이 숲");
              setAction("가이드의 검색 기록 예시를 추가했습니다. 검색창을 눌러 확인하세요.");
            }}>가이드 기록 예시 추가</button>
            <span className="text-body2 text-secondary">저장된 기록 {history.length}/{SEARCH_HISTORY_LIMIT}</span>
          </div>
          <div className={previewClass}>
            <SiteHeader activeTab={activeTab} onTabChange={(tab) => {
              setActiveTab(tab);
              setAction(`${tab === "search" ? "도서 검색" : "내가 찜한 책"} 메뉴를 선택했습니다.`);
            }} />
            <div className="px-5 py-10 md:px-8">
              <SearchBar
                value={query}
                onValueChange={setQuery}
                onSearch={(value) => {
                  addHistory(value);
                  setAction(`검색 이벤트: “${value}”`);
                }}
                onAdvancedSearch={(criteria) => {
                  addHistory(criteria);
                  const { field, query } = criteria;
                  const label = ADVANCED_SEARCH_OPTIONS.find((option) => option.value === field)?.label;
                  setAction(`상세검색 이벤트: ${label} · “${query}”`);
                }}
                loading={searchState === "loading"}
                disabled={searchState === "disabled"}
                history={history}
                onHistoryRemove={removeHistory}
              />
            </div>
          </div>
          <p className="mt-4 text-body2 leading-6 text-secondary">검색창에 포커스하면 기록이 펼쳐집니다. 일반 검색과 상세검색을 합쳐 최근 8개를 보관합니다. 기록을 누르면 같은 조건으로 다시 검색하고, X를 누르면 해당 기록만 삭제합니다.</p>
          <p className="mt-2 text-body2 leading-6 text-secondary">상세검색 버튼에서 제목·저자명·출판사를 선택해 검색해 보세요. 검색 기록에 조건이 함께 표시됩니다. 선택한 조건과 검색어는 위의 마지막 동작에서 확인할 수 있습니다.</p>
        </section>

        <section id="empty-states" aria-labelledby="empty-heading">
          <h2 id="empty-heading" className="text-title2 leading-7">결과 개수·빈 상태</h2>
          <p className="mt-3 mb-5 text-body2 leading-6 text-secondary">SearchResultCount · EmptyState — 일러스트는 illustration 슬롯으로 전달합니다.</p>
          <div className={previewClass}>
            <div className="px-5 pt-6 md:px-8"><SearchResultCount total={0} /></div>
            <div className="py-16">
              <EmptyState illustration={<Image src="/images/icon_book.png" alt="" width={80} height={80} unoptimized />} />
            </div>
            <div className="border-t border-default py-16"><EmptyState message="찜한 책이 없습니다." /></div>
          </div>
        </section>

        <section id="book-collapsed" aria-labelledby="collapsed-heading">
          <h2 id="collapsed-heading" className="text-title2 leading-7">도서 행 · 기본 상태</h2>
          <p className="mt-3 mb-5 text-body2 leading-6 text-secondary">BookListItem — 찜과 상세보기를 직접 눌러볼 수 있습니다.</p>
          <div className="mb-5"><SearchResultCount total={1} /></div>
          <BookListItem
            book={sampleBook}
            liked={liked}
            expanded={collapsedExpanded}
            onLikeToggle={toggleLike}
            onExpandedChange={setCollapsedExpanded}
            onPurchase={(book) => setAction(`구매 버튼 이벤트: ${book.title} (외부 이동 없음)`)}
          />
        </section>

        <section id="book-expanded" aria-labelledby="expanded-heading">
          <h2 id="expanded-heading" className="text-title2 leading-7">같은 도서 행 · 펼친 상태</h2>
          <p className="mt-3 mb-5 text-body2 leading-6 text-secondary">
            위와 같은 도서 데이터와 찜 상태를 사용합니다. 두 예시의 펼침 상태는 모양 비교를 위해 따로 관리합니다.
          </p>
          <BookListItem
            book={sampleBook}
            liked={liked}
            expanded={detailExpanded}
            onLikeToggle={toggleLike}
            onExpandedChange={setDetailExpanded}
            onPurchase={(book) => setAction(`구매 버튼 이벤트: ${book.title} (외부 이동 없음)`)}
          />
        </section>

        <section id="book-edge-cases" aria-labelledby="edge-heading">
          <h2 id="edge-heading" className="text-title2 leading-7">긴 제목·정보 누락·비활성</h2>
          <p className="mt-3 mb-5 text-body2 leading-6 text-secondary">표지·가격·소개가 없거나 제목과 저자가 길어도 확인할 수 있습니다. 구매 이벤트가 없으면 구매 버튼은 비활성입니다.</p>
          <BookListItem book={longBook} liked={longLiked} expanded={longExpanded} onLikeToggle={() => setLongLiked((previous) => !previous)} onExpandedChange={setLongExpanded} />
          <div className="mt-6">
            <BookListItem book={{ ...sampleBook, id: "sample-disabled", title: "비활성 예시" }} liked={false} expanded={false} onLikeToggle={toggleLike} onExpandedChange={setLongExpanded} disabled />
          </div>
        </section>

        <section id="cover-like" aria-labelledby="cover-heading">
          <h2 id="cover-heading" className="text-title2 leading-7">표지·찜 버튼</h2>
          <p className="mt-3 mb-5 text-body2 leading-6 text-secondary">BookCover · LikeButton — 표지 없음과 이미지 로딩 실패 시 같은 대체 표시를 사용합니다.</p>
          <div className="flex flex-wrap items-start gap-8 border border-default p-5 md:p-8">
            <div className="space-y-3"><BookCover title="작은 표지 예시" /><p className="text-body2 text-secondary">작은 표지</p></div>
            <div className="space-y-3"><BookCover title="큰 표지 예시" size="large" /><p className="text-body2 text-secondary">큰 표지</p></div>
            <div className="space-y-4">
              <BookCover title="표지 오류 예시" src={coverError ? "/component-gallery-missing-cover.png" : undefined} />
              <button type="button" className={demoButtonClass} onClick={() => setCoverError((previous) => !previous)}>{coverError ? "표지 오류 예시 초기화" : "표지 오류 예시 보기"}</button>
              <LikeButton liked={liked} onToggle={toggleLike} bookTitle={sampleBook.title} />
              <LikeButton liked={true} onToggle={toggleLike} bookTitle="비활성 찜 예시" disabled />
            </div>
          </div>
        </section>

        <section id="prices" aria-labelledby="prices-heading">
          <h2 id="prices-heading" className="text-title2 leading-7">가격 표시</h2>
          <p className="mt-3 mb-5 text-body2 leading-6 text-secondary">BookPrice — 할인·정가·0원·가격 정보 없음</p>
          <div className="grid gap-6 border border-default p-5 sm:grid-cols-2 md:p-8">
            <div className="space-y-4"><h3 className="text-body2-bold">할인 가격</h3><BookPrice price={16000} salePrice={13500} detailed /></div>
            <div className="space-y-4"><h3 className="text-body2-bold">정가만 있음</h3><BookPrice price={16000} detailed /></div>
            <div className="space-y-4"><h3 className="text-body2-bold">0원</h3><BookPrice price={0} /></div>
            <div className="space-y-4"><h3 className="text-body2-bold">가격 없음</h3><BookPrice price={-1} salePrice={null} /></div>
          </div>
        </section>
      </div>
    </main>
  );
}
