"""يجمع الموقع كله في ملف واحد index.html (بيشتغل من غير إنترنت)."""
import json, pathlib
root = pathlib.Path(__file__).parent
src = root / "src"
data = {
    "common": json.loads((root / "data/common.json").read_text(encoding="utf-8")),
    "work": json.loads((root / "data/work.json").read_text(encoding="utf-8")),
}
js = "const DATA = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n"
js += (src / "app.js").read_text(encoding="utf-8").replace("boot();\n", "")
js += "\n" + (src / "grammar.js").read_text(encoding="utf-8")
js += "\n" + (src / "config.js").read_text(encoding="utf-8")
js += "\n" + (src / "sync.js").read_text(encoding="utf-8")
js += "\n" + (src / "admin.js").read_text(encoding="utf-8") + "\nboot();\n"
html = (src / "index.template.html").read_text(encoding="utf-8")
html = html.replace("/*CSS*/", (src / "style.css").read_text(encoding="utf-8")).replace("/*JS*/", js.replace("</script", "<\\/script"))
(root / "index.html").write_text(html, encoding="utf-8")
print("index.html:", round(len(html.encode()) / 1024), "KB")
