import { describe, expect, it } from "vitest";
import { parse } from "../scripts/sources";
import { normalizeJob } from "../src/core/normalize";

describe("source parsers", () => {
  it("parses a Remotive payload", () => {
    const r = parse.remotive({ jobs: [{ id: 1, title: "Content Writer", company_name: "A", url: "https://a.io/1", candidate_required_location: "Worldwide", job_type: "full_time", publication_date: "2026-12-20T00:00:00", description: "<p>Write <b>blogs</b></p>", tags: ["writing"] }] });
    const j = normalizeJob(r[0])!;
    expect(j.title).toBe("Content Writer");
    expect(j.desc).toContain("Write");
    expect(j.desc).not.toContain("<p>");
  });
  it("parses WeWorkRemotely RSS", () => {
    const xml = `<rss><channel><item><title>Acme: Growth Marketer</title><link>https://wwr.com/1</link><guid>g1</guid><region>Anywhere</region><type>Full-Time</type><pubDate>Mon, 21 Dec 2026 10:00:00 +0000</pubDate><description><![CDATA[<p>SEO and ads</p>]]></description></item></channel></rss>`;
    const r = parse.wwr(xml);
    expect(r).toHaveLength(1);
    expect(r[0].company).toBe("Acme");
    expect(r[0].title).toBe("Growth Marketer");
  });
  it("parses Arbeitnow and Himalayas", () => {
    expect(parse.arbeitnow({ data: [{ slug: "s", title: "T", company_name: "C", url: "https://x.io", remote: true, created_at: 1766000000 }] })[0].remote).toBe(true);
    expect(parse.himalayas({ jobs: [{ guid: "g", title: "T", companyName: "C", applicationLink: "https://x.io", pubDate: 1766000000 }] })[0].location).toBe("Worldwide");
  });
  it("cleans HN titles", () => {
    expect(parse.hnTitle(["Matcha.fm", "REMOTE (Worldwide: US / Canada / Europe / UK /", "Senior Backend Engineer", "$150k"])).toBe("Senior Backend Engineer");
    expect(parse.hnTitle(["Foo", "Remote"])).toBe("Open roles at Foo");
  });
});
