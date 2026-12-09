import { getJSON } from "https://cdn.jsdelivr.net/gh/crootjs/lib@0.0.40/api.min.js";
import { setInner, setInnerText } from "https://cdn.jsdelivr.net/gh/crootjs/lib@0.0.40/element.min.js";

const REPO = "Aliaawz/SIG_Sem5";

const { status, data } = await getJSON(`https://api.github.com/repos/${REPO}/releases/latest`, null, {
  cache: {
    key: "bosschamapLatestRelease",
    ttl: 3600,
    staleIfError: true,
    select: (release) => ({
      tag: release.tag_name,
      publishedAt: release.published_at,
      apkSize: release.assets?.find((a) => a.name.endsWith(".apk"))?.size,
    }),
  },
});

if (status === 200 && data) {
  const date = new Date(data.publishedAt).toLocaleDateString("id-ID", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  setInnerText("dl-version", `Versi terbaru: ${data.tag} · ${date}`);
  if (data.apkSize) {
    const mb = (data.apkSize / 1048576).toFixed(1);
    setInnerText("dl-apk-info", `Direct install APK (${mb} MB · minSdk 24)`);
  }
} else {
  setInner(
    "dl-version",
    `<a href="https://github.com/${REPO}/releases" target="_blank" rel="noopener">Lihat halaman GitHub Releases</a>`
  );
}
