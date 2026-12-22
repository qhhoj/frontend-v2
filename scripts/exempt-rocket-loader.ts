/**
 * Cloudflare's Rocket Loader delays every `<script>` until its own script loads, so the app starts
 * late and the theme paints wrong first. `data-cfasync="false"` opts a script out.
 */
export function exemptFromRocketLoader(html: string) {
  return html.replace(/<script(?![^>]*\sdata-cfasync=)/g, '<script data-cfasync="false"');
}
