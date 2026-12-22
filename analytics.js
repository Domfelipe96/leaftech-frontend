// Cloudflare Web Analytics (gratuito) + verificação do Google Search Console.
// Preencher os dois valores abaixo ao ativar nas contas do Felipe e publicar:
// - CF_TOKEN: token do site Leaf Tech no Cloudflare Web Analytics
// - GSC_VERIFICATION: conteúdo da meta tag google-site-verification do Search Console
(function () {
  var CF_TOKEN = "e0abd05b5d6945aaa6616dbf8425f0b9";
  var GSC_VERIFICATION = "";
  if (GSC_VERIFICATION) {
    var meta = document.createElement("meta");
    meta.name = "google-site-verification";
    meta.content = GSC_VERIFICATION;
    document.head.appendChild(meta);
  }
  if (CF_TOKEN) {
    var script = document.createElement("script");
    script.defer = true;
    script.src = "https://static.cloudflareinsights.com/beacon.min.js";
    script.setAttribute("data-cf-beacon", JSON.stringify({ token: CF_TOKEN }));
    document.head.appendChild(script);
  }
})();
