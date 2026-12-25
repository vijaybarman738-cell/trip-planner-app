import { AIProviderError, createAIProvider } from "@/lib/ai-provider";
import { TripRequestSchema } from "@/lib/trip-schemas";

const SERVER_TIMEOUT_MS = 55_000;

function jsonResponse(body: unknown, status: number): Response {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

function getHttpStatusForProviderError(code: AIProviderError["code"]): number {
  switch (code) {
    case "MISSING_KEY":
      return 503;
    case "RATE_LIMIT":
      return 429;
    case "ABORTED":
      return 499;
    case "TIMEOUT":
      return 504;
    case "INVALID_KEY":
    case "MODEL_NOT_FOUND":
    case "INVALID_OUTPUT":
    case "UPSTREAM_ERROR":
    default:
      return 502;
  }
}

export async function POST(request: Request): Promise<Response> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonResponse(
      { error: "Request body must be valid JSON." },
      400,
    );
  }

  const parsed = TripRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return jsonResponse(
      {
        error: firstIssue?.message ?? "Invalid trip request.",
      },
      400,
    );
  }

  const controller = new AbortController();
  let timedOut = false;

  const onClientAbort = () => {
    controller.abort();
  };
  if (request.signal.aborted) {
    return jsonResponse({ error: "Request was cancelled." }, 499);
  }
  request.signal.addEventListener("abort", onClientAbort, { once: true });

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, SERVER_TIMEOUT_MS);

  try {
    const provider = createAIProvider();
    const { itinerary, model } = await provider.generateItinerary(
      parsed.data,
      controller.signal,
    );

    return jsonResponse(
      {
        itinerary,
        model,
        generatedAt: new Date().toISOString(),
      },
      200,
    );
  } catch (error) {
    if (timedOut) {
      return jsonResponse(
        { error: "Itinerary generation timed out. Please try again." },
        504,
      );
    }

    if (error instanceof AIProviderError) {
      return jsonResponse(
        { error: error.message },
        getHttpStatusForProviderError(error.code),
      );
    }

    return jsonResponse(
      { error: "Unexpected error while generating your itinerary." },
      502,
    );
  } finally {
    clearTimeout(timeoutId);
    request.signal.removeEventListener("abort", onClientAbort);
  }
}
