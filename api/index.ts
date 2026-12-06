
import app from "../src/app";

export default function handler(req: any, res: any) {
  try {
    const incomingUrl = new URL(
      req.url || "/",
      "http://localhost"
    );

    const originalPath =
      incomingUrl.searchParams.get("__originalPath") || "/";

    incomingUrl.searchParams.delete("__originalPath");

    req.url = originalPath + incomingUrl.search;

    return app(req, res);
  } catch (error) {
    console.error("API handler error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}
