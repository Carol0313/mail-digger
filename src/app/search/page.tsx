import { SEARCH_PLAYBOOK } from "@/lib/playbook";

export default function SearchPage() {
  return (
    <main>
      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>每天搜什么</h2>
        <p className="muted sans">
          DY Packs 适合海外小品牌：蜡烛与香氛、文具礼盒、生活方式礼品、艺术套装、家居礼盒。起订 100，样品 2 到 3 件。只记录品牌自己公开的邮箱和社媒。
        </p>
      </section>
      {SEARCH_PLAYBOOK.map((item) => (
        <section className="card" key={item.industry} style={{ marginBottom: 12 }}>
          <h3 style={{ marginTop: 0 }}>{item.industry}</h3>
          <p className="sans">{item.lookFor}</p>
          <ul className="sans">
            {item.queries.map((query) => (
              <li key={query}>
                <a href={`https://www.google.com/search?q=${encodeURIComponent(query)}`} target="_blank" rel="noreferrer">
                  {query}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
