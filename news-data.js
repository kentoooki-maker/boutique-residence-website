/**
 * BR&CO. News Data
 * 新しいニュースは、この一覧の先頭に追加してください。
 * index.html の帯に、先頭の1件が表示されます。
 * news.html / news_en.html の一覧はHTML側にも同じ内容を書きます（検索やAIが読めるようにするため）。
 */

const BR_NEWS = [
  {
    date:     "2026.12.31",
    category: "Media",
    type:     "Announcement",
    title:    "経済誌「ふくおか経済」2027年1月号に、代表・大木健人が掲載されました",
    url:      "news_fukuoka_keizai_2027.html",
    i18n: {
      "zh-Hans": { title: "经济杂志《福冈经济》2027年1月号刊登了本公司代表大木健人的报道", url: "news_fukuoka_keizai_2027_en.html" },
      "zh-Hant": { title: "經濟雜誌《福岡經濟》2027年1月號刊登了本公司代表大木健人的報導", url: "news_fukuoka_keizai_2027_en.html" },
      "ko": { title: "경제지 《후쿠오카 경제》 2027년 1월호에 대표 오키 겐토가 소개되었습니다", url: "news_fukuoka_keizai_2027_en.html" }
    }
  },
  {
    date:     "2026.12.31",
    category: "Event",
    type:     "Announcement",
    title:    "代表・大木健人が「採用ウルトラキャンプ2026 in 福岡」に登壇しました",
    url:      "news_recruit_camp_2026.html"
  },
  {
    date:     "2026.04.01",
    category: "Academia",
    type:     "Announcement",
    title:    "代表取締役 大木 健人、九州大学 BeCAT（ビーキャット）のプロジェクトインキュベーターに就任",
    url:      "news_becat.html"
  },
  {
    date:     "2025.07.30",
    category: "Event",
    type:     "Press Release",
    title:    "日本建築学会大会2025に合わせて開催される「レム・コールハース講演会」の特別協賛社に決定",
    url:      "news_rem_koolhaas.html"
  },
  {
    date:     "2025.06.18",
    category: "Startup",
    type:     "Press Release",
    title:    "Fukuoka Growth Nextのアクセラレーションプログラム「High Growth Program」に採択されました",
    url:      "news_fgn.html"
  },
  {
    date:     "2025.05.20",
    category: "Event",
    type:     "Press Release",
    title:    "CIC Fukuoka開業記念イベントにて、代表・大木健人がPitch登壇",
    url:      "news_cic.html"
  }
];
