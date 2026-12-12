// Этот файл запрещает Next.js собирать страницу статически
export async function GET() {
  return new Response(null, { status: 405 }) // Method Not Allowed
}
