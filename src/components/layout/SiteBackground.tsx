/**
 * One continuous ambient canvas shared by every route and section: a near-black
 * base with soft charcoal tonal variation, low-opacity orange light pools that
 * drift subtly down the page, a faint technical grid and a light grain layer.
 * Everything is decorative, static CSS and sits behind content.
 */
export function SiteBackground() {
  return <div aria-hidden="true" className="site-backdrop" />;
}
