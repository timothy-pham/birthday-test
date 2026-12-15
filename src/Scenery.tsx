import album from "./assets/album.webp";
export function Scenery({ index, title }: { index: number; title: string }) {
  const n = index % 9;
  return (
    <span
      className="scene"
      role="img"
      aria-label={title}
      data-scene={n}
      style={{
        backgroundImage: "url(" + album + ")",
        backgroundSize: "300% 300%",
        backgroundPosition: (n % 3) * 50 + "% " + Math.floor(n / 3) * 50 + "%",
      }}
    />
  );
}
