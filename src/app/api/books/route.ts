const responseHeaders = { "Cache-Control": "no-store" };

function errorResponse(
  code: string,
  message: string,
  status: number,
  upstreamStatus?: number,
) {
  return Response.json(
    {
      error: {
        code,
        message,
        ...(upstreamStatus === undefined ? {} : { upstreamStatus }),
      },
    },
    { status, headers: responseHeaders },
  );
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query")?.trim();
  const page = searchParams.get("page") ?? "1";
  const targets = searchParams.getAll("target");
  const target = targets[0];

  if (!query) {
    return errorResponse("INVALID_QUERY", "검색어를 입력해 주세요.", 400);
  }

  if (!/^[1-9]\d*$/.test(page) || Number(page) > 50) {
    return errorResponse(
      "INVALID_PAGE",
      "페이지는 1부터 50 사이의 정수여야 합니다.",
      400,
    );
  }

  const validTarget = target === undefined || ["title", "person", "publisher"].includes(target);
  if (targets.length > 1 || !validTarget) {
    return errorResponse("INVALID_TARGET", "지원하지 않는 검색 조건입니다.", 400);
  }

  const apiKey = process.env.KAKAO_REST_API_KEY?.trim();

  if (!apiKey) {
    return errorResponse(
      "MISSING_API_KEY",
      "서버에 KAKAO_REST_API_KEY 환경변수를 설정해 주세요.",
      500,
    );
  }

  const url = new URL("https://dapi.kakao.com/v3/search/book");
  url.searchParams.set("query", query);
  url.searchParams.set("page", page);
  url.searchParams.set("size", "10");
  if (target) url.searchParams.set("target", target);

  let upstream: Response;

  try {
    upstream = await fetch(url, {
      headers: { Authorization: `KakaoAK ${apiKey}` },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return errorResponse(
      "KAKAO_REQUEST_FAILED",
      "카카오 책 검색 API에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.",
      502,
    );
  }

  if (!upstream.ok) {
    return errorResponse(
      "KAKAO_API_ERROR",
      "카카오 책 검색 API 요청에 실패했습니다.",
      502,
      upstream.status,
    );
  }

  try {
    const data = await upstream.json();
    return Response.json(data, { headers: responseHeaders });
  } catch {
    return errorResponse(
      "INVALID_KAKAO_RESPONSE",
      "카카오 책 검색 API 응답을 처리하지 못했습니다.",
      502,
    );
  }
}
