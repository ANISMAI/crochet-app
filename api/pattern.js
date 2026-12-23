// Fungsi serverless untuk Vercel: POST /api/pattern
import { handlePattern } from "../server/pattern.js";

export function POST(request) {
  return handlePattern(request);
}
