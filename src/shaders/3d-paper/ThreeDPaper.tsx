import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";

import threeDPaperSource from "./sources/3d-paper.html?raw";
import certificateSource from "./sources/3d-paper-certificate.html?raw";
import japaneseSource from "./sources/3d-paper-japanese.html?raw";
import siteOfTheYearSource from "./sources/3d-paper-site-of-the-year.html?raw";

export type ThreeDPaperVariant = "original" | "site-of-the-year" | "japanese" | "certificate";

export type ThreeDPaperProps = {
  className?: string;
  style?: CSSProperties;
  variant?: ThreeDPaperVariant;
  imageSrc?: string;
  transparent?: boolean;
  onTap?: () => void;
};

const sources: Record<ThreeDPaperVariant, string> = {
  original: threeDPaperSource,
  "site-of-the-year": siteOfTheYearSource,
  japanese: japaneseSource,
  certificate: certificateSource,
};

const titles: Record<ThreeDPaperVariant, string> = {
  original: "3D Paper",
  "site-of-the-year": "3D Paper — Site of the Year",
  japanese: "3D Paper — 認定証",
  certificate: "3D Paper — Certificate",
};

function buildCustomCertificateSource(
  baseHtml: string,
  absoluteImageUrl: string,
  transparent: boolean,
  tapId: string
): string {
  const safeUrl = JSON.stringify(absoluteImageUrl);
  const safeTapId = JSON.stringify(tapId);

  const customTextureFn = `function makeCertTexture(){
  const c = document.createElement('canvas'); c.width=1600; c.height=1136;
  const ctx = c.getContext('2d');
  ctx.fillStyle='#ffffff';
  ctx.fillRect(0,0,c.width,c.height);
  const t = new T.CanvasTexture(c);
  t.encoding = T.sRGBEncoding; t.anisotropy = 8;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = function(){
    ctx.clearRect(0,0,c.width,c.height);
    ctx.save();
    rr(ctx,0,0,c.width,c.height,26); ctx.clip();
    ctx.drawImage(img,0,0,c.width,c.height);
    ctx.restore();
    t.needsUpdate = true;
  };
  img.src = ${safeUrl};
  return t;
}`;

  let html = baseHtml
    .replace(/function makeCertTexture\(\)\{[\s\S]*?return t;\s*\}/, customTextureFn)
    .replace("const SW = 2.30, SH = 2.72;", "const SW = 3.05, SH = 2.18;");

  if (transparent) {
    html = html
      .replace(
        "</style>",
        `:root,html,body{color-scheme:light!important;background:transparent!important}*,*::before,*::after{cursor:none!important}#bg,#dof,#vig,#grain,#grain2,#hint{display:none!important}</style>`
      )
      .replace("halo.position.z = -0.62; group.add(halo);", "halo.visible = false;");
  } else {
    html = html.replace(
      "</style>",
      `#bg,#dof{display:none!important}</style>`
    );
  }

  // Forward tap + pointer position to parent React component
  const tapScript = `<script>
(function(){
  var sx=0, sy=0, moved=false;
  window.addEventListener('pointerdown', function(e){ sx=e.clientX; sy=e.clientY; moved=false; }, true);
  window.addEventListener('pointermove', function(e){
    if(Math.hypot(e.clientX-sx, e.clientY-sy) > 6) moved=true;
    window.parent.postMessage({ type: 'threeui-paper-move', id: ${safeTapId}, x: e.clientX, y: e.clientY }, '*');
  }, true);
  window.addEventListener('pointerup', function(e){
    if(!moved && Math.hypot(e.clientX-sx, e.clientY-sy) <= 6){
      window.parent.postMessage({ type: 'threeui-paper-tap', id: ${safeTapId} }, '*');
    }
  }, true);
})();
</script>`;

  return html + tapScript;
}

export function ThreeDPaper({
  className = "",
  style,
  variant = "original",
  imageSrc,
  transparent = false,
  onTap,
}: ThreeDPaperProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const tapId = useId();
  const [documentVisible, setDocumentVisible] = useState(() => (
    typeof document === "undefined" || !document.hidden
  ));
  const [hostVisible, setHostVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [inlinedImageUrl, setInlinedImageUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!imageSrc || variant !== "certificate" || typeof window === "undefined") {
      return undefined;
    }

    let cancelled = false;
    const absUrl = new URL(imageSrc, window.location.origin).href;

    fetch(absUrl)
      .then((res) => res.blob())
      .then(
        (blob) =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(String(reader.result));
            reader.onerror = () => reject(new Error("Failed to read image"));
            reader.readAsDataURL(blob);
          })
      )
      .then((dataUrl) => {
        if (!cancelled) setInlinedImageUrl(dataUrl);
      })
      .catch(() => {
        if (!cancelled) setInlinedImageUrl(absUrl);
      });

    return () => {
      cancelled = true;
    };
  }, [imageSrc, variant]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      setHostVisible(entry?.isIntersecting ?? true);
    }, { rootMargin: "80px" });
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    const update = () => setDocumentVisible(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.data || typeof event.data !== "object" || event.data.id !== tapId) {
        return;
      }
      if (event.data.type === "threeui-paper-tap") {
        onTap?.();
      } else if (event.data.type === "threeui-paper-move" && iframeRef.current) {
        const rect = iframeRef.current.getBoundingClientRect();
        window.dispatchEvent(
          new CustomEvent("threeui-glove-move", {
            detail: {
              x: rect.left + Number(event.data.x),
              y: rect.top + Number(event.data.y),
            },
          })
        );
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [onTap, tapId]);

  const mounted = hostVisible && documentVisible;
  const canRenderIframe =
    mounted && (!imageSrc || variant !== "certificate" || Boolean(inlinedImageUrl));

  const resolvedSrcDoc = useMemo(() => {
    const base = sources[variant];
    if (!imageSrc || variant !== "certificate") return base;
    if (!inlinedImageUrl) return base;
    return buildCustomCertificateSource(base, inlinedImageUrl, transparent, tapId);
  }, [imageSrc, inlinedImageUrl, tapId, transparent, variant]);

  const bgColor = transparent ? "transparent" : "#08080a";

  return (
    <div
      ref={hostRef}
      className={`threeui-background three-d-paper${className ? ` ${className}` : ""}`}
      role="group"
      aria-label="Interactive translucent 3D paper certificate"
      data-state={!mounted ? "paused" : ready ? "ready" : "loading"}
      style={{
        position: "relative",
        overflow: "hidden",
        background: bgColor,
        pointerEvents: "auto",
        ...style,
      }}
    >
      {canRenderIframe ? (
        <iframe
          ref={iframeRef}
          key={`${variant}-${imageSrc ?? "default"}-${transparent ? "t" : "s"}`}
          title={titles[variant]}
          srcDoc={resolvedSrcDoc}
          sandbox="allow-scripts"
          loading="eager"
          onLoad={() => setReady(true)}
          style={{
            position: "absolute",
            inset: 0,
            display: "block",
            width: "100%",
            height: "100%",
            border: 0,
            background: bgColor,
            colorScheme: transparent ? "light" : undefined,
            opacity: ready ? 1 : 0,
            pointerEvents: ready ? "auto" : "none",
            transition: "opacity 240ms ease-out",
          }}
        />
      ) : null}
    </div>
  );
}
